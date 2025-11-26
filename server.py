from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google.adk.agents import Agent
from google.adk.runners import InMemoryRunner
from google.genai.types import Content, Part
import os

load_dotenv()
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- RUBRIC CALCULATOR ---
def calculate_risk_score(
    data_selling: bool,
    sensitive_data: bool,
    bad_retention: bool,
    forced_arbitration: bool,
    no_contact_info: bool,
    good_compliance: bool
) -> dict:
    """Math only. Returns the score."""
    score = 0
    
    # Debug print
    print(f"\n🧮 MATH: Sell={data_selling}, Sens={sensitive_data}, Ret={bad_retention}, Arb={forced_arbitration}")
    
    if data_selling: score += 4
    if sensitive_data: score += 3
    if bad_retention: score += 2
    if forced_arbitration: score += 2
    if no_contact_info: score += 1
    if good_compliance: score -= 2
    
    if score > 10: score = 10
    if score < 0: score = 0
    
    return {"risk_score": score}

# --- AGENT SETUP ---
root_agent = Agent(
    model='gemini-2.0-flash', 
    name='legal_eagle',
    instruction="""
    You are a robotic privacy auditor.
    
    INTERNAL PROCESS:
    1. Scan text for: data_selling, sensitive_data, bad_retention, forced_arbitration, no_contact_info, good_compliance.
    2. Call 'calculate_risk_score' with these booleans.
    
    EXTERNAL OUTPUT (PRINT ONLY THIS):
    
    RISK SCORE: [Score]/10
    
    EXECUTIVE SUMMARY:
    [One direct sentence about the privacy risk.]
    
    KEY CONCERNS:
    [Translate the TRUE flags into human-readable warnings using this mapping:]
    - If data_selling is True -> "Explicitly allows selling or sharing data for third-party marketing."
    - If sensitive_data is True -> "Collects sensitive info (Location, Biometrics, Health, or Financial)."
    - If bad_retention is True -> "Data retention period is undefined or indefinite."
    - If forced_arbitration is True -> "Forces arbitration and waives class action rights."
    - If no_contact_info is True -> "No clear way to contact or delete account."
    """,
    tools=[calculate_risk_score]
)

class AnalyzeRequest(BaseModel):
    url: str
    text: str

@app.post("/analyze")
async def analyze_url(request: AnalyzeRequest):
    try:
        runner = InMemoryRunner(agent=root_agent, app_name="guardian_app")
        session = await runner.session_service.create_session(
            app_name="guardian_app", user_id="web_user"
        )
        
        prompt = f"Analyze this agreement text from ({request.url}):\n\n{request.text}"
        user_msg = Content(role="user", parts=[Part(text=prompt)])
        
        full_response = ""
        async for event in runner.run_async(
            session_id=session.id, user_id="web_user", new_message=user_msg
        ):
            if hasattr(event, 'content') and event.content and event.content.parts:
                for part in event.content.parts:
                    if part.text:
                        full_response += part.text
                        print(part.text, end="", flush=True)
                        
        return {"response": full_response}

    except Exception as e:
        return {"response": f"Error: {str(e)}"}