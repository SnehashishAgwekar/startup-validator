import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from dotenv import load_dotenv

from crew import run_validation

load_dotenv()

app = FastAPI(
    title="AI Startup Validator API",
    description="API for validating startup ideas using AI agents.",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (update in production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ValidationRequest(BaseModel):
    idea: str
    industry: str
    target: str

def no_op():
    pass

# Dummy callbacks since Streamlit UI updates are removed
PROGRESS_CALLBACKS = {
    "market_done": no_op,
    "competitor_start": no_op,
    "competitor_done": no_op,
    "swot_start": no_op,
    "swot_done": no_op,
    "score_start": no_op,
    "score_done": no_op,
}

@app.post("/validate")
def validate_idea(request: ValidationRequest):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY is not set in the environment")
    
    if not request.idea or len(request.idea.strip()) < 20:
        raise HTTPException(
            status_code=400, 
            detail="Startup idea description must be at least 20 characters long"
        )

    # Combine idea, industry, and target into one string as required
    full_idea = f"{request.idea.strip()}\nIndustry: {request.industry}\nTarget Market: {request.target}"

    try:
        results = run_validation(
            idea=full_idea,
            api_key=api_key,
            progress_callbacks=PROGRESS_CALLBACKS
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Validation completely failed: {str(e)}")

# This allows running the file directly with `python app.py`
if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
