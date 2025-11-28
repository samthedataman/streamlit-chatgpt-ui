import { useCallback, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { Copy, Download, Undo2, Play, Check, X } from 'lucide-react'
import { useStore } from '../store'
import { cn } from '../lib/utils'

export function CodeEditor() {
  const { currentCode, setCode, undoCode, codeHistory } = useStore()

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (value !== undefined) {
        setCode(value)
      }
    },
    [setCode]
  )

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentCode)
  }

  const handleDownload = () => {
    const blob = new Blob([currentCode], { type: 'text/x-python' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'app.py'
    a.click()
    URL.revokeObjectURL(url)
  }

  const validatePython = (code: string): { valid: boolean; error?: string } => {
    // Basic Python syntax validation
    try {
      // Check for balanced brackets
      const brackets: Record<string, string> = { '(': ')', '[': ']', '{': '}' }
      const stack: string[] = []

      for (const char of code) {
        if (brackets[char]) {
          stack.push(brackets[char])
        } else if (Object.values(brackets).includes(char)) {
          if (stack.pop() !== char) {
            return { valid: false, error: 'Unbalanced brackets' }
          }
        }
      }

      if (stack.length > 0) {
        return { valid: false, error: 'Unclosed brackets' }
      }

      return { valid: true }
    } catch (e) {
      return { valid: false, error: 'Syntax error' }
    }
  }

  const validation = validatePython(currentCode)
  const lineCount = currentCode.split('\n').length

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-300">app.py</span>
          <span className="text-xs text-gray-500">{lineCount} lines</span>
        </div>

        <div className="flex items-center gap-1">
          {/* Validation indicator */}
          <div
            className={cn(
              'flex items-center gap-1 px-2 py-1 rounded text-xs',
              validation.valid
                ? 'bg-green-900/50 text-green-400'
                : 'bg-red-900/50 text-red-400'
            )}
          >
            {validation.valid ? (
              <>
                <Check className="w-3 h-3" />
                <span>Valid</span>
              </>
            ) : (
              <>
                <X className="w-3 h-3" />
                <span>{validation.error}</span>
              </>
            )}
          </div>

          {/* Actions */}
          <ToolbarButton
            icon={<Undo2 className="w-4 h-4" />}
            onClick={undoCode}
            disabled={codeHistory.length === 0}
            tooltip="Undo"
          />
          <ToolbarButton
            icon={<Copy className="w-4 h-4" />}
            onClick={handleCopy}
            disabled={!currentCode}
            tooltip="Copy"
          />
          <ToolbarButton
            icon={<Download className="w-4 h-4" />}
            onClick={handleDownload}
            disabled={!currentCode}
            tooltip="Download"
          />
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1">
        {currentCode ? (
          <Editor
            height="100%"
            language="python"
            value={currentCode}
            onChange={handleEditorChange}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              wordWrap: 'on',
              padding: { top: 16 },
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center p-8">
              <pre className="text-left inline-block text-sm text-gray-600 bg-gray-800 p-4 rounded-lg">
{`# Your Streamlit app will appear here
import streamlit as st

st.title("My App")
st.write("Chat with AI to generate your app!")`}
              </pre>
              <p className="mt-4 text-sm">
                Use the chat to generate your first app
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface ToolbarButtonProps {
  icon: React.ReactNode
  onClick: () => void
  disabled?: boolean
  tooltip: string
}

function ToolbarButton({ icon, onClick, disabled, tooltip }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={tooltip}
      className={cn(
        'p-2 rounded text-gray-400 hover:text-white hover:bg-gray-700',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'transition-colors'
      )}
    >
      {icon}
    </button>
  )
}
