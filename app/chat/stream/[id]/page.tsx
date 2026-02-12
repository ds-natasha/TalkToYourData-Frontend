"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import styles from "@/app/uploads/uploads.module.css";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function RagChatbotPage() {
  const router = useRouter();
  const params = useParams();
  const upload_id = params.id as string;

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

    const [checkpointId, setCheckpointId] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    // Add user message + empty assistant placeholder
    setMessages((prev) => [
      ...prev,
      { role: "user", content: input },
      { role: "assistant", content: "" },
    ]);

    const query = input;
    setInput("");
    setLoading(true);

    try {
      const url = new URL(
        `http://192.168.8.75:8094/chat/stream/${upload_id}`
      );

      if (checkpointId) {
        url.searchParams.set("checkpoint_id", checkpointId);
      }

      const res = await fetch(url.toString(),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ query }),
        }
      );

      if (!res.body) {
        throw new Error("No response body");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let firstToken = true;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const event of events) {
          if (!event.startsWith("data:")) continue;

          const payload = event.replace("data:", "").trim();
          if (!payload) continue;

          let parsed: any;
          try {
            parsed = JSON.parse(payload);
          } catch {
            continue;
          }

          if (parsed.type === "checkpoint" && parsed.checkpoint_id) {
            setCheckpointId(parsed.checkpoint_id);
            continue;
          }

          if (parsed.type === "content") {
            if (firstToken) {
              setLoading(false);
              firstToken = false;
            }

            // Append streamed token
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1].content += parsed.content;
              return updated;
            });
          }

          if (parsed.type === "end") {
            setLoading(false);
            return;
          }
        }
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: "Failed to get response." },
      ]);
    }
  };

  return (
    <div className={styles["page-wrapper"]}>
      <div className={styles["rag-card"]}>
        <button onClick={() => router.back()} className={styles["backButton"]}>
          ← All Uploads
        </button>

        <h1 className={styles["rag-title"]}>Talk To Your Data</h1>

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
              <div className={styles["chat-message-content"]}>
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            </div>
          ))}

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
