"""App Manager - Runs Streamlit apps in sandboxed environments"""

import os
import subprocess
import signal
import asyncio
import uuid
import time
import socket
from pathlib import Path
from typing import Dict, List, Optional
from dataclasses import dataclass, field

from ..models import AppInstance, AppStatus


@dataclass
class ManagedApp:
    """Internal representation of a managed app"""
    id: str
    port: int
    process: subprocess.Popen
    code_path: Path
    status: AppStatus
    logs: List[str] = field(default_factory=list)
    started_at: int = field(default_factory=lambda: int(time.time() * 1000))


class AppManager:
    """Manages running Streamlit applications"""

    def __init__(self, apps_dir: str = "sandbox_apps"):
        self.apps_dir = Path(apps_dir)
        self.apps_dir.mkdir(parents=True, exist_ok=True)
        self.running_apps: Dict[str, ManagedApp] = {}
        self._port_range = (8502, 8600)

    def _find_free_port(self) -> int:
        """Find an available port"""
        for port in range(*self._port_range):
            try:
                with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                    s.bind(("127.0.0.1", port))
                    return port
            except OSError:
                continue
        raise RuntimeError("No free ports available")

    async def run_app(
        self,
        code: str,
        env_vars: Dict[str, str] = None,
        name: Optional[str] = None,
    ) -> AppInstance:
        """Run a Streamlit app"""
        app_id = str(uuid.uuid4())[:8]
        port = self._find_free_port()

        # Create app file
        app_name = name or f"app_{app_id}"
        code_path = self.apps_dir / f"{app_name}.py"

        with open(code_path, "w") as f:
            f.write(code)

        # Prepare environment
        env = os.environ.copy()
        if env_vars:
            env.update(env_vars)

        # Start Streamlit process
        cmd = [
            "streamlit", "run", str(code_path),
            "--server.port", str(port),
            "--server.headless", "true",
            "--server.runOnSave", "true",
            "--browser.gatherUsageStats", "false",
            "--server.address", "127.0.0.1",
        ]

        try:
            process = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                env=env,
                start_new_session=True,
            )

            managed_app = ManagedApp(
                id=app_id,
                port=port,
                process=process,
                code_path=code_path,
                status=AppStatus.STARTING,
            )

            self.running_apps[app_id] = managed_app

            # Start log reader
            asyncio.create_task(self._read_logs(app_id))

            # Wait for app to start
            await self._wait_for_app(app_id, port)

            return self._to_instance(managed_app)

        except Exception as e:
            # Cleanup on error
            if code_path.exists():
                code_path.unlink()
            raise RuntimeError(f"Failed to start app: {e}")

    async def _wait_for_app(self, app_id: str, port: int, timeout: int = 30):
        """Wait for app to become available"""
        start = time.time()

        while time.time() - start < timeout:
            try:
                with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                    s.settimeout(1)
                    result = s.connect_ex(("127.0.0.1", port))
                    if result == 0:
                        if app_id in self.running_apps:
                            self.running_apps[app_id].status = AppStatus.RUNNING
                        return
            except Exception:
                pass
            await asyncio.sleep(0.5)

        # Timeout - check if process is still running
        if app_id in self.running_apps:
            app = self.running_apps[app_id]
            if app.process.poll() is not None:
                app.status = AppStatus.ERROR
            else:
                app.status = AppStatus.RUNNING  # Might just be slow

    async def _read_logs(self, app_id: str):
        """Read logs from app process"""
        if app_id not in self.running_apps:
            return

        app = self.running_apps[app_id]
        if not app.process.stdout:
            return

        try:
            while True:
                line = await asyncio.get_event_loop().run_in_executor(
                    None, app.process.stdout.readline
                )
                if not line:
                    break

                log_line = line.decode("utf-8", errors="ignore").strip()
                if log_line:
                    app.logs.append(log_line)
                    # Keep last 100 lines
                    if len(app.logs) > 100:
                        app.logs = app.logs[-100:]

        except Exception:
            pass

    async def stop_app(self, app_id: str) -> bool:
        """Stop a running app"""
        if app_id not in self.running_apps:
            return False

        app = self.running_apps[app_id]

        try:
            # Kill process group
            os.killpg(os.getpgid(app.process.pid), signal.SIGTERM)
        except ProcessLookupError:
            pass
        except Exception:
            try:
                app.process.terminate()
            except Exception:
                pass

        # Cleanup
        try:
            app.code_path.unlink()
        except Exception:
            pass

        del self.running_apps[app_id]
        return True

    def get_app(self, app_id: str) -> Optional[AppInstance]:
        """Get app status"""
        app = self.running_apps.get(app_id)
        if not app:
            return None

        # Check if process is still running
        if app.process.poll() is not None:
            app.status = AppStatus.STOPPED

        return self._to_instance(app)

    def get_logs(self, app_id: str) -> Optional[List[str]]:
        """Get app logs"""
        app = self.running_apps.get(app_id)
        if not app:
            return None
        return app.logs

    def list_apps(self) -> List[AppInstance]:
        """List all running apps"""
        return [self._to_instance(app) for app in self.running_apps.values()]

    async def cleanup_all(self):
        """Stop all running apps"""
        for app_id in list(self.running_apps.keys()):
            await self.stop_app(app_id)

    def _to_instance(self, app: ManagedApp) -> AppInstance:
        """Convert ManagedApp to AppInstance"""
        return AppInstance(
            id=app.id,
            port=app.port,
            status=app.status,
            url=f"http://localhost:{app.port}",
            logs=app.logs[-20:],  # Last 20 lines
            startedAt=app.started_at,
        )


# Singleton instance
app_manager = AppManager()
