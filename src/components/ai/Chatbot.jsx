import React, { useState } from "react";
import "./Chatbot.css";

// ✅ Backend URL from environment variable
const API_URL = process.env.REACT_APP_API_URL;
console.log("API URL:", API_URL);

function TypeWriter({ text, speed = 20 }) {
  const [displayed, setDisplayed] = React.useState("");

  React.useEffect(() => {
    let i = 0;
    setDisplayed("");
    const interval = setInterval(() => {
      setDisplayed(prev => prev + text.charAt(i));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <span>{displayed}</span>;
}


export default function Chatbot() {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi 👋 I am your AI career assistant. Ask me anything!"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages(prev => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      if (!API_URL) {
        throw new Error("Backend API URL not configured");
      }

      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: trimmed })
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();

      if (data?.reply) {
        setMessages(prev => [
          ...prev,
          { role: "bot", text: data.reply }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: "bot",
            text: "⚠️ I couldn't generate a response. Please try again."
          }
        ]);
      }
    } catch (error) {
      console.error("Chatbot error:", error);
      setMessages(prev => [
        ...prev,
        {
          role: "bot",
          text:
            "❌ Unable to reach AI server.\n\n" +
            "✔ Backend running?\n" +
            "✔ Correct API URL?\n" +
            "✔ CORS enabled?"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">AI Career Chatbot</div>

      <div className="chatbot-messages">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`chat-message ${m.role === "user" ? "user" : "bot"}`}
          >
            {m.role === "bot" ? (
  <TypeWriter text={m.text} />
) : (
  m.text
)}

          </div>
        ))}

        {loading && (
          <div className="chat-message bot thinking">
            Thinking<span className="dots"></span>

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
