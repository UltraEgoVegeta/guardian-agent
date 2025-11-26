🛡️ Guardian: The AI Consumer Protection Agent
"The internet is full of traps. Guardian is your shield."

🚨 The Problem: The "I Agree" Lie

99% of users click "I Agree" without reading. Tech companies know this and exploit it with Dark Patterns:

    Roach Motels: easy to sign up, impossible to cancel.
    Privacy Zuckering: tricking you into sharing more data than you intended.
    Hidden Costs: fees buried in page 50 of a legal doc.

We are signing away our rights because we don't have the time to read.

💡 The Solution: Guardian

    Guardian is an autonomous AI Agent built with the Google Agent Development Kit (ADK). It acts as your digital lawyer, proactively scanning Terms of Service (ToS) agreements to flag risks before you sign.

Unlike simple keyword searchers, Guardian uses Gemini 2.0 Flash to "read" and "reason" about legal language, identifying predatory intent even when it's hidden in fancy legalese.

⚙️ How It Works (Architecture)
Guardian operates as a specialized Agentic Workflow:

    The Scout (Tool Use): It deploys a Python-based scraper to fetch raw legal text from any URL, bypassing UI distractions.
    The Brain (Gemini 2.0 Flash): powered by Google's latest next-gen model for superior reasoning and speed.
    The Verdict (Output): It calculates a Risk Score (1-10) and generates a bulleted summary of the "Worst Clauses" found.

🚀 Key Features:

    Real-Time Analysis: Scans long documents in seconds.
    Dark Pattern Detection: Specifically trained to spot forced arbitration and data selling.
    Agentic Tooling: Can be expanded to "click" and navigate pages autonomously (Roadmap).

🛠️ Installation & Usage Prerequisites:

    Python 3.9+
    Google AI Studio API Key

Setup:

1. Clone the repo:

        git clone https://github.com/UltraEgoVegeta/guardian-agent.git

2. Install dependencies:

        pip install -r requirements.txt

3. Set your API Key in a .env file:

        GOOGLE_API_KEY="your_api_key_here"

Run the Agent

    python guardian.py
Paste a raw text URL (e.g., a License file or ToS) when prompted to see the magic happen!

🔮 Future Roadmap:

    Browser Extension: Inject Guardian directly into Chrome to popup automatically on "Sign Up" pages.
    Playwright Integration: Upgrade the scraper to handle complex, JavaScript-heavy sites (OpenAI, Facebook).
    Auto-Opt-Out: Agent capability to automatically uncheck "Subscribe to Newsletter" boxes.