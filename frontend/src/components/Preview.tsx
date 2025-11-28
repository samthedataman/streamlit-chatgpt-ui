import { useState, useEffect } from 'react'
import { Play, Square, RefreshCw, ExternalLink, Terminal, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { useStore } from '../store'
import { runApp, stopApp, getAppStatus, getAppLogs } from '../lib/api'
import { cn } from '../lib/utils'

export function Preview() {
  const { currentCode, envVars, runningApps, addRunningApp, updateRunningApp, removeRunningApp } = useStore()
  const [isStarting, setIsStarting] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [showLogs, setShowLogs] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Find current app instance
  const currentApp = runningApps[0] // For now, just use the first running app

  // Poll for logs and status
  useEffect(() => {
    if (!currentApp) return

    const interval = setInterval(async () => {
      try {
        const status = await getAppStatus(currentApp.id)
        updateRunningApp(currentApp.id, status)

        if (showLogs) {
          const newLogs = await getAppLogs(currentApp.id)
          setLogs(newLogs)
        }
      } catch (e) {
        // App might have stopped
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [currentApp?.id, showLogs])

  const handleRun = async () => {
    if (!currentCode) return

    setIsStarting(true)
    setError(null)

    try {
      const instance = await runApp(currentCode, envVars)
      addRunningApp(instance)

      // Wait a bit for the app to start
      await new Promise((resolve) => setTimeout(resolve, 3000))

      // Check status
      const status = await getAppStatus(instance.id)
      updateRunningApp(instance.id, status)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to start app')
    } finally {
      setIsStarting(false)
    }
  }

  const handleStop = async () => {
    if (!currentApp) return

    try {
      await stopApp(currentApp.id)
      removeRunningApp(currentApp.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to stop app')
    }
  }

  const handleRefresh = () => {
    // Force iframe refresh
    const iframe = document.getElementById('app-preview-iframe') as HTMLIFrameElement
    if (iframe) {
      iframe.src = iframe.src
    }
  }

  const handleOpenExternal = () => {
    if (currentApp?.url) {
      window.open(currentApp.url, '_blank')
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-100 dark:bg-gray-900">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          {currentApp ? (
            <>
              <StatusBadge status={currentApp.status} />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Port: {currentApp.port}
              </span>
            </>
          ) : (
            <span className="text-sm text-gray-500">No app running</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {currentApp?.status === 'running' ? (
            <>
              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="text-sm">Refresh</span>
              </button>

              <button
                onClick={handleOpenExternal}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="text-sm">Open</span>
              </button>

              <button
                onClick={() => setShowLogs(!showLogs)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors',
                  showLogs
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                    : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                )}
              >
                <Terminal className="w-4 h-4" />
                <span className="text-sm">Logs</span>
              </button>

              <button
                onClick={handleStop}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
              >
                <Square className="w-4 h-4" />
                <span className="text-sm">Stop</span>
              </button>
            </>
          ) : (
            <button
              onClick={handleRun}
              disabled={!currentCode || isStarting}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isStarting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              <span className="text-sm">Run App</span>
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-4 mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <div>
            <p className="font-medium text-red-800 dark:text-red-200">Error</p>
            <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex">
        {/* App preview */}
        <div className={cn('flex-1', showLogs && 'border-r border-gray-200 dark:border-gray-700')}>
          {currentApp?.status === 'running' ? (
            <iframe
              id="app-preview-iframe"
              src={currentApp.url}
              className="w-full h-full bg-white"
              title="Streamlit App Preview"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          ) : currentApp?.status === 'starting' ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p>Starting your Streamlit app...</p>
              <p className="text-sm mt-2">This may take a few seconds</p>
            </div>
          ) : !currentCode ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <div className="text-6xl mb-4">🎨</div>
              <p className="text-lg font-medium">No Code Yet</p>
              <p className="text-sm mt-2">Use the chat to generate a Streamlit app</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <div className="text-6xl mb-4">▶️</div>
              <p className="text-lg font-medium">Ready to Run</p>
              <p className="text-sm mt-2">Click "Run App" to start your Streamlit app</p>
            </div>
          )}
        </div>

        {/* Logs panel */}
        {showLogs && (
          <div className="w-96 bg-gray-900 text-gray-100 flex flex-col">
            <div className="px-4 py-2 border-b border-gray-700 flex items-center justify-between">
              <span className="text-sm font-medium">Console Output</span>
              <button
                onClick={() => setLogs([])}
                className="text-xs text-gray-400 hover:text-white"
              >
                Clear
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 font-mono text-xs">
              {logs.length > 0 ? (
                logs.map((log, idx) => (
                  <div key={idx} className="mb-1 whitespace-pre-wrap break-all">
                    {log}
                  </div>
                ))
              ) : (
                <div className="text-gray-500">No logs yet...</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface StatusBadgeProps {
  status: 'starting' | 'running' | 'stopped' | 'error'
}

function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    starting: {
      color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      icon: <Loader2 className="w-3 h-3 animate-spin" />,
      label: 'Starting',
    },
    running: {
      color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      icon: <CheckCircle className="w-3 h-3" />,
      label: 'Running',
    },
    stopped: {
      color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
      icon: <Square className="w-3 h-3" />,
      label: 'Stopped',
    },
    error: {
      color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      icon: <AlertCircle className="w-3 h-3" />,
      label: 'Error',
    },
  }

  const { color, icon, label } = config[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        color
      )}
    >
      {icon}
      {label}
    </span>
  )
}
