export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  code?: string
  timestamp: number
}

export interface Project {
  id: string
  name: string
  code: string
  createdAt: number
  updatedAt: number
  status: 'draft' | 'running' | 'stopped' | 'error'
  port?: number
  url?: string
}

export interface EnvVariable {
  key: string
  value: string
  label: string
  type: 'text' | 'password'
  category: string
  required: boolean
}

export interface AppInstance {
  id: string
  projectId: string
  port: number
  status: 'starting' | 'running' | 'stopped' | 'error'
  logs: string[]
  url: string
  startedAt: number
}

export interface Template {
  id: string
  name: string
  description: string
  icon: string
  code: string
  category: string
}

export interface GenerateRequest {
  prompt: string
  history: Message[]
  currentCode?: string
}

export interface GenerateResponse {
  content: string
  code?: string
}

export interface APIError {
  message: string
  code: string
  details?: Record<string, unknown>
}
