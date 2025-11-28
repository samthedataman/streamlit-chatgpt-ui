# Backend Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install Streamlit for local app running
RUN pip install --no-cache-dir streamlit>=1.28.0 pandas>=2.0.0 numpy>=1.24.0 plotly>=5.18.0

# Copy source
COPY . .

# Create directories
RUN mkdir -p sandbox_apps

# Expose port
EXPOSE 8000

# Run server
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
