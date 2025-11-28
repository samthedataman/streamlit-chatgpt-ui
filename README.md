# Streamlit Chat Builder

A Lovable-style AI-powered app builder specifically designed for creating Streamlit applications. Chat with AI to generate, modify, and run Streamlit apps in real-time with sandboxed execution.

![Streamlit Builder](https://img.shields.io/badge/Built%20with-React%20%2B%20FastAPI-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

-  **AI-Powered Code Generation** - Describe your app in natural language and get working Streamlit code
-  **Live Preview** - Run your generated apps instantly in sandboxed environments
- ⚙️ **Environment Manager** - Easy .env-style interface for managing API keys and secrets
-  **Code Editor** - Monaco-based editor with syntax highlighting and validation
-  **Starter Templates** - Quick-start with pre-built dashboard, chat, form, and data explorer templates
-  **Real-time Collaboration** - Iteratively modify your apps through conversation

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                   │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────────┐ │
│  │  Chat   │  │  Code   │  │ Preview │  │ Settings (.env) │ │
│  └─────────┘  └─────────┘  └─────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend (FastAPI)                          │
│  ┌──────────────┐  ┌─────────────┐  ┌────────────────────┐  │
│  │ AI Service   │  │ App Manager │  │ Template Service   │  │
│  │ (OpenAI/     │  │ (Process    │  │ (Starter           │  │
│  │  Anthropic)  │  │  Sandbox)   │  │  Templates)        │  │
│  └──────────────┘  └─────────────┘  └────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              Sandboxed Streamlit Apps                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │ App 8502 │  │ App 8503 │  │ App 8504 │  ...              │
│  └──────────┘  └──────────┘  └──────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- Docker (optional, for sandboxed execution)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-repo/streamlit-chat-builder.git
   cd streamlit-chat-builder
   ```

2. **Set up the backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Set up the frontend**
   ```bash
   cd frontend
   npm install
   ```

4. **Configure environment variables**
   ```bash
   # Create .env file in the root directory
   cp .env.example .env
   # Add your API keys
   echo "OPENAI_API_KEY=your_key_here" >> .env
   ```

5. **Start the development servers**

   In one terminal (backend):
   ```bash
   cd backend
   uvicorn app.main:app --reload --port 8000
   ```

   In another terminal (frontend):
   ```bash
   cd frontend
   npm run dev
   ```

6. **Open the app**
   Navigate to `http://localhost:3000`

### Docker Setup

```bash
# Build and run with Docker Compose
docker-compose up --build
```

## Usage

### Building Your First App

1. **Start with a prompt**: Describe what you want to build
   - "Create a dashboard with sales charts and KPIs"
   - "Build a file uploader that previews CSV data"
   - "Make a chat interface with OpenAI"

2. **Use templates**: Click on a starter template to get going quickly

3. **Iterate**: Ask for modifications
   - "Add a date filter to the sidebar"
   - "Make the chart interactive with Plotly"
   - "Add a download button for the data"

4. **Run your app**: Click "Run App" to see it live in the preview panel

### Managing API Keys

1. Go to the **Settings** tab
2. Enter your API keys in the appropriate fields:
   - **OpenAI API Key** (required for code generation)
   - Database URLs
   - Cloud storage credentials
   - Other API keys your apps might need

3. Click **Save All** to persist your settings

### Running Apps

- Generated apps run on ports 8502-8600
- Apps are isolated and run with their own environment variables
- Logs are streamed in real-time in the preview panel
- Stop apps when you're done to free up ports

## Project Structure

```
streamlit-chat-builder/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── store/           # Zustand state management
│   │   ├── lib/             # Utilities and API client
│   │   └── types/           # TypeScript types
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic
│   │   └── models/          # Pydantic models
│   └── requirements.txt
│
├── docker/                   # Docker configurations
│   └── Dockerfile.sandbox   # Sandboxed Streamlit runner
│
├── docker-compose.yml       # Full stack orchestration
└── README.md
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/generate` | POST | Generate code from prompt |
| `/api/generate/stream` | POST | Stream generated code |
| `/api/apps` | GET | List running apps |
| `/api/apps/run` | POST | Run a Streamlit app |
| `/api/apps/{id}/stop` | POST | Stop a running app |
| `/api/apps/{id}/logs` | GET | Get app logs |
| `/api/templates` | GET | List available templates |
| `/api/env/validate` | POST | Validate environment variables |

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key for code generation | Yes |
| `ANTHROPIC_API_KEY` | Anthropic API key (alternative) | No |
| `DATABASE_URL` | PostgreSQL connection string | No |
| `MONGODB_URI` | MongoDB connection string | No |

### Frontend Configuration

Edit `frontend/vite.config.ts` to configure the development server:

```typescript
export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [Streamlit](https://streamlit.io/)
- UI powered by [React](https://react.dev/) and [Tailwind CSS](https://tailwindcss.com/)
- Code generation by [OpenAI](https://openai.com/)
