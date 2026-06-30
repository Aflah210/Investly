from fastapi import FastAPI, HTTPException
import yfinance as yf
from fastapi.middleware.cors import CORSMiddleware
import json
import numpy as np
import pandas as pd
import ta
import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

app = FastAPI(title="Investly Stock Data Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GENAI_API_KEY = os.getenv("GENAI_API_KEY")
if GENAI_API_KEY:
    genai.configure(api_key=GENAI_API_KEY)

def safe_get(info_dict, key, default=None):
    val = info_dict.get(key, default)
    if val is None or (isinstance(val, float) and np.isnan(val)):
        return default
    return val

def calculate_fundamental_scores(info):
    dte = safe_get(info, "debtToEquity", 100)
    cr = safe_get(info, "currentRatio", 1)
    strength_score = 10 - min(10, dte / 20) + min(5, cr * 2)
    strength_score = max(0, min(10, strength_score))

    pe = safe_get(info, "trailingPE", 50)
    pb = safe_get(info, "priceToBook", 10)
    val_score = 10 - min(10, pe / 10) - min(5, pb / 2)
    val_score = max(0, min(10, val_score + 5))

    rev_growth = safe_get(info, "revenueGrowth", 0) * 100
    eps_growth = safe_get(info, "earningsQuarterlyGrowth", 0) * 100
    growth_score = min(10, (rev_growth + eps_growth) / 5)
    growth_score = max(0, growth_score)

    beta = safe_get(info, "beta", 1)
    risk_score = 10 - min(10, abs(beta - 1) * 5)
    
    return {
        "strengthScore": round(strength_score, 1),
        "valuationScore": round(val_score, 1),
        "growthScore": round(growth_score, 1),
        "riskScore": round(risk_score, 1)
    }

def calculate_technical_analysis(hist: pd.DataFrame):
    if len(hist) < 200:
        return None
        
    close = hist['Close']
    rsi = ta.momentum.RSIIndicator(close).rsi().iloc[-1]
    ema50 = ta.trend.EMAIndicator(close, window=50).ema_indicator().iloc[-1]
    ema200 = ta.trend.EMAIndicator(close, window=200).ema_indicator().iloc[-1]
    macd = ta.trend.MACD(close).macd().iloc[-1]
    macd_signal = ta.trend.MACD(close).macd_signal().iloc[-1]
    current_price = close.iloc[-1]
    
    trend = "Bullish" if current_price > ema200 else "Bearish"
    accumulation_zone = True if rsi < 40 and current_price > ema200 else False
    
    # Simple TA score out of 10 based on these indicators
    ta_score = 5
    if trend == "Bullish": ta_score += 2
    if accumulation_zone: ta_score += 1
    if macd > macd_signal: ta_score += 1
    if rsi > 40 and rsi < 70: ta_score += 1
    ta_score = max(0, min(10, ta_score))
    
    return {
        "rsi": 0.0 if pd.isna(rsi) else round(rsi, 2),
        "ema50": 0.0 if pd.isna(ema50) else round(ema50, 2),
        "ema200": 0.0 if pd.isna(ema200) else round(ema200, 2),
        "macd": 0.0 if pd.isna(macd) else round(macd, 2),
        "trend": trend,
        "macdSignal": "Bullish Crossover" if macd > macd_signal else "Bearish Crossover",
        "accumulationZone": accumulation_zone,
        "currentPrice": 0.0 if pd.isna(current_price) else round(current_price, 2),
        "taScore": round(ta_score, 1)
    }

def calculate_overall_score(fundamentals, ta_score):
    # Weights: Fundamentals (Growth+Strength) 40%, Valuation 25%, Technical Trend 20%, Risk 15%
    f_score = (fundamentals['strengthScore'] + fundamentals['growthScore']) / 2
    overall = (f_score * 0.40) + (fundamentals['valuationScore'] * 0.25) + (ta_score * 0.20) + (fundamentals['riskScore'] * 0.15)
    overall = round(overall, 1)
    
    if overall >= 8.0: grade = "Strong Buy (A)"
    elif overall >= 6.0: grade = "Accumulate (B)"
    elif overall >= 4.0: grade = "Hold (C)"
    else: grade = "Avoid (D)"
    
    return {
        "score": overall,
        "grade": grade,
        "confidence": "High" if fundamentals['riskScore'] > 6 else "Medium"
    }

@app.get("/api/stocks/batch")
def get_batch_stocks(tickers: str):
    ticker_list = [t.strip() for t in tickers.split(",") if t.strip()]
    formatted_tickers = [t if (t.endswith(".NS") or t.endswith(".BO")) else f"{t}.NS" for t in ticker_list]
    
    results = {}
    if not formatted_tickers:
        return results
        
    try:
        data = yf.download(" ".join(formatted_tickers), period="5d", group_by='ticker', threads=True)
        
        if len(formatted_tickers) == 1:
            t = formatted_tickers[0]
            if not data.empty and len(data) >= 2:
                closes = data['Close'].dropna().values
                if len(closes) >= 2:
                    curr, prev = float(closes[-1]), float(closes[-2])
                    results[t.replace(".NS", "")] = {
                        "currentPrice": round(curr, 2),
                        "change": round(curr - prev, 2),
                        "percentChange": round(((curr - prev) / prev) * 100, 2)
                    }
        else:
            for t in formatted_tickers:
                try:
                    if t in data:
                        t_data = data[t]['Close'].dropna()
                        if len(t_data) >= 2:
                            curr, prev = float(t_data.iloc[-1]), float(t_data.iloc[-2])
                            results[t.replace(".NS", "")] = {
                                "currentPrice": round(curr, 2),
                                "change": round(curr - prev, 2),
                                "percentChange": round(((curr - prev) / prev) * 100, 2)
                            }
                except Exception:
                    continue
        return results
    except Exception as e:
        print(f"Batch error: {e}")
        return results


@app.get("/api/stocks/{ticker}/analyze")
def generate_full_analysis(ticker: str):
    if not ticker.endswith(".NS") and not ticker.endswith(".BO"):
        ticker = f"{ticker}.NS"
        
    try:
        stock = yf.Ticker(ticker)
        info = stock.info
        hist = stock.history(period="2y")
        
        if hist.empty:
            raise HTTPException(status_code=404, detail="Historical data not found")
            
        f_scores = calculate_fundamental_scores(info)
        ta_data = calculate_technical_analysis(hist)
        
        if not ta_data:
            raise HTTPException(status_code=400, detail="Not enough data for technical analysis")
            
        overall_score = calculate_overall_score(f_scores, ta_data['taScore'])
        
        # Generate AI Report
        report_text = "AI report generation is unavailable (API key missing)."
        if GENAI_API_KEY:
            model = genai.GenerativeModel("gemini-1.5-pro")
            prompt = f"""
            Write a professional long-term investment analysis report for {ticker}.
            Company: {info.get('longName', ticker)}
            Current Price: {info.get('currentPrice')}
            Fundamental Scores (out of 10): Strength {f_scores['strengthScore']}, Valuation {f_scores['valuationScore']}, Growth {f_scores['growthScore']}, Risk {f_scores['riskScore']}.
            Technical Analysis: Trend is {ta_data['trend']}, RSI is {ta_data['rsi']}, Accumulation Zone: {ta_data['accumulationZone']}.
            Overall Investment Score: {overall_score['score']}/10. Grade: {overall_score['grade']}.
            
            RULES:
            - Focus on long-term outlook, risk summary, accumulation suggestion, and valuation analysis.
            - NEVER guarantee profit or returns. Do not give direct financial advice.
            - USE terms like "historically favorable", "long-term bullish indicators", "potential accumulation zone".
            - Keep it concise, professional, and structured with clear headings.
            """
            try:
                response = model.generate_content(prompt)
                report_text = response.text
            except Exception as e:
                report_text = f"Error generating AI report: {str(e)}"
        
        return {
            "symbol": ticker,
            "companyName": info.get("longName", ticker),
            "fundamentals": f_scores,
            "technical": ta_data,
            "investmentScore": overall_score,
            "aiReport": report_text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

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
        hist.fillna(0, inplace=True)
        
        data = hist[['Date', 'Open', 'High', 'Low', 'Close', 'Volume']].to_dict(orient="records")
        return {"symbol": ticker, "period": period, "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching historical data: {str(e)}")
