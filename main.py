from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from crew import run_validation, run_financial_projection, run_idea_improvement
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this to ["http://localhost:3000"] for stricter security
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class StartupRequest(BaseModel):
    idea: str
    industry: str
    target: str

class FinancialRequest(BaseModel):
    idea: str

@app.get("/")
def root():
    return {"message": "AI Startup Validator API is running"}

@app.post("/validate")
def validate_startup(data: StartupRequest):
    try:
        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            return {"error": "GROQ_API_KEY not set"}

        full_idea = f"{data.idea}\nIndustry: {data.industry}\nTarget Market: {data.target}"

        result = run_validation(
            idea=full_idea,
            api_key=api_key,
            progress_callbacks={
                "market_done": lambda: None,
                "competitor_start": lambda: None,
                "competitor_done": lambda: None,
                "swot_start": lambda: None,
                "swot_done": lambda: None,
                "score_start": lambda: None,
                "score_done": lambda: None,
            }
        )

        return result

    except Exception as e:
        return {"error": str(e)}

@app.post("/financials")
def generate_financials(data: FinancialRequest):
    try:
        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            return {"error": "GROQ_API_KEY not set"}

        result = run_financial_projection(
            idea=data.idea,
            api_key=api_key
        )

        return result

    except Exception as e:
        return {"error": str(e)}

@app.post("/improve")
def improve_idea(data: FinancialRequest):
    try:
        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            return {"error": "GROQ_API_KEY not set"}

        result = run_idea_improvement(
            idea=data.idea,
            api_key=api_key
        )

        return result

    except Exception as e:
        return {"error": str(e)}