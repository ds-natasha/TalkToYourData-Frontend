"use client";

import React, { useState, useRef, useEffect } from "react";
import { api } from "@/lib/axiosInterceptor";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import "@/app/globals.css";

const API_URL = "/api/chat/";

export default function ChatWidget() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi 😊, how can I help you?" }
    ]);
  const [input, setInput] = useState("");
  const chatBoxRef = useRef(null);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    const query = input.trim();
    if (!query) return;

    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    setInput("");
    setMessages((prev) => [...prev, { sender: "bot", text: "__thinking__" }]);

    try {
      const res = await api(API_URL, "POST", {
        data: {
          query,
          history: messages.map((m) => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text,
          })),
        },
      });

      const response = res.response;
      const answer = typeof response === "string" ? response : response?.answer;
      const sources = response?.sources || [];

      const uniqueLinks = sources
        .filter(
          (item, index, arr) =>
            item.watch_link &&
            index === arr.findIndex((t) => t.watch_link === item.watch_link)
        )
        .map((item) => {
          let finalLink = item.watch_link;

          if (item.content_type === 3 || item.content_type === 2) {
            finalLink = `/api/chat/media/stream?key=${item.watch_link}`;
          }

          return {
            ...item,
            final_link: finalLink,
          };
        });

      setMessages((prev) => [
        ...prev.slice(0, -1),
        { sender: "bot", text: answer, sources: uniqueLinks },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { sender: "bot", text: "⚠️ Something went wrong. Try again." },
      ]);
    }
  };

  return (
    <div className="chat-fullpage">
      <div className="chat-header">Talk To Your Data</div>

      <div className="chat-box" ref={chatBoxRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.sender}`}>
            {msg.text === "__thinking__" ? (
            <span className="gpt-thinking">
                <span className="cursor">Thinking...</span>
            </span>
            ) : (
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
            >
                {msg.text}
            </ReactMarkdown>
            )}

            {msg.sources?.length > 0 && (
              <div className="sources">
                <strong>📁 Source:</strong>
                <ul>
                  {msg.sources.map((link, j) => (
                    <li key={j}>
                      <a
                        href={
                          link.content_type === 3
                            ? `/pdf-view?file=${link.final_link}`
                            : link.content_type === 2
                            ? `/audio-view?file=${link.final_link}`
                            : link.final_link
                        }
                        target="_blank"
                      >
                        {link.title || "Open Source"}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="chat-input">
        <input
          type="text"
          placeholder="Ask me anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
