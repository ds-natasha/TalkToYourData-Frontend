"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import styles from "@/app/uploads/uploads.module.css";
import { useRouter } from "next/navigation";

const router = useRouter();


interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function RagChatbotPage() {
  const params = useParams();
  const upload_id = params?.id as string;

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const assistantMessage: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMessage]);

    try {
      const res = await fetch(`/api/chat/stream/${upload_id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          upload_id: String(upload_id),
          query: userMessage.content,
          stream: true,
        }),
      });
      console.log("Response received:", res);
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value || new Uint8Array());

        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: "⚠️ Failed to get response." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <div className={styles["page-wrapper"]}>
      <button onClick={() => router.back()} className={styles.addButton}>
            &larr; All Uploads
          </button>
      <div className={styles["rag-card"]}>
        <h1 className={styles["rag-title"]}>💬Talk To Your Data</h1>

        {/* Chat Window */}
        <div className={styles["rag-response"]}>
          {messages.map((m, i) => (
            <div
              key={i}
              className={`${styles["chat-message"]} ${
                m.role === "user"
                  ? styles["chat-user"]
                  : styles["chat-ai"]
              }`}
            >
              <ReactMarkdown>{m.content}</ReactMarkdown>
            </div>
          ))}

          {loading && (
            <div className={`${styles["chat-message"]} ${styles["chat-ai"]}`}>
              AI is typing…
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <div className={styles["chat-input-bar"]}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your data…"
            className={styles["rag-input"]}
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
          />

          <button
            onClick={sendMessage}
            disabled={loading}
            className={styles["rag-btn"]}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
