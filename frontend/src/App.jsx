import { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    const savedMessages = localStorage.getItem("astra_messages");
    const savedHistory = localStorage.getItem("astra_history");

    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }

    if (savedHistory) {
      setChatHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "astra_messages",
      JSON.stringify(messages)
    );

    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const newChat = () => {
    if (messages.length > 0) {
      const title =
        messages.find(
          (msg) => msg.role === "user"
        )?.text?.slice(0, 30) || "New Chat";

      const updatedHistory = [
        {
          id: Date.now(),
          title,
          messages,
        },
        ...chatHistory,
      ];

      setChatHistory(updatedHistory);

      localStorage.setItem(
        "astra_history",
        JSON.stringify(updatedHistory)
      );
    }

    setMessages([]);
    localStorage.removeItem("astra_messages");
  };

  const deleteChat = (id) => {
    const updatedHistory = chatHistory.filter(
      (chat) => chat.id !== id
    );

    setChatHistory(updatedHistory);

    localStorage.setItem(
      "astra_history",
      JSON.stringify(updatedHistory)
    );
  };

  const clearHistory = () => {
    setChatHistory([]);
    localStorage.removeItem("astra_history");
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
            "Content-Type":
              "application/json",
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
      <div className="sidebar">
        <h2>SR ASTRA</h2>

        <button
          className="new-chat-btn"
          onClick={newChat}
        >
          + New Chat
        </button>

        <div className="chat-history">
          <div className="chat-history-title">
            RECENT CHATS
          </div>

          {chatHistory.length === 0 ? (
            <div className="chat-item">
              No Chats Yet
            </div>
          ) : (
            chatHistory.map((chat) => (
              <div
                key={chat.id}
                className="chat-row"
              >
                <div
                  className="chat-item"
                  onClick={() =>
                    setMessages(chat.messages)
                  }
                >
                  {chat.title}
                </div>

                <button
                  className="delete-chat-btn"
                  onClick={() =>
                    deleteChat(chat.id)
                  }
                >
                  ✕
                </button>
              </div>
            ))
          )}

          {chatHistory.length > 0 && (
            <button
              className="clear-history-btn"
              onClick={clearHistory}
            >
              🗑 Clear History
            </button>
          )}
        </div>
      </div>

      <div className="main-content">
        <div className="header">
          <div className="status"></div>

          <div className="brand-top">
            SOUMODEEP ROY'S
          </div>

          <div className="brand-sub">
            EXECUTIVE INTELLIGENCE
          </div>

          <h1 className="astra-title">
            SR ASTRA
          </h1>
        </div>

        <div className="chat-container">
          {messages.length === 0 && (
            <div className="welcome">
              <h2>
                How can I help you today?
              </h2>

              <p>
                Your Personal Executive
                Intelligence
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
              <div className="message-text">
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="message ai-message">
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