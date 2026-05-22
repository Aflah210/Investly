# ArthAI - AI-Powered Indian Stock Analysis Platform

ArthAI is a full-stack platform designed to help users analyze Indian stocks for long-term investing. It integrates market data, technical and fundamental analysis, and AI-generated investment reports to provide a comprehensive view of a stock's long-term potential.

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

*(Instructions for setting up the environment will be added as phases are completed)*
