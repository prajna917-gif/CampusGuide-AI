import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import ChatPanel from "../components/ChatPanel";

export default function AIChat() {
  const navigate = useNavigate();
  const { convId } = useParams();
  const conversationId = convId || null;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AppLayout hideBottomNav>
      <div className="cg-chat-page">
        <div className="cg-chat-top">
          <div className="cg-chat-top-left">
            <button
              type="button"
              className="cg-icon-btn cg-chat-menu-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle chat history"
              title="Previous chats"
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="15" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <button
              type="button"
              className="cg-icon-btn"
              onClick={() => navigate(-1)}
              aria-label="Back"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <h1>AI Guide</h1>
          </div>
          <button
            type="button"
            className="cg-chat-top-new"
            onClick={() => {
              setSidebarOpen(false);
              navigate("/chat", { state: { newChatAt: Date.now() } });
            }}
          >
            + New chat
          </button>
        </div>
        <ChatPanel
          showEmptyHint
          conversationId={conversationId}
          sidebarOpen={sidebarOpen}
          onCloseSidebar={() => setSidebarOpen(false)}
        />
      </div>
    </AppLayout>
  );
}
