import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

# Load env
load_dotenv()

GEMINI_KEY = os.getenv("GEMINI_API_KEY")
print("Loaded Gemini key:", GEMINI_KEY)

if not GEMINI_KEY:
    raise RuntimeError("GEMINI_API_KEY missing in .env")

# Configure Gemini
genai.configure(api_key=GEMINI_KEY)

# Flask app
app = Flask(__name__)
CORS(app)

# Model (free + fast)
model = genai.GenerativeModel("models/gemini-pro")

@app.route("/", methods=["GET"])
def home():
    return "Gemini Chat Backend running ✅"

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json() or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"ok": False, "error": "Message required"}), 400

    try:
        prompt = (
            "You are a career guidance assistant for college students.\n"
            "Give clear skill roadmap, projects, and next steps.\n\n"
            f"User: {message}"
        )

        response = model.generate_content(prompt)

        return jsonify({
            "ok": True,
            "reply": response.text
        })

    except Exception as e:
        print("Gemini Error:", e)
        return jsonify({"ok": False, "error": "AI failed"}), 500

if __name__ == "__main__":
    app.run(port=5002, debug=True)
