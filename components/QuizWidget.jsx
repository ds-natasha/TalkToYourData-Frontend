"use client";

import React, { useState, useRef, useEffect } from "react";
import { api } from "@/lib/axiosInterceptor";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import "@/app/globals.css";

function formatQuizMessage(raw) {
  if (!raw) return raw;

  let text = raw.trim();

  // Normalize newlines
  text = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n");

  // Highlight correct / incorrect
  text = text.replace(/^Correct!?/i, "🟢 **Correct!**");
  text = text.replace(/^Incorrect!?/i, "🔴 **Incorrect!**");

  // Format Question line
  text = text.replace(/(Question\s*\d+\s*:)/gi, "\n\n### **$1**");

  // Format Options header
  text = text.replace(/Options\s*:/i, "\n**Options:**");

  // Convert A. B. C. D. into bullet list
  text = text.replace(/([A-D]\.)\s*/g, match => `\n- **${match.trim()}** `);

  // Fix spacing between feedback → next question
  text = text.replace(/!\s*###/g, "!\n\n###");

  // ---------- FINAL SUMMARY FORMATTING ----------
  // Detect the summary section
  if (/final summary|percent score|total questions/i.test(text)) {

    // Bold “final summary” header
    text = text.replace(/final summary[:]?/i, "**📘 Final Summary:**\n");

    // Format total statistics
    text = text.replace(/Total questions:\s*(\d+)/i, "• **Total Questions:** $1");
    text = text.replace(/Correct answers:\s*(\d+)/i, "• **Correct Answers:** $1");
    text = text.replace(/Wrong answers:\s*(\d+)/i, "• **Wrong Answers:** $1");
    text = text.replace(/Percent score:\s*([\d.]+%?)/i, "• **Score:** $1");

    // Strengths block
    text = text.replace(/Strengths:\s*/i, "\n\n### 💪 Strengths\n");
    text = text.replace(/Suggestions for improvement:\s*/i, "\n\n### 🔧 Suggestions for Improvement\n");

    // Convert strengths and suggestions into bullets if LLM wrote paragraphs
    text = text.replace(/\n([A-Za-z].+?)(\.|\n)/g, (m, s) => `\n- ${s.trim()}`);

    // Add spacing at end
    text = text.replace(/(Would you like to.+)/i, "\n\n### ❓ Next Step\n$1");
  }

  // Remove ugly double-bold issue from LLM
  text = text.replace(/\*\*\*\*/g, "**");

  return text.trim();
}

export default function QuizChatWidget({ sql_id }) {
  const API_URL = "/api/mcq/quiz";

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi 😊, let's start your quiz! Please tell me the difficulty: **easy**, **medium**, or **hard**."
    }
  ]);

  const [input, setInput] = useState("");
  const chatBoxRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // --------------------------------------------------------------------
  // SEND MESSAGE TO QUIZ BACKEND
  // --------------------------------------------------------------------
  const effectiveSqlId = 17;

  const sendMessage = async () => {
    const user_query = input.trim();
    if (!user_query) return;

    const userMessage = { sender: "user", raw: user_query, text: user_query };

    // Build local updated messages BEFORE updating state
    const updatedMessages = [...messages, userMessage];

    // Update UI with user message + thinking animation
    setMessages([...updatedMessages, { sender: "bot", text: "__thinking__" }]);
    setInput("");

    try {
      // Build history for backend from updatedMessages, NOT old messages state
      const historyForApi = updatedMessages.map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.raw ?? m.text,
      }));

      const payload = {
        history: historyForApi,
        user_query,
        sql_id: effectiveSqlId
      };

      // Call the backend API
      const res = await api(API_URL, "POST", { data: payload });

      // Extract reply text safely
      const reply =
        res?.response?.reply || // if axiosInterceptor wraps it
        res?.reply ||            // raw reply
        "";

      // Replace the "thinking..." message with actual bot reply
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { sender: "bot", raw: reply, text: formatQuizMessage(reply) }
      ]);

    } catch (err) {
      console.error("Quiz API Error:", err);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        {
          sender: "bot",
          text: "⚠️ Something went wrong while processing your quiz. Please try again."
        }
      ]);
    }
  };

  // --------------------------------------------------------------------
  // UI
  // --------------------------------------------------------------------
  return (
    <div className="quiz-chat">
      <div className="quiz-chat-fullpage">
        <div className="quiz-chat-header">Quiz Assistant</div>

        <div className="quiz-chat-box" ref={chatBoxRef}>
          {messages.map((msg, i) => (
            <div key={i} className={`quiz-chat-message ${msg.sender}`}>
              {msg.text === "__thinking__" ? (
                <span className="gpt-thinking">
                  <span className="cursor">Thinking...</span>
                </span>
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={{
                        p: ({node, ...props}) => <p className="quiz-paragraph" {...props} />,
                        strong: ({...props}) => <strong style={{ fontWeight: 700 }} {...props} />,
                        li: ({node, ...props}) => (
                        <div className="quiz-option" {...props} />
                        ),
                    }}
                >
                  {msg.text}
                </ReactMarkdown>
              )}
            </div>
          ))}
        </div>

        <div className="quiz-chat-input">
          <input
            type="text"
            placeholder="Type your answer..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      </div>
    </div>
  );
}
