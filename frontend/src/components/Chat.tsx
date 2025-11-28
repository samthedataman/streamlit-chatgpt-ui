import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, Loader2 } from 'lucide-react'
import { useStore } from '../store'
import { streamGenerate } from '../lib/api'
import { cn, formatDate, extractCodeFromResponse } from '../lib/utils'

const SUGGESTIONS = [
  { icon: '📊', title: 'Dashboard', prompt: 'Create a data dashboard with charts, metrics, and filters for analyzing sales data' },
  { icon: '💬', title: 'Chat App', prompt: 'Build a ChatGPT-style chat interface with message history and AI responses' },
  { icon: '📁', title: 'File Explorer', prompt: 'Create a file upload app that lets users upload CSV files and explore the data' },
  { icon: '📝', title: 'Form Builder', prompt: 'Build a contact form with validation, multiple input types, and submission handling' },
  { icon: '📈', title: 'Analytics', prompt: 'Create a real-time analytics dashboard with live updating charts and KPIs' },
  { icon: '🔍', title: 'Data Search', prompt: 'Build a searchable data table with filtering, sorting, and pagination' },
]

export function Chat() {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const {
    messages,
    isGenerating,
    addMessage,
    setGenerating,
    setCode,
    currentCode,
  } = useStore()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = async (prompt: string) => {
    if (!prompt.trim() || isGenerating) return

    setInput('')
    addMessage({ role: 'user', content: prompt })
    setGenerating(true)

    try {
      let fullResponse = ''

      // Add a placeholder assistant message
      const assistantMessageId = crypto.randomUUID()
      addMessage({ role: 'assistant', content: '' })

      for await (const chunk of streamGenerate({
        prompt,
        history: messages,
        currentCode,
      })) {
        fullResponse += chunk
        // Update the last message with new content
        useStore.setState((state) => ({
          messages: state.messages.map((msg, idx) =>
            idx === state.messages.length - 1
              ? { ...msg, content: fullResponse }
              : msg
          ),
        }))
      }

      // Extract and set code
      const code = extractCodeFromResponse(fullResponse)
      if (code) {
        setCode(code)
        // Update message with code reference
        useStore.setState((state) => ({
          messages: state.messages.map((msg, idx) =>
            idx === state.messages.length - 1
              ? { ...msg, code }
              : msg
          ),
        }))
      }
    } catch (error) {
      addMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please check your API key in Settings.',
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(input)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <WelcomeScreen onSelectSuggestion={handleSubmit} />
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isGenerating && (
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="relative flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your Streamlit app..."
            className={cn(
              'flex-1 resize-none rounded-lg border border-gray-300 dark:border-gray-600',
              'bg-white dark:bg-gray-800 px-4 py-3 pr-12',
              'focus:outline-none focus:ring-2 focus:ring-primary-500',
              'placeholder-gray-400 dark:placeholder-gray-500',
              'min-h-[52px] max-h-[200px]'
            )}
            rows={1}
            disabled={isGenerating}
          />
          <button
            onClick={() => handleSubmit(input)}
            disabled={!input.trim() || isGenerating}
            className={cn(
              'absolute right-2 bottom-2 p-2 rounded-lg',
              'bg-primary-500 text-white',
              'hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors'
            )}
          >
            {isGenerating ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}

function WelcomeScreen({ onSelectSuggestion }: { onSelectSuggestion: (prompt: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="mb-6">
        <Sparkles className="w-12 h-12 text-primary-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Build Streamlit Apps with AI
        </h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          Describe what you want to build and I'll generate a complete Streamlit app for you.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
        {SUGGESTIONS.map((suggestion, idx) => (
          <button
            key={idx}
            onClick={() => onSelectSuggestion(suggestion.prompt)}
            className={cn(
              'flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700',
              'hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20',
              'transition-all text-left group'
            )}
          >
            <span className="text-2xl">{suggestion.icon}</span>
            <span className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600">
              {suggestion.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

interface MessageBubbleProps {
  message: {
    id: string
    role: 'user' | 'assistant' | 'system'
    content: string
    code?: string
    timestamp: number
  }
}

function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const [showCode, setShowCode] = useState(false)

  return (
    <div
      className={cn(
        'flex animate-fade-in-up',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3',
          isUser
            ? 'bg-primary-500 text-white rounded-br-md'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md'
        )}
      >
        <div className="whitespace-pre-wrap break-words">{message.content}</div>

        {message.code && (
          <div className="mt-2">
            <button
              onClick={() => setShowCode(!showCode)}
              className={cn(
                'text-sm underline',
                isUser ? 'text-white/80' : 'text-primary-500'
              )}
            >
              {showCode ? 'Hide code' : 'View generated code'}
            </button>
            {showCode && (
              <pre
                className={cn(
                  'mt-2 p-3 rounded-lg text-sm overflow-x-auto',
                  isUser ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
                )}
              >
                <code>{message.code}</code>
              </pre>
            )}
          </div>
        )}

        <div
          className={cn(
            'text-xs mt-1',
            isUser ? 'text-white/60' : 'text-gray-500'
          )}
        >
          {formatDate(message.timestamp)}
        </div>
      </div>
    </div>
  )
}
