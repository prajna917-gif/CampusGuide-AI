import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  clearChatHistory,
  deleteConversation,
  getChatHistory,
  getConversations,
  sendChatMessage,
} from "../services/chatService";

let msgSeq = 0;
const nextId = () => `m-${Date.now()}-${msgSeq++}`;

const ROLE_PROMPTS = {
  student: [
    "Where is Classroom 301?",
    "Show my today's timetable",
    "Where is the Library?",
    "What events are upcoming?",
  ],
  faculty: [
    "Where is Classroom 405?",
    "Where is the Seminar Room?",
    "How do I request a room change?",
    "Show upcoming campus events",
  ],
  admin: [
    "How do classroom QR codes work?",
    "Where is CSE Mega Lab?",
    "Show upcoming campus events",
    "Show latest notifications",
  ],
};

export default function ChatPanel({
  compact = false,
  showEmptyHint = false,
  conversationId = null,
  sidebarOpen = false,
  onCloseSidebar,
}) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = profile?.id || user?.id || null;
  const role = profile?.role || "student";
  const firstName = profile?.name ? profile.name.split(" ")[0] : "there";

  const [conversations, setConversations] = useState([]);
  const [currentConvId, setCurrentConvId] = useState(() => conversationId || null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  // Sync URL conversationId or "New chat" trigger
  useEffect(() => {
    if (conversationId) {
      setCurrentConvId(conversationId);
    } else if (location.state?.newChatAt) {
      setCurrentConvId(null);
      setMessages([]);
      setInput("");
      setError("");
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [conversationId, location.state?.newChatAt]);

  // Load previous conversations for this user/role
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getConversations(userId, role);
        if (cancelled) return;
        setConversations(data);
      } catch (err) {
        console.warn("Conversations unavailable:", err.message);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [userId, role]);

  // Load messages for selected conversation (or show blank new chat tab when null)
  useEffect(() => {
    let cancelled = false;
    async function loadMessages() {
      if (!currentConvId) {
        setMessages([]);
        return;
      }
      try {
        const data = await getChatHistory(currentConvId, userId, role);
        if (!cancelled) {
          setMessages(data.map((m) => ({ id: m.id, role: m.role, content: m.content })));
        }
      } catch (err) {
        console.warn("Chat history unavailable:", err.message);
      }
    }
    loadMessages();
    return () => {
      cancelled = true;
    };
  }, [currentConvId, userId, role]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  function handleNewChat() {
    if (sending) return;
    setCurrentConvId(null);
    setMessages([]);
    setInput("");
    setError("");
    onCloseSidebar?.();
    if (!compact) {
      navigate("/chat", { replace: false });
    }
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function handleSelectConv(id) {
    setError("");
    onCloseSidebar?.();
    if (id === currentConvId) return;
    setCurrentConvId(id);
    if (!compact) {
      navigate(`/chat/${id}`);
    }
  }

  async function handleDeleteConv(e, id) {
    e.stopPropagation();
    try {
      await deleteConversation(id, userId, role);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (currentConvId === id) {
        setCurrentConvId(null);
        setMessages([]);
        if (!compact) navigate("/chat");
      }
    } catch {
      setError("Could not delete conversation.");
    }
  }

  async function submitText(rawText) {
    const text = rawText.trim();
    if (!text || sending) return;

    setInput("");
    setError("");
    setSending(true);
    const tempId = nextId();
    setMessages((prev) => [...prev, { id: tempId, role: "user", content: text }]);

    try {
      const data = await sendChatMessage(text, currentConvId, profile || { id: userId, role });
      const activeConvId = data.conversation_id || currentConvId;
      if (activeConvId && activeConvId !== currentConvId) {
        setCurrentConvId(activeConvId);
        if (!compact) {
          navigate(`/chat/${activeConvId}`, { replace: true });
        }
      }
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", content: data.reply }]);
      const refreshed = await getConversations(userId, role);
      setConversations(refreshed);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "assistant",
          isError: true,
          content: `⚠️ ${err.message || "Could not reach the assistant. Please try again."}`,
        },
      ]);
      setError(err.message || "Could not reach the assistant. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function handleSend(e) {
    e.preventDefault();
    submitText(input);
  }

  async function handleClear() {
    if (sending || !currentConvId) return;
    try {
      await clearChatHistory(currentConvId, userId, role);
      setMessages([]);
      setError("");
    } catch {
      setError("Could not clear the conversation.");
    }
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
    (c.title || "New chat").toLowerCase().includes(search.trim().toLowerCase()),
  );
  const starterPrompts = ROLE_PROMPTS[role] || ROLE_PROMPTS.student;

  return (
    <div className={`chat-panel ${compact ? "chat-panel-compact" : "chat-panel-page"} ${showEmptyHint ? "chat-has-hint" : ""}`}>
      {!compact && sidebarOpen && (
        <div className="chat-sidebar-backdrop" onClick={onCloseSidebar} />
      )}

      {!compact && (
        <aside className={`chat-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="chat-sidebar-header">
            <button
              type="button"
              className="chat-new-btn"
              onClick={handleNewChat}
              disabled={sending}
              aria-label="New chat"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>New chat</span>
            </button>
            <input
              className="chat-conv-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats"
              aria-label="Search previous chats"
            />
          </div>

          <div className="chat-sidebar-section-label">Recent</div>
          <div className="chat-conv-list">
            {filteredConversations.length === 0 ? (
              <div className="chat-conv-empty">
                <p>{conversations.length === 0 ? "No previous chats" : "No matching chats"}</p>
                <p className="chat-conv-empty-hint">
                  {conversations.length === 0 ? "Type below to start your first chat." : "Try a different keyword."}
                </p>
              </div>
            ) : (
              filteredConversations.map((c) => (
                <div
                  key={c.id}
                  role="button"
                  tabIndex={0}
                  className={`chat-conv-item ${currentConvId === c.id ? "active" : ""}`}
                  onClick={() => handleSelectConv(c.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectConv(c.id);
                    }
                  }}
                >
                  <svg className="chat-conv-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span className="chat-conv-title">{c.title || "New chat"}</span>
                  <button
                    type="button"
                    className="chat-conv-del"
                    onClick={(e) => handleDeleteConv(e, c.id)}
                    aria-label="Delete chat"
                    title="Delete chat"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      <div className="chat-main">
        <div className="chat-messages" ref={listRef}>
          {messages.length === 0 ? (
            <div className="cg-gemini-welcome">
              <div className="cg-gemini-spark">✦</div>
              <h2>Hello, {firstName}</h2>
              <p className="cg-gemini-sub">
                How can I help you around campus today?
              </p>
              <div className="cg-gemini-prompts">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="cg-gemini-prompt-chip"
                    onClick={() => submitText(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`chat-msg ${m.role === "user" ? "chat-msg-user" : "chat-msg-assistant"}`}>
                <div
                  className="chat-bubble"
                  style={
                    m.isError
                      ? { background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" }
                      : { whiteSpace: "pre-line" }
                  }
                >
                  {m.content}
                </div>
              </div>
            ))
          )}
          {sending && (
            <div className="chat-msg chat-msg-assistant">
              <div className="chat-bubble chat-typing"><span></span><span></span><span></span></div>
            </div>
          )}
        </div>

        {error && <div className="chat-error">{error}</div>}

        <form className="chat-input-row" onSubmit={handleSend}>
          <input
            ref={inputRef}
            className="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentConv ? `Ask in "${currentConv.title}"…` : "Ask CampusGuide AI anything…"}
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
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
          {currentConvId && messages.length > 0 && (
            <button
              className="chat-clear-btn"
              type="button"
              onClick={handleClear}
              disabled={sending}
              title="Clear messages"
            >
              ✕
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
