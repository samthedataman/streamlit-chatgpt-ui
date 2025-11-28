import { useState } from 'react'
import { Eye, EyeOff, Plus, Trash2, Save, Upload, Download, AlertCircle, CheckCircle } from 'lucide-react'
import { useStore } from '../store'
import { cn } from '../lib/utils'

const ENV_CATEGORIES = [
  {
    name: 'AI & LLM',
    icon: '🤖',
    variables: [
      { key: 'OPENAI_API_KEY', label: 'OpenAI API Key', type: 'password' as const, required: true },
      { key: 'OPENAI_ORG_ID', label: 'OpenAI Organization ID', type: 'text' as const, required: false },
      { key: 'ANTHROPIC_API_KEY', label: 'Anthropic API Key', type: 'password' as const, required: false },
    ],
  },
  {
    name: 'Database',
    icon: '🗄️',
    variables: [
      { key: 'DATABASE_URL', label: 'PostgreSQL URL', type: 'password' as const, required: false },
      { key: 'MONGODB_URI', label: 'MongoDB URI', type: 'password' as const, required: false },
      { key: 'REDIS_URL', label: 'Redis URL', type: 'password' as const, required: false },
    ],
  },
  {
    name: 'Cloud Storage',
    icon: '☁️',
    variables: [
      { key: 'AWS_ACCESS_KEY_ID', label: 'AWS Access Key', type: 'password' as const, required: false },
      { key: 'AWS_SECRET_ACCESS_KEY', label: 'AWS Secret Key', type: 'password' as const, required: false },
      { key: 'S3_BUCKET_NAME', label: 'S3 Bucket Name', type: 'text' as const, required: false },
    ],
  },
  {
    name: 'APIs',
    icon: '🔌',
    variables: [
      { key: 'GOOGLE_API_KEY', label: 'Google API Key', type: 'password' as const, required: false },
      { key: 'GITHUB_TOKEN', label: 'GitHub Token', type: 'password' as const, required: false },
      { key: 'STRIPE_API_KEY', label: 'Stripe API Key', type: 'password' as const, required: false },
    ],
  },
]

export function EnvManager() {
  const { envVars, setEnvVar, removeEnvVar, loadEnvVars } = useStore()
  const [showValues, setShowValues] = useState<Record<string, boolean>>({})
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  const toggleShowValue = (key: string) => {
    setShowValues((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleSave = async () => {
    setSaveStatus('saving')
    // Save to backend
    try {
      await fetch('/api/env', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(envVars),
      })
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    } catch (error) {
      setSaveStatus('idle')
    }
  }

  const handleAddCustom = () => {
    if (newKey && newValue) {
      setEnvVar(newKey.toUpperCase().replace(/\s+/g, '_'), newValue)
      setNewKey('')
      setNewValue('')
    }
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      const vars: Record<string, string> = {}

      content.split('\n').forEach((line) => {
        const trimmed = line.trim()
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
          const [key, ...valueParts] = trimmed.split('=')
          const value = valueParts.join('=').replace(/^["']|["']$/g, '')
          vars[key.trim()] = value
        }
      })

      loadEnvVars({ ...envVars, ...vars })
    }
    reader.readAsText(file)
  }

  const handleExport = () => {
    const content = Object.entries(envVars)
      .filter(([_, value]) => value)
      .map(([key, value]) => `${key}="${value}"`)
      .join('\n')

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '.env'
    a.click()
    URL.revokeObjectURL(url)
  }

  // Get custom variables (not in predefined categories)
  const predefinedKeys = ENV_CATEGORIES.flatMap((cat) => cat.variables.map((v) => v.key))
  const customVars = Object.entries(envVars).filter(
    ([key]) => !predefinedKeys.includes(key) && envVars[key]
  )

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Environment Variables
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Securely manage your API keys and configuration
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span className="text-sm">Import</span>
              <input
                type="file"
                accept=".env,.txt"
                onChange={handleImport}
                className="hidden"
              />
            </label>

            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm">Export</span>
            </button>

            <button
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-white transition-colors',
                saveStatus === 'saved'
                  ? 'bg-green-500'
                  : 'bg-primary-500 hover:bg-primary-600'
              )}
            >
              {saveStatus === 'saved' ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm">Saved</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span className="text-sm">Save All</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-6">
          {ENV_CATEGORIES.map((category) => (
            <div
              key={category.name}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                  <span>{category.icon}</span>
                  {category.name}
                </h3>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {category.variables.map((variable) => (
                  <EnvVariableRow
                    key={variable.key}
                    variable={variable}
                    value={envVars[variable.key] || ''}
                    onChange={(value) => setEnvVar(variable.key, value)}
                    showValue={showValues[variable.key]}
                    onToggleShow={() => toggleShowValue(variable.key)}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Custom Variables */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                <span>⚡</span>
                Custom Variables
              </h3>
            </div>

            <div className="p-4 space-y-4">
              {/* Add new */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="VARIABLE_NAME"
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <input
                  type="password"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Value"
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  onClick={handleAddCustom}
                  disabled={!newKey || !newValue}
                  className="px-3 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              {/* Custom variables list */}
              {customVars.length > 0 && (
                <div className="space-y-2">
                  {customVars.map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                    >
                      <span className="font-mono text-sm text-gray-700 dark:text-gray-300 flex-1">
                        {key}
                      </span>
                      <span className="text-sm text-gray-500">
                        {'•'.repeat(Math.min(value.length, 20))}
                      </span>
                      <button
                        onClick={() => removeEnvVar(key)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Warning */}
        <div className="mt-6 flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>Security Note:</strong> Your API keys are stored locally and passed securely to
            your Streamlit apps. Never share your .env file or commit it to version control.
          </div>
        </div>
      </div>
    </div>
  )
}

interface EnvVariableRowProps {
  variable: { key: string; label: string; type: 'text' | 'password'; required: boolean }
  value: string
  onChange: (value: string) => void
  showValue: boolean
  onToggleShow: () => void
}

function EnvVariableRow({
  variable,
  value,
  onChange,
  showValue,
  onToggleShow,
}: EnvVariableRowProps) {
  const isSet = Boolean(value)

  return (
    <div className="px-4 py-3 flex items-center gap-4">
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {variable.label}
          {variable.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <span className="text-xs text-gray-500 font-mono">{variable.key}</span>
      </div>

      <div className="flex items-center gap-2 flex-1">
        <input
          type={variable.type === 'password' && !showValue ? 'password' : 'text'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Enter ${variable.label.toLowerCase()}...`}
          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        {variable.type === 'password' && (
          <button
            onClick={onToggleShow}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            {showValue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      <div className="w-20 text-right">
        {isSet ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs">
            <CheckCircle className="w-3 h-3" />
            Set
          </span>
        ) : variable.required ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs">
            Required
          </span>
        ) : (
          <span className="text-xs text-gray-400">Optional</span>
        )}
      </div>
    </div>
  )
}
