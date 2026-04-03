from crewai import LLM
import re
import os
import json


def get_llm(api_key: str):
    os.environ["GROQ_API_KEY"] = api_key
    return LLM(
        model="groq/llama-3.3-70b-versatile",
        temperature=0.7,
        max_tokens=1200,
    )


def extract_score(text: str) -> int:
    patterns = [
        r"(?i)score[:\s]+(\d{1,3})\s*/\s*100",
        r"(?i)(\d{1,3})\s*/\s*100",
        r"(?i)score[:\s]+(\d{1,3})",
    ]
    for pat in patterns:
        m = re.search(pat, text)
        if m:
            val = int(m.group(1))
            if 0 <= val <= 100:
                return val
    return 55


def run_agent(llm: LLM, system: str, prompt: str) -> str:
    response = llm.call(
        messages=[
            {"role": "system", "content": system},
            {"role": "user",   "content": prompt},
        ]
    )
    return response if isinstance(response, str) else str(response)


def run_validation(idea: str, api_key: str, progress_callbacks: dict) -> dict:
    llm = get_llm(api_key)

    market_out = run_agent(llm,
        "You are a Senior Market Research Analyst at a top-tier VC firm with 15 years of experience. Focus on real data signals, user pain points, and growth trajectories.",
        f"Startup idea: {idea}\n\nConduct thorough market research covering:\n1. Target audience\n2. Market size (TAM/SAM/SOM)\n3. Key industry trends\n4. Demand signals\n5. Revenue model potential\n\nBe specific, use realistic numbers. 300-400 words."
    )
    progress_callbacks["market_done"]()

    progress_callbacks["competitor_start"]()
    competitor_out = run_agent(llm,
        "You are a Competitive Intelligence Specialist who has evaluated hundreds of startups for Y Combinator and Sequoia.",
        f"Startup idea: {idea}\n\nAnalyse the competitive landscape:\n1. Top 3-5 direct competitors (name them)\n2. Top 2-3 indirect competitors\n3. Each competitor's strengths and weaknesses\n4. Market gaps\n5. Differentiation strategy\n\nName real companies. 300-400 words."
    )
    progress_callbacks["competitor_done"]()

    progress_callbacks["swot_start"]()
    swot_out = run_agent(llm,
        "You are a McKinsey-trained Strategy Consultant. Your SWOT analyses are brutally honest and highly specific.",
        f"Startup idea: {idea}\n\nMarket Research:\n{market_out}\n\nCompetitor Analysis:\n{competitor_out}\n\nProduce a SWOT analysis EXACTLY like this:\n\nSTRENGTHS:\n- Point 1\n- Point 2\n- Point 3\n\nWEAKNESSES:\n- Point 1\n- Point 2\n- Point 3\n\nOPPORTUNITIES:\n- Point 1\n- Point 2\n- Point 3\n\nTHREATS:\n- Point 1\n- Point 2\n- Point 3"
    )
    progress_callbacks["swot_done"]()

    progress_callbacks["score_start"]()
    score_out = run_agent(llm,
        "You are a Y Combinator Partner who has reviewed over 10,000 startup applications. You think in first principles and are direct and fair.",
        f"Startup idea: {idea}\n\nMarket Research:\n{market_out}\n\nCompetitor Analysis:\n{competitor_out}\n\nSWOT:\n{swot_out}\n\nGive your YC-style verdict including:\n1. Score: [NUMBER]/100\n2. What excites you (2-3 sentences)\n3. Biggest risk (2-3 sentences)\n4. Critical advice for founder (2-3 sentences)\n5. Verdict: FUND IT / PROMISING / NEEDS WORK / PASS"
    )
    progress_callbacks["score_done"]()

    score_num     = extract_score(score_out)
    verdict_clean = re.sub(r"(?i)score[:\s]+\d{1,3}\s*/\s*100\s*\n?", "", score_out).strip()

    return {
        "market":     market_out,
        "competitor": competitor_out,
        "swot":       swot_out,
        "score":      score_num,
        "verdict":    verdict_clean,
    }


def run_financial_projection(idea: str, api_key: str) -> dict:
    llm = get_llm(api_key)
    system_prompt = """You are a highly analytical CFO and financial modeler.
Produce realistic 12-month financial projections based on the given startup idea.
Return ONLY a strictly valid JSON object matching this schema exactly, and NOTHING else (no markdown wrappers like ```json !!):
{
  "estimated_revenue": [Array of 12 integers representing monthly revenue in USD],
  "estimated_cost": [Array of 12 integers representing monthly cost in USD],
  "profit": [Array of 12 integers representing monthly profit in USD],
  "break_even_month": integer (1 to 12, or 0 if never breaks even),
  "summary": "String explaining the financial logic in 2-3 sentences"
}"""
    
    response = run_agent(llm, system_prompt, f"Startup idea: {idea}")
    
    # Try to clean markdown formatting just in case the LLM appends it
    cleaned_response = response.replace("```json", "").replace("```", "").strip()
    
    try:
        data = json.loads(cleaned_response)
        # Ensure arrays are exactly 12 items
        for key in ["estimated_revenue", "estimated_cost", "profit"]:
            if key not in data or not isinstance(data[key], list):
                data[key] = [0] * 12
            else:
                data[key] = data[key][:12] + [0] * max(0, 12 - len(data[key]))
                
        return {
            "estimated_revenue": data.get("estimated_revenue", [0]*12),
            "estimated_cost": data.get("estimated_cost", [0]*12),
            "profit": data.get("profit", [0]*12),
            "break_even_month": data.get("break_even_month", 0),
            "summary": data.get("summary", "Could not generate proper summary.")
        }
    except Exception as e:
        # Fallback values if LLM completely hallucinates non-JSON
        return {
            "estimated_revenue": [0, 500, 1200, 2500, 4000, 6000, 8500, 12000, 16000, 22000, 28000, 35000],
            "estimated_cost": [10000, 10500, 11000, 11200, 11500, 12000, 12000, 12500, 13000, 13500, 14000, 15000],
            "profit": [-10000, -10000, -9800, -8700, -7500, -6000, -3500, -500, 3000, 8500, 14000, 20000],
            "break_even_month": 9,
            "summary": "Defaulted to average SaaS projections due to an parsing error."
        }


def run_idea_improvement(idea: str, api_key: str) -> dict:
    llm = get_llm(api_key)
    system_prompt = """You are an elite Startup Product Manager and Visionary.
Refine the provided startup idea to improve its clarity, uniqueness, and business potential.
Return ONLY a strictly valid JSON object matching this schema exactly, and NOTHING else (no markdown wrappers like ```json !!):
{
  "improved_idea": "A powerfully rewritten, compelling 1-3 sentence pitch of the idea.",
  "suggestions": ["Pivot suggestion 1", "Market expansion suggestion 2", "Feature addition suggestion 3"]
}"""
    
    response = run_agent(llm, system_prompt, f"Startup idea: {idea}")
    cleaned_response = response.replace("```json", "").replace("```", "").strip()
    
    try:
        data = json.loads(cleaned_response)
        return {
            "improved_idea": data.get("improved_idea", "Improved idea could not be generated."),
            "suggestions": data.get("suggestions", ["Consider narrowing down your target audience.", "Define a clear monetization strategy.", "Investigate direct competitors more deeply."])
        }
    except Exception as e:
        return {
            "improved_idea": f"Enhanced version of: {idea}",
            "suggestions": ["Refine your core value proposition.", "Seek early user feedback.", "Explore potential B2B applications."]
        }
