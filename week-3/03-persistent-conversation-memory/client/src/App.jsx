import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";

const TITLE_LENGTH = 40;

// One chat record: { id, title, messages: [{ role, content, failed? }], loaded }
// loaded=false means the transcript has not been fetched from the server yet.
function makeChat(id, title = "New chat", loaded = true) {
  return { id, title, messages: [], loaded };
}

export default function App() {
  const [chats, setChats] = useState({});
  const [order, setOrder] = useState([]); // most recently active first
  const [activeId, setActiveId] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [pendingId, setPendingId] = useState(null); // chat waiting for a model reply
  const [loadingId, setLoadingId] = useState(null); // chat whose history is loading
  const [error, setError] = useState(null); // { chatId, message }
  const [listError, setListError] = useState("");

  const activeChat = activeId ? chats[activeId] : null;
  const busy = pendingId !== null || loadingId !== null;

  // On page load, reopen saved conversations: GET /api/conversations.
  useEffect(() => {
    api("/conversations")
      .then((list) => {
        setChats((c) => {
          const next = { ...c };
          for (const conv of list) if (!next[conv.id]) next[conv.id] = makeChat(conv.id, conv.title, false);
          return next;
        });
        setOrder((o) => [...o, ...list.map((conv) => conv.id).filter((id) => !o.includes(id))]);
      })
      .catch((err) => setListError("Could not load saved chats: " + err.message));
  }, []);

  function updateChat(id, change) {
    setChats((c) => (c[id] ? { ...c, [id]: change(c[id]) } : c));
  }

  // New Chat: UUID created once here. The server stores it on the first successful turn.
  function newChat() {
    if (busy) return;
    const id = crypto.randomUUID();
    setChats((c) => ({ ...c, [id]: makeChat(id) }));
    setOrder((o) => [id, ...o]);
    setActiveId(id);
    setPrompt("");
    setError(null);
  }

  // Selecting a saved chat fetches its messages once: GET /api/conversations/:id/messages.
  async function selectChat(id) {
    if (busy) return;
    setActiveId(id);
    setPrompt("");
    if (chats[id].loaded) return;
    setLoadingId(id);
    setError(null);
    try {
      const data = await api("/conversations/" + encodeURIComponent(id) + "/messages");
      updateChat(id, (chat) => ({ ...chat, messages: data.messages, loaded: true }));
    } catch (err) {
      setError({ chatId: id, message: "Could not load messages: " + err.message });
    } finally {
      setLoadingId(null);
    }
  }

  async function send(e) {
    e.preventDefault();
    const text = prompt.trim();
    if (!text || busy || !activeId || !chats[activeId].loaded) return;

    const originId = activeId; // captured before await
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
      setOrder((o) => [originId, ...o.filter((x) => x !== originId)]); // latest activity first
    } catch (err) {
      updateChat(originId, (chat) => ({
        ...chat,
        messages: chat.messages.map((m, i) => (i === userIndex ? { ...m, failed: true } : m)),
      }));
      setError({ chatId: originId, message: err.message });
    } finally {
      setPendingId(null);
    }
  }

  // Deletes the conversation and its messages from MongoDB, then locally.
  async function deleteChat(id) {
    if (busy || !confirm("Delete this chat and its saved messages?")) return;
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
        <small>SAVED CONVERSATIONS</small>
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
        <footer>Chats are saved in MongoDB and reopen after refresh.</footer>
      </aside>
      <main>
        <h1>AI coding tutor</h1>
        {listError && <p role="alert" className="error">{listError}</p>}
        {!activeChat ? (
          <section className="panel">
            <p>Select a saved chat or create one with <strong>+ New Chat</strong>.</p>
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
              {loadingId === activeChat.id && <p role="status">Loading messages…</p>}
              {activeChat.messages.length ? (
                activeChat.messages.map((m, i) => (
                  <div key={i} className={`bubble ${m.role}${m.failed ? " failed" : ""}`}>
                    <strong>{m.role === "user" ? "You" : "Tutor"}</strong>
                    <p>{m.content}</p>
                    {m.failed && <small className="meta">Not delivered — this turn was not saved.</small>}
                  </div>
                ))
              ) : (
                activeChat.loaded && <p>Ask a coding question to get started.</p>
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
              <button disabled={busy || !prompt.trim() || !activeChat.loaded}>
                {pendingId ? "Sending..." : "Send"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
