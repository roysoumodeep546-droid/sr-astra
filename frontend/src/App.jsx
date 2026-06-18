import { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const newChat = () => {
    setMessages([]);
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const currentMessage = message;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: currentMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: currentMessage,
          }),
        }
      );

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.response ||
            "No response received.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            "❌ Error connecting to SR ASTRA.",
        },
      ]);
    }

    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="app">
      {/* Sidebar */}

      <div className="sidebar">
        <h2>SR ASTRA</h2>

        <button
          className="new-chat-btn"
          onClick={newChat}
        >
          + New Chat
        </button>
      </div>

      {/* Main Content */}

      <div className="main-content">
        <div className="header">
          <div className="status"></div>

          <h1>SR ASTRA</h1>

          <p>
            Soumodeep Roy's Executive
            Intelligence
          </p>
        </div>

        <div className="chat-container">
          {messages.length === 0 && (
            <div className="welcome">
              <h2>
                Welcome Back,
                Soumodeep 👋
              </h2>

              <p>
                Your Personal Executive
                Intelligence is Online.
              </p>
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message ${
                msg.role === "user"
                  ? "user-message"
                  : "ai-message"
              }`}
            >
              <div className="avatar">
                {msg.role === "user"
                  ? "🧑"
                  : "🤖"}
              </div>

              <div className="message-text">
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="message ai-message">
              <div className="avatar">
                🤖
              </div>

              <div className="message-text thinking">
                SR ASTRA is thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef}></div>
        </div>

        <div className="input-area">
          <input
            type="text"
            placeholder="Ask SR ASTRA anything..."
            value={message}
            onChange={(e) =>
              setMessage(e.target.value)
            }
            onKeyDown={handleKeyDown}
          />

          <button onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;