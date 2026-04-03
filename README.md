---
title: AI Startup Validator
emoji: 🚀
colorFrom: yellow
colorTo: red
sdk: streamlit
sdk_version: 1.35.0
app_file: app.py
pinned: false
license: mit
---

# 🚀 AI Startup Idea Validator

> Describe your startup idea → 4 AI agents research it → get a YC-style score + full report

## 🤖 Agent Pipeline

| Agent | Role | Output |
|---|---|---|
| 🔍 Market Research Agent | Analyses TAM/SAM/SOM, trends, demand | Market report |
| 🥊 Competitor Analysis Agent | Names real competitors, finds gaps | Competitive landscape |
| 📊 SWOT Analysis Agent | Strengths, Weaknesses, Opportunities, Threats | SWOT grid |
| 🏆 Scoring Agent | YC-style partner review | Score /100 + verdict |

## 🧠 Tech Stack

- **CrewAI** — Multi-agent orchestration
- **LLaMA 3.3 70B via Groq** — LLM backbone (free)
- **LangChain** — LLM interface
- **Streamlit** — UI

## ⚡ Local Setup

```bash
git clone https://github.com/YOUR_USERNAME/startup-validator.git
cd startup-validator

python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env       # add your Groq key

streamlit run app.py
```

## ☁️ Deploy

**Streamlit Cloud:** push repo → share.streamlit.io → add `GROQ_API_KEY` secret → Deploy

**Hugging Face Spaces:** create Space (Streamlit SDK) → push repo → add `GROQ_API_KEY` in Settings

## 💼 Resume Bullet

> "Built a multi-agent AI startup validator using CrewAI with 4 specialized agents (market research, competitor analysis, SWOT, YC-style scoring). Orchestrated sequential task execution with LLaMA 3.3 via Groq. Deployed on Streamlit Cloud."
