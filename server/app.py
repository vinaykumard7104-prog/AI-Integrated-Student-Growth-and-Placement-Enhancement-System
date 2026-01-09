from flask import Flask, request, jsonify
from flask_cors import CORS
import ollama

app = Flask(__name__)
CORS(app)

SYSTEM_PROMPT =SYSTEM_PROMPT = """
You are an AI career guidance assistant for college students.

Rules:
- Always respond in clear STEP-BY-STEP format
- Use headings like: Step 1, Step 2, Step 3
- Use bullet points under each step
- Keep sentences short and simple
- Do NOT write long paragraphs
- Make the answer easy to read for beginners

Example format:

Step 1: Learn Basics
- Point 1
- Point 2

Step 2: Practice
- Point 1
- Point 2
"""


@app.route("/", methods=["GET"])
def home():
    return "Ollama Career Chat Backend Running ✅"

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"reply": "Please enter a message."})

    try:
        response = ollama.chat(
            model="llama3",  # 🔁 change to "mistral" if needed
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": message}
            ],
            options={
                "temperature": 0.7,
                "num_predict": 300  # 🔥 prevents crashes
            }
        )

        reply = response["message"]["content"]
        return jsonify({"reply": reply})

    except Exception as e:
        print("🔥 OLLAMA ERROR:", e)
        return jsonify({
            "reply": "⚠️ AI is busy right now. Please try again in a moment."
        })

if __name__ == "__main__":
    app.run(port=5002, debug=True)
