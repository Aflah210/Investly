# ArthAI - AI-Powered Indian Stock Investment Analysis Platform

Welcome to the **ArthAI** project repository! This platform helps users analyze Indian stocks for long-term investing by providing historical data, financial fundamentals, technical indicators, and AI-generated investment reports.

## Project Architecture

This is a full-stack application composed of three main services:

### 1. Frontend (`/client`)
- **What it is**: The user interface built with React, Vite, and Tailwind CSS.
- **Why it exists**: To provide users with a beautiful, responsive dashboard to view stock charts, manage watchlists, and read AI reports.
- **How it communicates**: It makes HTTP REST API calls to the **Node.js Express Backend**. It handles state management using Redux Toolkit.

### 2. Backend (`/server`)
- **What it is**: The core API server built with Node.js, Express, and MongoDB.
- **Why it exists**: It handles user authentication, manages user data (like watchlists and portfolios), and acts as a secure intermediary layer.
- **How it communicates**:
  - Serves REST APIs to the **Frontend** (`/client`).
  - Fetches and stores data in **MongoDB**.
  - Makes HTTP requests to the **Python AI Service** when complex analysis or AI report generation is needed.

### 3. AI Service (`/ai-service`)
- **What it is**: A dedicated microservice built with Python and FastAPI.
- **Why it exists**: Python is the industry standard for data science and AI. This service leverages powerful libraries like `pandas`, `yfinance`, and `scikit-learn` to fetch raw market data, compute technical indicators, and interface with LLMs (like OpenAI/Gemini) for report generation.
- **How it communicates**: It exposes internal APIs that are called by the **Node.js Backend**. It handles the heavy data processing so the Node server remains fast and responsive.

## Getting Started

*(Instructions on how to run each service will be added here as the project develops)*
