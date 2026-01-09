import React, { useState } from "react";
import "./Chatbot.css";

const API_URL = "http://127.0.0.1:5002/api/chat"; // backend URL

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi 👋 I am your AI career assistant. Ask me anything!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: "user", text: trimmed };

    // show user message immediately
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: trimmed })
      });

      // backend reachable but error
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }

      const data = await res.json();

      if (data && data.ok && data.reply) {
        setMessages(prev => [
          ...prev,
          { role: "bot", text: data.reply }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          { role: "bot", text: "⚠️ AI responded with an error. Try again." }
        ]);
      }
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages(prev => [
        ...prev,
        {
          role: "bot",
          text:
            "❌ Server not reachable.\n\n" +
            "✔ Is Flask running?\n" +
            "✔ Port 5002 open?\n" +
            "✔ CORS enabled?"
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">AI Career Chatbot</div>

      <div className="chatbot-messages">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`chat-message ${m.role === "user" ? "user" : "bot"}`}
          >
            {m.text}
          </div>
        ))}

        {loading && (
          <div className="chat-message bot thinking">
            Thinking…
          </div>
        )}
      </div>

      <div className="chatbot-input">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about careers, skills, placements..."
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading}>
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}
