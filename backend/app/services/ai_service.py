"""AI Service for code generation"""

import os
import re
from typing import List, Optional, AsyncGenerator
from openai import AsyncOpenAI

from ..models import Message, GenerateResponse


SYSTEM_PROMPT = """You are an expert Streamlit developer. Your job is to help users build Streamlit applications.

When generating code, follow these guidelines:

1. ALWAYS start with the required imports
2. Use st.set_page_config() as the first Streamlit command
3. Write clean, well-documented Python code
4. Handle errors gracefully with try/except blocks
5. Use session state for maintaining state between reruns
6. Include helpful comments explaining the code

Common patterns to use:
- Use st.sidebar for navigation and settings
- Use st.columns for layout
- Use st.expander for collapsible sections
- Use st.form for input forms to prevent reruns
- Use @st.cache_data for expensive computations
- Use st.spinner for loading states

Available Streamlit components:
- Text: st.title, st.header, st.subheader, st.text, st.markdown, st.caption
- Data: st.dataframe, st.table, st.metric, st.json
- Charts: st.line_chart, st.bar_chart, st.area_chart, st.scatter_chart
- Plotly: st.plotly_chart (import plotly.express as px)
- Input: st.text_input, st.number_input, st.text_area, st.selectbox, st.multiselect
- Buttons: st.button, st.download_button, st.form_submit_button
- Media: st.image, st.audio, st.video
- Layout: st.columns, st.tabs, st.expander, st.container, st.sidebar
- Status: st.success, st.error, st.warning, st.info, st.spinner, st.progress
- Control: st.form, st.rerun, st.stop

When the user asks for a complete app, generate ONLY the Python code with no additional explanation.
Wrap the code in ```python and ``` markers.

If the user asks a question about Streamlit or needs clarification, answer helpfully but concisely."""


class AIService:
    """AI-powered code generation service"""

    def __init__(self):
        self.client: Optional[AsyncOpenAI] = None
        self.model = "gpt-4o"

    def _get_client(self) -> AsyncOpenAI:
        """Get or create OpenAI client"""
        if self.client is None:
            api_key = os.environ.get("OPENAI_API_KEY")
            if not api_key:
                raise ValueError("OPENAI_API_KEY not set")
            self.client = AsyncOpenAI(api_key=api_key)
        return self.client

    async def generate(
        self,
        prompt: str,
        history: List[Message] = None,
        current_code: Optional[str] = None,
    ) -> GenerateResponse:
        """Generate code from prompt"""
        client = self._get_client()

        messages = self._build_messages(prompt, history, current_code)

        response = await client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.7,
            max_tokens=4000,
        )

        content = response.choices[0].message.content or ""
        code = self._extract_code(content)

        return GenerateResponse(content=content, code=code)

    async def generate_stream(
        self,
        prompt: str,
        history: List[Message] = None,
        current_code: Optional[str] = None,
    ) -> AsyncGenerator[str, None]:
        """Stream generated code"""
        client = self._get_client()

        messages = self._build_messages(prompt, history, current_code)

        stream = await client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.7,
            max_tokens=4000,
            stream=True,
        )

        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    def _build_messages(
        self,
        prompt: str,
        history: List[Message] = None,
        current_code: Optional[str] = None,
    ) -> List[dict]:
        """Build message list for API call"""
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]

        # Add history
        if history:
            for msg in history:
                messages.append({
                    "role": msg.role.value,
                    "content": msg.content,
                })

        # If we have current code and this looks like a modification request
        if current_code:
            modification_keywords = [
                "change", "modify", "update", "add", "remove",
                "fix", "make it", "can you", "please"
            ]
            is_modification = any(kw in prompt.lower() for kw in modification_keywords)

            if is_modification:
                prompt = f"""Here is my current Streamlit app code:

```python
{current_code}
```

Please modify it to: {prompt}

Return the complete updated Python code."""

        messages.append({"role": "user", "content": prompt})

        return messages

    def _extract_code(self, response: str) -> Optional[str]:
        """Extract Python code from response"""
        # Look for code blocks
        code_pattern = r"```python\s*(.*?)\s*```"
        matches = re.findall(code_pattern, response, re.DOTALL)

        if matches:
            # Return the longest code block
            return max(matches, key=len)

        # Check if the whole response looks like code
        if response.strip().startswith("import ") or response.strip().startswith("from "):
            return response.strip()

        return None


# Singleton instance
ai_service = AIService()
