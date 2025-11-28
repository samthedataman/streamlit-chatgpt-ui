import { Layout } from './components/Layout'
import { Chat } from './components/Chat'
import { CodeEditor } from './components/CodeEditor'
import { Preview } from './components/Preview'
import { EnvManager } from './components/EnvManager'
import { useStore } from './store'

function App() {
  const { activeTab } = useStore()

  return (
    <Layout>
      <div className="h-full">
        {activeTab === 'chat' && (
          <div className="h-full flex">
            {/* Chat panel */}
            <div className="flex-1 border-r border-gray-200 dark:border-gray-700">
              <Chat />
            </div>
            {/* Code panel - always visible alongside chat */}
            <div className="flex-1">
              <CodeEditor />
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="h-full">
            <CodeEditor />
          </div>
        )}

        {activeTab === 'preview' && (
          <div className="h-full">
            <Preview />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="h-full">
            <EnvManager />
          </div>
        )}
      </div>
    </Layout>
  )
}

export default App
