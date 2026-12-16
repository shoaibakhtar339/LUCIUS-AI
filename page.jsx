"use client";

import { useEffect, useRef, useState } from "react";

const prompts = [
  ["✦", "Think with me", "Help me break down a complex idea into clear steps."],
  ["⌘", "Build something", "Help me plan and build a useful software project."],
  ["◎", "Research a topic", "Explain a topic clearly and tell me what needs verification."],
  ["↗", "Plan my day", "Help me prioritize my tasks and create a realistic plan."]
];

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const [menu, setMenu] = useState(false);
  const end = useRef(null);
  const field = useRef(null);

  useEffect(() => {
    try { setMessages(JSON.parse(localStorage.getItem("lucius-chat") || "[]")); } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem("lucius-chat", JSON.stringify(messages));
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function send(text = input) {
    const value = text.trim();
    if (!value || busy) return;
    const thread = [...messages, { role: "user", content: value }];
    setMessages(thread); setInput(""); setBusy(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: thread.slice(-24) })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Request failed");
      setMessages([...thread, { role: "assistant", content: data.reply }]);
      if (voice && "speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(data.reply);
        utterance.lang = "en-US"; window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      setMessages([...thread, { role: "assistant", content: `I couldn't complete that request: ${e.message}` }]);
    } finally { setBusy(false); field.current?.focus(); }
  }

  function listen() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Speech recognition is not supported in this browser. Try Chrome."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN"; recognition.interimResults = false;
    recognition.onresult = e => setInput(e.results[0][0].transcript);
    recognition.start();
  }

  function fresh() {
    if (busy) return;
    setMessages([]); setInput(""); localStorage.removeItem("lucius-chat");
    window.speechSynthesis?.cancel();
  }

  return <main className="app-shell">
    <aside className={`sidebar ${menu ? "show" : ""}`}>
      <div className="brand"><div className="brand-icon">L</div><div><b>LUCIUS</b><small>PERSONAL AI SYSTEM</small></div><button className="close" onClick={()=>setMenu(false)}>×</button></div>
      <button className="new-chat" onClick={fresh}>＋ <span>New conversation</span></button>
      <div className="nav-label">YOUR SYSTEM</div>
      <div className="nav-item active">◉ <span>AI Assistant</span></div>
      <div className="nav-item">⌁ <span>Memory <em>Coming soon</em></span></div>
      <div className="nav-item">⌘ <span>Computer control <em>Desktop app</em></span></div>
      <div className="nav-item">◇ <span>Connected devices <em>Coming soon</em></span></div>
      <div className="sidebar-bottom"><div className="avatar">L</div><div><b>LUCIUS AI</b><small>Stark mode · Prototype</small></div><i /></div>
    </aside>
    {menu && <button className="overlay" onClick={()=>setMenu(false)} aria-label="Close menu"/>}
    <section className="main">
      <header><button className="hamb" onClick={()=>setMenu(true)}>☰</button><div className="head-brand">LUCIUS <span> / CORE</span></div><div className="status"><i/> SYSTEM READY</div></header>
      <div className={`content ${messages.length ? "thread" : ""}`}>
        {messages.length === 0 ? <div className="welcome">
          <div className="reactor"><div>L</div></div>
          <div className="kicker">PERSONAL INTELLIGENCE SYSTEM</div>
          <h1>At your command.</h1>
          <p>Think clearly. Build boldly. Get things done.<br/>I'm LUCIUS — your AI assistant.</p>
          <div className="prompt-grid">{prompts.map(([icon,title,desc])=><button key={title} onClick={()=>send(desc)}><span>{icon}</span><b>{title}</b><small>{desc}</small><i>↗</i></button>)}</div>
        </div> : <div className="messages">{messages.map((m,i)=><article key={i} className={`message ${m.role}`}><div className="who">{m.role==="user"?"YOU":"L / LUCIUS"}</div><div className="words">{m.content}</div></article>)}{busy&&<article className="message assistant"><div className="who">L / LUCIUS</div><div className="dots">Processing<span>.</span><span>.</span><span>.</span></div></article>}<div ref={end}/></div>}
      </div>
      <div className="composer-wrap"><form className="composer" onSubmit={e=>{e.preventDefault();send();}}>
        <textarea ref={field} rows="1" value={input} disabled={busy} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Give LUCIUS a task or ask anything..."/>
        <button type="button" className={`tool ${voice?"selected":""}`} title="Toggle spoken answers" onClick={()=>setVoice(!voice)}>◖))</button>
        <button type="button" className="tool" title="Voice input" onClick={listen}>🎙</button>
        <button className="send" disabled={!input.trim()||busy}>↑</button>
      </form><div className="hint"><span>ENTER TO SEND · SHIFT + ENTER FOR NEW LINE</span><span>AI can make mistakes. Confirm important actions.</span></div></div>
      <footer><span>© {new Date().getFullYear()} LUCIUS AI</span><span>WEB · ANDROID PWA · WINDOWS COMPANION</span></footer>
    </section>
  </main>;
}
