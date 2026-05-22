from fastapi import FastAPI, HTTPException
import yfinance as yf
from fastapi.middleware.cors import CORSMiddleware
import json
import numpy as np

app = FastAPI(title="ArthAI Stock Data Service", version="1.0.0")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def safe_get(info_dict, key, default=None):
    """Safely get values from yfinance info dictionary, handling NaN or None."""
    val = info_dict.get(key, default)
    if val is None or (isinstance(val, float) and np.isnan(val)):
        return default
    return val

@app.get("/")
def read_root():
    return {"message": "Welcome to ArthAI Stock Data Service"}

@app.get("/api/stocks/{ticker}/fundamentals")
def get_fundamentals(ticker: str):
    """
    Fetch fundamental data for an Indian stock (must end in .NS for NSE).
    """
    try:
        if not ticker.endswith(".NS") and not ticker.endswith(".BO"):
             # Default to NSE if no exchange suffix is provided for Indian stocks
             ticker = f"{ticker}.NS"
             
        stock = yf.Ticker(ticker)
        info = stock.info
        
        # Extract required metrics
        fundamentals = {
            "symbol": ticker,
            "companyName": safe_get(info, "longName", ticker),
            "currentPrice": safe_get(info, "currentPrice", 0),
            "marketCap": safe_get(info, "marketCap", 0),
            "peRatio": safe_get(info, "trailingPE", 0),
            "roe": safe_get(info, "returnOnEquity", 0),
            "eps": safe_get(info, "trailingEps", 0),
            "revenueGrowth": safe_get(info, "revenueGrowth", 0),
            "dividendYield": safe_get(info, "dividendYield", 0),
            "volume": safe_get(info, "volume", 0),
            "industry": safe_get(info, "industry", "Unknown"),
            "sector": safe_get(info, "sector", "Unknown"),
        }
        
        return fundamentals
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching fundamentals: {str(e)}")

@app.get("/api/stocks/{ticker}/historical")
def get_historical_data(ticker: str, period: str = "1y"):
    """
    Fetch historical price and volume data.
    """
    try:
        if not ticker.endswith(".NS") and not ticker.endswith(".BO"):
             ticker = f"{ticker}.NS"
             
        stock = yf.Ticker(ticker)
        # Fetch historical data
        hist = stock.history(period=period)
        
        if hist.empty:
            raise HTTPException(status_code=404, detail="Historical data not found for ticker")
            
        # Reset index to make Date a column, and format it
        hist = hist.reset_index()
        # Convert Timestamp to string for JSON serialization
        hist['Date'] = hist['Date'].dt.strftime('%Y-%m-%d')
        
        # Select relevant columns
        data = hist[['Date', 'Open', 'High', 'Low', 'Close', 'Volume']].to_dict(orient="records")
        
        return {"symbol": ticker, "period": period, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching historical data: {str(e)}")
