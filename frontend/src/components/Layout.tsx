import { ReactNode } from 'react'
import { MessageSquare, Code2, Play, Settings, FolderOpen, Menu, X, Sparkles } from 'lucide-react'
import { useStore } from '../store'
import { cn } from '../lib/utils'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { activeTab, setActiveTab, sidebarCollapsed, toggleSidebar, projects, runningApps } = useStore()

  const tabs = [
    { id: 'chat' as const, label: 'Chat', icon: MessageSquare },
    { id: 'code' as const, label: 'Code', icon: Code2 },
    { id: 'preview' as const, label: 'Preview', icon: Play, badge: runningApps.length || undefined },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ]

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <aside
        className={cn(
          'bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800',
          'flex flex-col transition-all duration-300',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary-500" />
              <span className="font-semibold text-gray-900 dark:text-white">
                Streamlit Builder
              </span>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {sidebarCollapsed ? (
              <Menu className="w-5 h-5 text-gray-500" />
            ) : (
              <X className="w-5 h-5 text-gray-500" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                activeTab === tab.id
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
            >
              <tab.icon className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 text-left font-medium">{tab.label}</span>
                  {tab.badge && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                      {tab.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        {/* Projects section */}
        {!sidebarCollapsed && projects.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <FolderOpen className="w-4 h-4" />
              <span>Recent Projects</span>
            </div>
            <div className="space-y-1">
              {projects.slice(0, 5).map((project) => (
                <button
                  key={project.id}
                  className="w-full text-left px-2 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded truncate transition-colors"
                >
                  {project.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status indicator */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          {runningApps.length > 0 ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {!sidebarCollapsed && (
                <span className="text-gray-600 dark:text-gray-400">
                  {runningApps.length} app{runningApps.length > 1 ? 's' : ''} running
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" />
              {!sidebarCollapsed && (
                <span className="text-gray-500">No apps running</span>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  )
}
