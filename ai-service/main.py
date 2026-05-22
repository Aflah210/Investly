from fastapi import FastAPI, HTTPException
import yfinance as yf
from fastapi.middleware.cors import CORSMiddleware
import json
import numpy as np
import pandas as pd
import ta

app = FastAPI(title="ArthAI Stock Data Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def safe_get(info_dict, key, default=None):
    val = info_dict.get(key, default)
    if val is None or (isinstance(val, float) and np.isnan(val)):
        return default
    return val

def calculate_fundamental_scores(info):
    """
    Evaluates revenue growth, profitability, debt, ROE, valuation to create sub-scores (0-10).
    """
    # 1. Financial Strength (Debt & Cash)
    dte = safe_get(info, "debtToEquity", 100)
    cr = safe_get(info, "currentRatio", 1)
    strength_score = 10 - min(10, dte / 20) + min(5, cr * 2) # Rough approximation
    strength_score = max(0, min(10, strength_score))

    # 2. Valuation Score
    pe = safe_get(info, "trailingPE", 50)
    pb = safe_get(info, "priceToBook", 10)
    # Lower is better (typically), cap at 10
    val_score = 10 - min(10, pe / 10) - min(5, pb / 2)
    val_score = max(0, min(10, val_score + 5)) # Normalizing

    # 3. Growth Score
    rev_growth = safe_get(info, "revenueGrowth", 0) * 100
    eps_growth = safe_get(info, "earningsQuarterlyGrowth", 0) * 100
    growth_score = min(10, (rev_growth + eps_growth) / 5)
    growth_score = max(0, growth_score)

    # 4. Risk Score (Lower risk = higher score)
    beta = safe_get(info, "beta", 1)
    risk_score = 10 - min(10, abs(beta - 1) * 5)
    
    return {
        "strengthScore": round(strength_score, 1),
        "valuationScore": round(val_score, 1),
        "growthScore": round(growth_score, 1),
        "riskScore": round(risk_score, 1)
    }

def calculate_technical_analysis(hist: pd.DataFrame):
    """
    Calculates RSI, 50 EMA, 200 EMA, MACD using the ta library.
    Generates bullish/bearish signals.
    """
    if len(hist) < 200:
        return {"error": "Not enough historical data for accurate 200 EMA."}
        
    close = hist['Close']
    
    # Calculate indicators
    rsi = ta.momentum.RSIIndicator(close).rsi().iloc[-1]
    ema50 = ta.trend.EMAIndicator(close, window=50).ema_indicator().iloc[-1]
    ema200 = ta.trend.EMAIndicator(close, window=200).ema_indicator().iloc[-1]
    macd = ta.trend.MACD(close).macd().iloc[-1]
    macd_signal = ta.trend.MACD(close).macd_signal().iloc[-1]
    current_price = close.iloc[-1]
    
    # Generate signals
    trend = "Bullish" if current_price > ema200 else "Bearish"
    accumulation_zone = True if rsi < 40 and current_price > ema200 else False
    
    macd_signal_str = "Bullish Crossover" if macd > macd_signal else "Bearish Crossover"
    
    return {
        "rsi": round(rsi, 2),
        "ema50": round(ema50, 2),
        "ema200": round(ema200, 2),
        "macd": round(macd, 2),
        "trend": trend,
        "macdSignal": macd_signal_str,
        "accumulationZone": accumulation_zone,
        "currentPrice": round(current_price, 2)
    }

@app.get("/")
def read_root():
    return {"message": "Welcome to ArthAI Stock Data Service"}

@app.get("/api/stocks/{ticker}/fundamentals")
def get_fundamentals(ticker: str):
    try:
        if not ticker.endswith(".NS") and not ticker.endswith(".BO"):
             ticker = f"{ticker}.NS"
             
        stock = yf.Ticker(ticker)
        info = stock.info
        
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
        }
        
        scores = calculate_fundamental_scores(info)
        
        return {"fundamentals": fundamentals, "scores": scores}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching fundamentals: {str(e)}")

@app.get("/api/stocks/{ticker}/technical")
def get_technical_analysis(ticker: str):
    try:
        if not ticker.endswith(".NS") and not ticker.endswith(".BO"):
             ticker = f"{ticker}.NS"
             
        stock = yf.Ticker(ticker)
        hist = stock.history(period="2y") # Need at least 200 days for 200 EMA
        
        if hist.empty:
             raise HTTPException(status_code=404, detail="Historical data not found")
             
        ta_data = calculate_technical_analysis(hist)
        
        return {"symbol": ticker, "technicalAnalysis": ta_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error performing TA: {str(e)}")

@app.get("/api/stocks/{ticker}/historical")
def get_historical_data(ticker: str, period: str = "1y"):
    try:
        if not ticker.endswith(".NS") and not ticker.endswith(".BO"):
             ticker = f"{ticker}.NS"
             
        stock = yf.Ticker(ticker)
        hist = stock.history(period=period)
        
        if hist.empty:
            raise HTTPException(status_code=404, detail="Historical data not found for ticker")
            
        hist = hist.reset_index()
        hist['Date'] = hist['Date'].dt.strftime('%Y-%m-%d')
        
        data = hist[['Date', 'Open', 'High', 'Low', 'Close', 'Volume']].to_dict(orient="records")
        return {"symbol": ticker, "period": period, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching historical data: {str(e)}")
