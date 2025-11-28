import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Message, Project, EnvVariable, AppInstance } from '../types'

interface AppState {
  // Chat state
  messages: Message[]
  isGenerating: boolean
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void
  clearMessages: () => void
  setGenerating: (generating: boolean) => void

  // Code state
  currentCode: string
  setCode: (code: string) => void
  codeHistory: string[]
  pushCodeHistory: (code: string) => void
  undoCode: () => void

  // Project state
  projects: Project[]
  currentProject: Project | null
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Project
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
  setCurrentProject: (project: Project | null) => void

  // Environment variables
  envVars: Record<string, string>
  setEnvVar: (key: string, value: string) => void
  removeEnvVar: (key: string) => void
  loadEnvVars: (vars: Record<string, string>) => void

  // Running apps
  runningApps: AppInstance[]
  addRunningApp: (app: AppInstance) => void
  updateRunningApp: (id: string, updates: Partial<AppInstance>) => void
  removeRunningApp: (id: string) => void

  // UI state
  activeTab: 'chat' | 'code' | 'preview' | 'settings'
  setActiveTab: (tab: 'chat' | 'code' | 'preview' | 'settings') => void
  sidebarCollapsed: boolean
  toggleSidebar: () => void
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Chat state
      messages: [],
      isGenerating: false,
      addMessage: (message) => {
        const newMessage: Message = {
          ...message,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
        }
        set((state) => ({
          messages: [...state.messages, newMessage],
        }))
      },
      clearMessages: () => set({ messages: [] }),
      setGenerating: (generating) => set({ isGenerating: generating }),

      // Code state
      currentCode: '',
      setCode: (code) => {
        const current = get().currentCode
        if (current && current !== code) {
          get().pushCodeHistory(current)
        }
        set({ currentCode: code })
      },
      codeHistory: [],
      pushCodeHistory: (code) =>
        set((state) => ({
          codeHistory: [...state.codeHistory.slice(-20), code],
        })),
      undoCode: () => {
        const history = get().codeHistory
        if (history.length > 0) {
          const previousCode = history[history.length - 1]
          set({
            currentCode: previousCode,
            codeHistory: history.slice(0, -1),
          })
        }
      },

      // Project state
      projects: [],
      currentProject: null,
      addProject: (projectData) => {
        const project: Project = {
          ...projectData,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        set((state) => ({
          projects: [...state.projects, project],
          currentProject: project,
        }))
        return project
      },
      updateProject: (id, updates) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
          ),
          currentProject:
            state.currentProject?.id === id
              ? { ...state.currentProject, ...updates, updatedAt: Date.now() }
              : state.currentProject,
        })),
      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          currentProject: state.currentProject?.id === id ? null : state.currentProject,
        })),
      setCurrentProject: (project) => set({ currentProject: project }),

      // Environment variables
      envVars: {},
      setEnvVar: (key, value) =>
        set((state) => ({
          envVars: { ...state.envVars, [key]: value },
        })),
      removeEnvVar: (key) =>
        set((state) => {
          const { [key]: _, ...rest } = state.envVars
          return { envVars: rest }
        }),
      loadEnvVars: (vars) => set({ envVars: vars }),

      // Running apps
      runningApps: [],
      addRunningApp: (app) =>
        set((state) => ({
          runningApps: [...state.runningApps, app],
        })),
      updateRunningApp: (id, updates) =>
        set((state) => ({
          runningApps: state.runningApps.map((app) =>
            app.id === id ? { ...app, ...updates } : app
          ),
        })),
      removeRunningApp: (id) =>
        set((state) => ({
          runningApps: state.runningApps.filter((app) => app.id !== id),
        })),

      // UI state
      activeTab: 'chat',
      setActiveTab: (tab) => set({ activeTab: tab }),
      sidebarCollapsed: false,
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: 'streamlit-builder-storage',
      partialize: (state) => ({
        messages: state.messages,
        currentCode: state.currentCode,
        projects: state.projects,
        envVars: state.envVars,
      }),
    }
  )
)
