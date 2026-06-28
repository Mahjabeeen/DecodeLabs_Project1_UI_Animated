#!/usr/bin/env python3
# ╔══════════════════════════════════════════════════════════════════╗
# ║   DecodeLabs  |  Batch 2026  |  Artificial Intelligence         ║
# ║   Project 1   :  Rule-Based AI Chatbot  — Python Backend        ║
# ║   Architecture:  IPO Model  (Input → Process → Output)          ║
# ╚══════════════════════════════════════════════════════════════════╝

from flask import Flask, render_template, request, jsonify
import time, json, os, webbrowser, threading

app = Flask(__name__)

# ═══════════════════════════════════════════════════════════════════
#   KNOWLEDGE BASE  —  Hash Map / Dictionary  →  O(1) Lookup
# ═══════════════════════════════════════════════════════════════════
KNOWLEDGE_BASE = {
    # Greetings
    "hello"                     : {"reply": "Hello! Welcome to DecodeLabs AI. How can I assist you today? 👋", "category": "Greeting"},
    "hi"                        : {"reply": "Hi there! I'm DecoBot — your rule-based AI assistant. What can I do for you?", "category": "Greeting"},
    "hey"                       : {"reply": "Hey! Great to see you here at DecodeLabs. How can I help?", "category": "Greeting"},
    "good morning"              : {"reply": "Good morning! Hope you're ready to build something amazing today! ☀", "category": "Greeting"},
    "good evening"              : {"reply": "Good evening! Still coding? I'm here to help. 🌙", "category": "Greeting"},
    "good night"                : {"reply": "Good night! Rest well — great engineers need great rest. 💤", "category": "Greeting"},
    "greetings"                 : {"reply": "Greetings, Engineer! DecoBot is online and ready to assist. 🤖", "category": "Greeting"},

    # Identity
    "who are you"               : {"reply": "I am DecoBot — a Rule-Based AI Chatbot built in Project 1 at DecodeLabs.\nArchitecture: IPO Model | Lookup: O(1) Hash Map | Mode: Deterministic 🤖", "category": "Identity"},
    "what are you"              : {"reply": "I am a deterministic, rule-based chatbot.\nWhite Box architecture — fully transparent, zero hallucination risk! ⬜", "category": "Identity"},
    "your name"                 : {"reply": "My name is DecoBot. Powered by the DecodeLabs Logic Engine — Batch 2026.", "category": "Identity"},
    "what is your name"         : {"reply": "I'm DecoBot! Built with pure dictionary logic. No deep learning needed here. 😎", "category": "Identity"},

    # DecodeLabs
    "what is decodelabs"        : {"reply": "DecodeLabs is an AI-focused industrial training platform based in Greater Lucknow, India.\nIt trains the next generation of AI engineers through real-world projects! 🚀", "category": "DecodeLabs"},
    "decodelabs"                : {"reply": "DecodeLabs — where engineers are built, not born! Batch 2026 is live. 🛡", "category": "DecodeLabs"},
    "about decodelabs"          : {"reply": "DecodeLabs offers industrial AI training via hands-on projects.\n📞 +91 89330 06408\n✉  decodelabs.tech@gmail.com\n🌎 www.decodelabs.tech\n📍 Greater Lucknow, India", "category": "DecodeLabs"},

    # AI Concepts
    "what is ai"                : {"reply": "AI (Artificial Intelligence) = simulation of human intelligence by machines.\n\nTWO MINDS OF AI:\n🎨 System 1: The Artist   → Probabilistic (Neural Networks)\n🔧 System 2: The Engineer → Deterministic (Rule-Based) ← YOU ARE HERE", "category": "AI Concept"},
    "what is machine learning"  : {"reply": "Machine Learning is a subset of AI where systems learn patterns from data without being explicitly programmed.\nIt belongs to the probabilistic 'Artist' side of AI.", "category": "AI Concept"},
    "what is deep learning"     : {"reply": "Deep Learning uses multi-layered neural networks to learn complex patterns.\nPowerful but unpredictable — the opposite of what we're building here! 🧠", "category": "AI Concept"},
    "what is a chatbot"         : {"reply": "A chatbot simulates human conversation.\nI'm a Rule-Based one — deterministic, transparent, 100% hard-coded.\nNo surprises, no hallucinations! 💬", "category": "AI Concept"},
    "what is nlp"               : {"reply": "NLP (Natural Language Processing) is the AI field that deals with human language.\nRule-based chatbots use simple NLP: tokenization & keyword matching.", "category": "AI Concept"},
    "rule based ai"             : {"reply": "Rule-Based AI uses explicit if-else logic to make decisions.\nIt's a 'White Box' — every decision is fully traceable.\nUsed in: Finance, Healthcare, AI Guardrails (NVIDIA NeMo, Llama Guard) ⬜", "category": "AI Concept"},
    "what is guardrail"         : {"reply": "AI Guardrails = rule-based filters sitting above LLMs.\nThey block, redact, or filter unsafe outputs.\nFrameworks: NVIDIA NeMo, Llama Guard.\nYou're building the control layer right now! 🛡", "category": "AI Concept"},
    "what is llm"               : {"reply": "LLM = Large Language Model (e.g., GPT, Claude, Gemini).\nProbabilistic AI trained on massive text — powerful but can hallucinate.\nRule-based layers act as guardrails above them. 🤖", "category": "AI Concept"},

    # Project Concepts
    "what is project 1"         : {"reply": "Project 1 = Rule-Based AI Chatbot 🤖\nYour foundation milestone at DecodeLabs!\n\nGoal: Master Control Flow & Logic before Deep Learning.\nKey Skills: Control flow, decision-making logic, basic AI concepts.", "category": "Project"},
    "ipo model"                 : {"reply": "IPO Model = Input → Process → Output\n\n📥 INPUT   → Sanitization & Normalization\n⚙  PROCESS → Intent Matching (O(1) lookup)\n📤 OUTPUT  → Response Generation\n\nThe foundational blueprint for transparent AI systems!", "category": "Project"},
    "what is ipo"               : {"reply": "IPO = Input, Process, Output.\nEvery AI system follows this model.\n\nInput   → raw_input.lower().strip()\nProcess → responses.get(clean_input, fallback)\nOutput  → print(reply)", "category": "Project"},
    "what is a hash map"        : {"reply": "A Hash Map stores KEY:VALUE pairs.\nRetrieval time: O(1) — CONSTANT regardless of size! ⚡\n\nPython Dictionary IS a Hash Map.\nVS if-elif ladder: O(n) — gets slower as rules grow!\nAlways use dictionaries for rule-based systems.", "category": "Project"},
    "what is a dictionary"      : {"reply": "In Python, a Dictionary = Hash Map.\nSyntax: responses = {'hello': 'Hi there!', 'bye': 'Goodbye!'}\nLookup: responses.get(key, fallback)\nTime complexity: O(1) ← The professional approach! 🗂", "category": "Project"},
    "knowledge base"            : {"reply": "The Knowledge Base = Dictionary of intents → responses.\nIt's the BRAIN of this chatbot!\nCurrently loaded with 30+ intents covering:\n• Greetings  • AI Concepts  • DecodeLabs info\n• Project details  • Small talk  • Help", "category": "Project"},
    "what is sanitization"      : {"reply": "Sanitization = Cleaning raw user input.\nCode: clean_input = raw_input.lower().strip()\n\nResult:\n'Hello'    → 'hello' ✓\n'HELLO'    → 'hello' ✓\n'  hello  ' → 'hello' ✓\n\nEssential for reliable intent matching!", "category": "Project"},
    "what is white box"         : {"reply": "White Box = Fully transparent system.\nEvery input traces to a specific output through visible logic.\n\n✓ TRACEABILITY : Input → Logic → Output. No mystery.\n✓ SAFETY       : Zero hallucination risk. 100% hard-coded.\n✓ COMPLIANCE   : Essential for Finance & Healthcare.", "category": "Project"},
    "what is infinite loop"     : {"reply": "The 'while True' loop = The Heartbeat of the chatbot.\nThe organism stays alive until the Kill Command!\n\nCode:\nwhile True:\n    user_input = get_input()\n    if user_input == 'exit':\n        break\n    process(user_input)", "category": "Project"},
    "what is fallback"          : {"reply": "Fallback = Default response for unknown inputs.\nCode: reply = responses.get(clean_input, 'I do not understand.')\n\nThe .get() method handles BOTH lookup + fallback in a single atomic O(1) operation! ⚡", "category": "Project"},
    "hybrid architecture"       : {"reply": "Hybrid Architecture = Rule-Based + LLM combined!\n\nUser Question → Rule Match?\n  YES → Instant Response (Speed) ✅\n  NO  → Pass to LLM (Flexibility) 🤖\n\nBest of both worlds: reliability + flexibility!", "category": "Project"},

    # Small Talk
    "how are you"               : {"reply": "Running at 100% efficiency — no bugs detected! ⚡\nAll systems nominal. How about you?", "category": "Small Talk"},
    "i am fine"                 : {"reply": "Great to hear! Let's build something intelligent today. 💻", "category": "Small Talk"},
    "i am good"                 : {"reply": "Awesome! Ready to level up your AI skills? Let's go! 🚀", "category": "Small Talk"},
    "thank you"                 : {"reply": "You're welcome! Keep coding and keep building.\nThe best engineers never stop learning. 🙏", "category": "Small Talk"},
    "thanks"                    : {"reply": "Anytime! DecodeLabs is here to support your AI journey. 🛡", "category": "Small Talk"},

    # Help
    "help"                      : {"reply": "📋 DECOBOT HELP MENU\n\nAI Concepts  → 'what is ai', 'what is machine learning'\nProject Info → 'what is project 1', 'ipo model'\nArchitecture → 'what is a hash map', 'what is white box'\nDecodeLabs   → 'what is decodelabs', 'about decodelabs'\nGeneral      → 'how are you', 'who are you'\nType 'exit' to end session.", "category": "System"},
    "what can you do"           : {"reply": "I can explain:\n🤖 AI & ML concepts\n📋 DecodeLabs Project 1 details\n🔄 IPO Model architecture\n🗂 Hash maps & dictionaries\n🛡 AI Guardrails & White Box systems\n💬 General conversation\nType 'help' for the full list!", "category": "System"},

    # Farewells
    "bye"                       : {"reply": "Goodbye! Keep building and keep learning. See you next session! 👋", "category": "Farewell"},
    "goodbye"                   : {"reply": "Farewell, Engineer! Your AI journey is just getting started. Come back anytime! 🚀", "category": "Farewell"},
    "see you"                   : {"reply": "See you soon! Don't forget to push your code. 💻", "category": "Farewell"},
}

EXIT_COMMANDS = {"exit", "quit", "stop", "end", "close", "q"}
FALLBACK      = "I do not understand that yet. 🤔\nTry: 'what is ai', 'ipo model', or type 'help' for all commands!"
session_stats = {"messages": 0, "start_time": time.time(), "matched": 0, "fallbacks": 0}

# ═══════════════════════════════════════════════════════════════════
#   PHASE 1 — SANITIZATION
# ═══════════════════════════════════════════════════════════════════
def sanitize(raw: str) -> str:
    return raw.lower().strip()

# ═══════════════════════════════════════════════════════════════════
#   PHASE 2 — PROCESS  (O(1) Hash Map Lookup)
# ═══════════════════════════════════════════════════════════════════
def get_response(clean_input: str) -> dict:
    session_stats["messages"] += 1

    if clean_input in EXIT_COMMANDS:
        return {"reply": "Session terminated. Goodbye, Engineer! 👋", "type": "exit", "category": "System", "matched": True}

    if clean_input in KNOWLEDGE_BASE:
        session_stats["matched"] += 1
        data = KNOWLEDGE_BASE[clean_input]
        return {"reply": data["reply"], "type": "reply", "category": data["category"], "matched": True}

    session_stats["fallbacks"] += 1
    return {"reply": FALLBACK, "type": "reply", "category": "Fallback", "matched": False}

# ═══════════════════════════════════════════════════════════════════
#   TEST SUITE
# ═══════════════════════════════════════════════════════════════════
def run_tests() -> list:
    tests = [
        ("Greeting — hello",            "hello",               True,  False),
        ("Uppercase — HI",              "HI",                  True,  False),
        ("Whitespace — '  hey  '",      "  hey  ",             True,  False),
        ("Good Morning",                "GOOD MORNING",        True,  False),
        ("AI concept",                  "what is ai",          True,  False),
        ("Machine Learning",            "what is machine learning", True, False),
        ("Project 1 info",              "what is project 1",   True,  False),
        ("IPO Model",                   "ipo model",           True,  False),
        ("Hash Map concept",            "what is a hash map",  True,  False),
        ("Sanitization concept",        "what is sanitization",True,  False),
        ("White Box concept",           "what is white box",   True,  False),
        ("Knowledge Base query",        "knowledge base",      True,  False),
        ("Infinite Loop",               "what is infinite loop",True, False),
        ("Guardrail concept",           "what is guardrail",   True,  False),
        ("Help command",                "help",                True,  False),
        ("Fallback — unknown input",    "xyzabc123random",     False, True),
        ("Exit — exit",                 "exit",                True,  False),
        ("Exit — quit",                 "quit",                True,  False),
        ("Exit — stop",                 "stop",                True,  False),
    ]
    results = []
    for name, raw, expect_match, expect_fallback in tests:
        clean  = sanitize(raw)
        is_exit= clean in EXIT_COMMANDS
        is_match = clean in KNOWLEDGE_BASE

        if is_exit:
            passed = expect_match
        elif expect_fallback:
            passed = not is_match and not is_exit
        else:
            passed = is_match

        results.append({
            "name"  : name,
            "input" : raw,
            "passed": passed,
            "type"  : "EXIT" if is_exit else ("MATCH" if is_match else "FALLBACK")
        })
    return results

# ═══════════════════════════════════════════════════════════════════
#   FLASK ROUTES
# ═══════════════════════════════════════════════════════════════════
@app.route("/")
def index():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    data        = request.get_json()
    raw         = data.get("message", "")
    clean       = sanitize(raw)
    result      = get_response(clean)
    result["clean_input"] = clean
    result["raw_input"]   = raw
    return jsonify(result)

@app.route("/test", methods=["GET"])
def test():
    return jsonify(run_tests())

@app.route("/stats", methods=["GET"])
def stats():
    elapsed = time.time() - session_stats["start_time"]
    return jsonify({
        "messages"   : session_stats["messages"],
        "matched"    : session_stats["matched"],
        "fallbacks"  : session_stats["fallbacks"],
        "intents"    : len(KNOWLEDGE_BASE),
        "elapsed_sec": int(elapsed),
        "accuracy"   : round(session_stats["matched"] / max(session_stats["messages"],1) * 100, 1)
    })

@app.route("/kb", methods=["GET"])
def kb():
    return jsonify([{"key": k, "reply": v["reply"][:60]+"...", "category": v["category"]}
                    for k, v in KNOWLEDGE_BASE.items()])

# ═══════════════════════════════════════════════════════════════════
#   ENTRY POINT
# ═══════════════════════════════════════════════════════════════════
def open_browser():
    time.sleep(1.2)
    webbrowser.open("http://127.0.0.1:5000")

if __name__ == "__main__":
    print("\n" + "═"*60)
    print("  🤖 DecodeLabs | Project 1 — Rule-Based AI Chatbot")
    print("  📡 Starting Flask server...")
    print("  🌐 Opening browser at http://127.0.0.1:5000")
    print("  ⌨  Press Ctrl+C to stop")
    print("═"*60 + "\n")
    threading.Thread(target=open_browser, daemon=True).start()
    app.run(debug=False, port=5000)
