from fastapi import FastAPI, HTTPException
import yfinance as yf
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

app = FastAPI(title="ArthAI AI Service", version="1.0.0")

# Configure Gemini
GENAI_API_KEY = os.getenv("GENAI_API_KEY")
if GENAI_API_KEY:
    genai.configure(api_key=GENAI_API_KEY)

class ReportRequest(BaseModel):
    ticker: str

@app.get("/")
def read_root():
    return {"message": "Welcome to ArthAI AI Service"}

@app.get("/api/data/{ticker}")
def get_stock_data(ticker: str):
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1y")
        
        if hist.empty:
            raise HTTPException(status_code=404, detail="Stock data not found")
            
        data = {
            "current_price": stock.info.get("currentPrice", 0),
            "long_name": stock.info.get("longName", ticker),
            "history": hist.reset_index().to_dict(orient="records")
        }
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/report")
def generate_report(req: ReportRequest):
    if not GENAI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured")
        
    try:
        # Fetch basic stock info for the prompt
        stock = yf.Ticker(req.ticker)
        info = stock.info
        name = info.get("longName", req.ticker)
        price = info.get("currentPrice", "Unknown")
        industry = info.get("industry", "Unknown")
        
        model = genai.GenerativeModel("gemini-1.5-pro")
        prompt = f"Write a brief, professional investment analysis report for {name} ({req.ticker}) in the {industry} industry. The current price is {price}. Focus on long term investing prospects."
        
        response = model.generate_content(prompt)
        
        return {"ticker": req.ticker, "report": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
