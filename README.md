# Investly - AI-Powered Indian Stock Analysis Platform

Investly is a full-stack platform designed to help users analyze Indian stocks for long-term investing. It integrates market data, technical and fundamental analysis, and AI-generated investment reports to provide a comprehensive view of a stock's long-term potential.

## Project Structure

This repository is organized into a monorepo structure containing three distinct services:

1. **`client/` (Frontend)**
   - **Role:** The user-facing web application built with React, Vite, Tailwind CSS, and Redux.
   - **Purpose:** Provides the interactive dashboard, charts, watchlists, and AI reports to the user.
   - **Communication:** Sends RESTful API requests to the `server/` to fetch data, authenticate users, and retrieve analysis.

2. **`server/` (Backend API)**
   - **Role:** The core Node.js & Express.js backend connecting to MongoDB.
   - **Purpose:** Handles user authentication (JWT), database operations (saving watchlists, portfolios), and acts as a gateway/proxy for the AI service.
   - **Communication:** Communicates with the `client/` to serve data, and makes internal HTTP requests to the `ai-service/` for heavy data crunching and AI generation.

3. **`ai-service/` (Python Data & AI Engine)**
   - **Role:** A FastAPI Python service handling heavy data processing.
   - **Purpose:** Fetches market data using `yfinance`, performs technical and fundamental calculations, calculates the overall investment score, and communicates with LLMs (OpenAI/Gemini) to generate plain-text investment reports.
   - **Communication:** Exposes internal endpoints consumed by the `server/`. It does not typically communicate directly with the `client/`.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- MongoDB (Atlas or Local instance)

### 1. Backend Server Setup
```bash
cd server
npm install
```
Create a `.env` file based on `.env.example`:
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```
Run the server:
```bash
npm run dev
```

### 2. AI Service (FastAPI) Setup
```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```
Create a `.env` file based on `.env.example`:
```
PORT=8000
GENAI_API_KEY=your_gemini_api_key
```
Run the service:
```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd client
npm install
```
Create a `.env` file based on `.env.example`:
```
VITE_API_URL=http://localhost:5000
VITE_AI_API_URL=http://localhost:8000
```
Run the client:
```bash
npm run dev
```

## Deployment Architecture
- **Frontend:** Can be deployed seamlessly to Vercel (see `vercel.json` for routing configurations).
- **Backend & AI Service:** Both contain `Procfile`s and can be deployed to Render or Railway. Set environment variables exactly as shown in `.env.example` in production.
- **Database:** MongoDB Atlas is recommended for production.
