"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import styles from "@/app/uploads/uploads.module.css";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export default function CategoryChatPage() {
    const router = useRouter();
    const params = useParams();
    const category = decodeURIComponent(params.category as string);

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

        const userQuery = input;
        setInput("");
        setLoading(true);

        // Add user message + empty assistant placeholder
        setMessages((prev) => [
            ...prev,
            { role: "user", content: userQuery },
            { role: "assistant", content: "" },
        ]);

        try {
            // Use the proxy path /api/chat/stream/... 
            // The backend expects /chat/stream/{upload_id}. We pass 'category_chat' as a placeholder ID.
            const url = new URL(
                `/api/chat/stream/category_chat`,
                window.location.origin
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
                    // We include the category in the request body
                    body: JSON.stringify({
                        query: userQuery,
                        category: category
                    }),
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
                    ← Back to Files
                </button>

                <h1 className={styles["rag-title"]}>
                    Chat with {category}
                </h1>

                {/* Chat Window */}
                <div className={styles["rag-response"]}>
                    {messages.map((m, i) => (
                        <div
                            key={i}
                            className={`${styles["chat-message"]} ${m.role === "user"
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
                        placeholder={`Ask a question about ${category} documents...`}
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
