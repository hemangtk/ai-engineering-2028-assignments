import React, { useState } from "react";
import { api } from "./services/api.js";

const TITLE_LENGTH = 40;

// One chat record: { id, title, messages: [{ role, content, failed? }] }
function makeChat(id) {
  return { id, title: "New chat", messages: [] };
}

export default function App() {
  // Keyed collection of local chat records + the order they were created in.
  const [chats, setChats] = useState({});
  const [order, setOrder] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [pendingId, setPendingId] = useState(null); // ID of the chat waiting for a reply
  const [error, setError] = useState(null); // { chatId, message }

  const activeChat = activeId ? chats[activeId] : null;
  const busy = pendingId !== null;

  // New Chat: the UUID is created ONCE here, not per request.
  function newChat() {
    if (busy) return;
    const id = crypto.randomUUID();
    setChats((c) => ({ ...c, [id]: makeChat(id) }));
    setOrder((o) => [id, ...o]);
    setActiveId(id);
    setPrompt("");
    setError(null);
  }

  // Switching is blocked while a request is pending.
  function selectChat(id) {
    if (busy) return;
    setActiveId(id);
    setPrompt("");
  }

  // Immutable update of a single chat record.
  function updateChat(id, change) {
    setChats((c) => (c[id] ? { ...c, [id]: change(c[id]) } : c));
  }

  async function send(e) {
    e.preventDefault();
    const text = prompt.trim();
    if (!text || busy || !activeId) return;

    // Capture the originating ID BEFORE awaiting, so the reply always goes
    // to the chat that asked, even if activeId were to change.
    const originId = activeId;
    const userIndex = chats[originId].messages.length;

    setPrompt("");
    setError(null);
    setPendingId(originId);
    updateChat(originId, (chat) => ({
      ...chat,
      title: chat.messages.length ? chat.title : text.slice(0, TITLE_LENGTH),
      messages: [...chat.messages, { role: "user", content: text }],
    }));

    try {
      const data = await api("/tutor/chat", "POST", { conversationId: originId, prompt: text });
      updateChat(originId, (chat) => ({
        ...chat,
        messages: [...chat.messages, { role: "assistant", content: data.response }],
      }));
    } catch (err) {
      // No fake assistant reply: mark the question as not delivered and show the error.
      updateChat(originId, (chat) => ({
        ...chat,
        messages: chat.messages.map((m, i) => (i === userIndex ? { ...m, failed: true } : m)),
      }));
      setError({ chatId: originId, message: err.message });
    } finally {
      setPendingId(null);
    }
  }

  // Bonus: delete a chat. This clears the server's Map entry for this ID
  // (DELETE /api/tutor/conversations/:id) and then removes the local record.
  async function deleteChat(id) {
    if (busy || !confirm("Delete this chat? Its server memory is cleared too.")) return;
    try {
      await api("/tutor/conversations/" + encodeURIComponent(id), "DELETE");
      setChats((c) => {
        const { [id]: _removed, ...rest } = c;
        return rest;
      });
      setOrder((o) => o.filter((x) => x !== id));
      if (activeId === id) setActiveId(null);
      setError(null);
    } catch (err) {
      setError({ chatId: id, message: err.message });
    }
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          Code<span>Tutor</span>
        </div>
        <small>MULTI-CONVERSATION CHAT</small>
        <button onClick={newChat} disabled={busy}>
          + New Chat
        </button>
        <nav className="chatlist" aria-label="Chats">
          {order.map((id) => (
            <button
              key={id}
              className={id === activeId ? "active" : ""}
              onClick={() => selectChat(id)}
              disabled={busy && id !== activeId}
              title={chats[id].title}
            >
              {chats[id].title}
            </button>
          ))}
        </nav>
        <footer>Chats live only in this tab. Refresh = gone.</footer>
      </aside>
      <main>
        <h1>AI coding tutor</h1>
        {!activeChat ? (
          <section className="panel">
            <p>Create a chat with <strong>+ New Chat</strong> to start. Each chat has its own ID and server-side memory.</p>
          </section>
        ) : (
          <section className="panel">
            <div className="line">
              <strong>{activeChat.title}</strong>
              <button className="danger" onClick={() => deleteChat(activeChat.id)} disabled={busy}>
                Delete chat
              </button>
            </div>
            <p className="meta">Conversation ID: {activeChat.id}</p>
            <div className="messages">
              {activeChat.messages.length ? (
                activeChat.messages.map((m, i) => (
                  <div key={i} className={`bubble ${m.role}${m.failed ? " failed" : ""}`}>
                    <strong>{m.role === "user" ? "You" : "Tutor"}</strong>
                    <p>{m.content}</p>
                    {m.failed && <small className="meta">Not delivered — the tutor did not receive this turn.</small>}
                  </div>
                ))
              ) : (
                <p>Ask a coding question to get started.</p>
              )}
              {pendingId === activeChat.id && <p role="status">Tutor is thinking…</p>}
            </div>
            {error && error.chatId === activeChat.id && (
              <p role="alert" className="error">{error.message}</p>
            )}
            <form onSubmit={send}>
              <label>
                Your question
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={4000} />
              </label>
              <button disabled={busy || !prompt.trim()}>{busy ? "Sending..." : "Send"}</button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
