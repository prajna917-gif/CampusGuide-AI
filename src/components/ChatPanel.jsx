import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  clearChatHistory,
  createConversation,
  deleteConversation,
  getChatHistory,
  getConversations,
  sendChatMessage,
  updateConversationTitle,
} from "../services/chatService";

let msgSeq = 0;
const nextId = () => `m-${Date.now()}-${msgSeq++}`;

export default function ChatPanel({ compact = false, showEmptyHint = false, conversationId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [currentConvId, setCurrentConvId] = useState(() => conversationId || null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [creating, setCreating] = useState(false);
  const listRef = useRef(null);

  const isDemo = Boolean(user?.id?.startsWith("demo-"));

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (isDemo) { setLoaded(true); return; }
      try {
        const data = await getConversations();
        if (cancelled) return;
        setConversations(data);
        // Set current conversation from URL param or first available
        setCurrentConvId((prev) => prev || (data.length > 0 ? data[0].id : null));
      } catch (err) {
        console.warn("Conversations unavailable:", err.message);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [isDemo]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!currentConvId) {
        if (!cancelled) setMessages([]);
        if (!cancelled) setLoaded(true);
        return;
      }
      try {
        const data = await getChatHistory(currentConvId);
        if (!cancelled) setMessages(data.map((m) => ({ id: m.id, role: m.role, content: m.content })));
      } catch (err) {
        console.warn("Chat history unavailable:", err.message);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [currentConvId, isDemo]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  async function handleNewChat() {
    if (sending || isDemo) return;
    setCreating(true);
    try {
      const conv = await createConversation("New chat");
      setCreating(false);
      setConversations((prev) => [conv, ...prev]);
      // Navigate to a new chat page with the new conversation
      navigate("/chat?" + conv.id);
      setCurrentConvId(conv.id);
      setMessages([]);
      setError("");
    } catch {
      setCreating(false);
      setError("Could not start a new chat.");
    }
  }

  async function handleSelectConv(id) {
    if (id === currentConvId) return;
    setCurrentConvId(id);
    setInput("");
    setError("");
  }

  async function handleDeleteConv(id) {
    if (!window.confirm("Delete this conversation?")) return;
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (currentConvId === id) {
        const remaining = conversations.filter((c) => c.id !== id);
        setCurrentConvId(remaining.length > 0 ? remaining[0].id : null);
        setMessages([]);
      }
    } catch {
      setError("Could not delete conversation.");
    }
  }

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending || isDemo) return;

    let convId = currentConvId;
    let isFirstMessage = false;
    if (!convId) {
      try {
        const conv = await createConversation(text.slice(0, 60) + (text.length > 60 ? "…" : ""));
        convId = conv.id;
        isFirstMessage = true;
        setConversations((prev) => [conv, ...prev]);
        setCurrentConvId(convId);
      } catch {
        setError("Could not start a new chat.");
        return;
      }
    }

    setInput("");
    setError("");
    setSending(true);
    const tempId = nextId();
    setMessages((prev) => [...prev, { id: tempId, role: "user", content: text }]);

    try {
      const data = await sendChatMessage(text, convId);
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", content: data.reply }]);
      if (isFirstMessage) {
        updateConversationTitle(convId, text.slice(0, 60) + (text.length > 60 ? "…" : "")).catch(() => {});
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError(err.message || "Could not reach the assistant. Please try again.");
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    if (sending) return;
    if (!currentConvId) return;
    if (!window.confirm("Clear this conversation?")) return;
    try {
      await clearChatHistory(currentConvId);
      setMessages([]);
      setError("");
    } catch {
      setError("Could not clear the conversation.");
    }
  }

  if (isDemo) {
    return (
      <div className="chat-notice">
        <div className="chat-notice-icon">🔐</div>
        <h3>Sign in to use the AI assistant</h3>
        <p>You are using a demo account. Sign in with a real account to use the AI Guide.</p>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="chat-notice">
        <div className="chat-loading"><div className="spinner"></div></div>
      </div>
    );
  }

  const currentConv = conversations.find((c) => c.id === currentConvId);
  const filteredConversations = conversations.filter((c) =>
    c.title?.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className={`chat-panel ${compact ? "chat-panel-compact" : "chat-panel-page"} ${showEmptyHint ? "chat-has-hint" : ""}`}>
      {!compact && (
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <button
              className="chat-new-btn"
              onClick={handleNewChat}
              disabled={creating || sending}
              aria-label="New chat"
            >
              + New chat
            </button>
            <input
              className="chat-conv-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats"
              aria-label="Search previous chats"
            />
          </div>
          <div className="chat-conv-list">
            {filteredConversations.length === 0 ? (
              <div className="chat-conv-empty">
                <p>{conversations.length === 0 ? "No conversations yet" : "No matching chats"}</p>
                <p className="chat-conv-empty-hint">
                  {conversations.length === 0 ? "Start a new chat to begin." : "Try a different search."}
                </p>
              </div>
            ) : (
              filteredConversations.map((c) => (
                <button
                  key={c.id}
                  className={`chat-conv-item ${currentConvId === c.id ? "active" : ""}`}
                  onClick={() => handleSelectConv(c.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    handleDeleteConv(c.id);
                  }}
                  title="Right-click to delete"
                >
                  <span className="chat-conv-title">{c.title || "New chat"}</span>
                  <span className="chat-conv-date">{new Date(c.updated_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      <div className="chat-main">
        {currentConvId ? (
          <div className="chat-messages" ref={listRef}>
            {messages.length === 0 ? (
              showEmptyHint ? (
                <div className="cg-chat-empty-dashed">
                  <div className="cg-chat-empty-ill">
                    <svg viewBox="0 0 120 80" width="140" height="94" fill="none" stroke="#0A66E0" strokeWidth="2">
                      <rect x="10" y="18" width="70" height="44" rx="10" fill="#EEF4FF"/>
                      <circle cx="95" cy="22" r="14" fill="#E0ECFF"/>
                      <path d="M86 48h26l6 10-6-2H86l-6 2z" fill="#EEF4FF"/>
                    </svg>
                  </div>
                  <p className="cg-chat-empty-text">Ask me where any class, lab or staff room is!</p>
                </div>
              ) : (
                <div className="chat-empty">
                  <div className="chat-empty-icon">💬</div>
                  <h3>{currentConv?.title || "CampusGuide Assistant"}</h3>
                  <p>Ask me about classrooms, timetables, or getting around campus.</p>
                </div>
              )
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`chat-msg ${m.role === "user" ? "chat-msg-user" : "chat-msg-assistant"}`}>
                  <div className="chat-bubble">{m.content}</div>
                </div>
              ))
            )}
            {sending && (
              <div className="chat-msg chat-msg-assistant"><div className="chat-bubble chat-typing"><span></span><span></span><span></span></div></div>
            )}
          </div>
        ) : (
          <div className="chat-empty-state">
            <div className="chat-empty-icon">💬</div>
            <h3>CampusGuide Assistant</h3>
            <p>Select a conversation or start a new one to begin.</p>
          </div>
        )}
        {error && <div className="chat-error">{error}</div>}
        <form className="chat-input-row" onSubmit={handleSend}>
          <input
            className="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentConvId ? "Ask me where any class, lab or staff room is!" : "Start a new chat…"}
            disabled={sending}
            autoComplete="off"
            maxLength={4000}
          />
          <button
            className="chat-send-btn"
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
          {currentConvId && messages.length > 0 && (
            <button className="chat-clear-btn" type="button" onClick={handleClear} disabled={sending} title="Clear conversation">✕</button>
          )}
        </form>
      </div>
    </div>
  );
}
