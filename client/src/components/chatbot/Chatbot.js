import React, { useState, useRef, useEffect } from 'react';
import api from '../../utils/api';
import './Chatbot.css';

const QUICK = ['Where am I overspending?', 'Am I on track this month?', 'Top spending category?'];

export default function Chatbot({ currency }) {
  const [msgs, setMsgs] = useState([
    { role: 'assistant', content: `Hi! I'm your FinTrak AI. Ask me anything about your spending — try "Where am I overspending?" 💡` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    const newMsgs = [...msgs, { role: 'user', content: msg }];
    setMsgs(newMsgs);
    setLoading(true);
    try {
      const history = newMsgs.slice(-6).map(m => ({ role: m.role, content: m.content }));
      const res = await api.post('/chat', { message: msg, history: history.slice(0, -1) });
      setMsgs(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch {
      setMsgs(prev => [...prev, { role: 'assistant', content: 'Sorry, I had trouble connecting. Please check your API key.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot">
      <div className="chat-header">
        <div className="chat-dot" />
        <span>AI Assistant</span>
      </div>
      <div className="chat-msgs">
        {msgs.map((m, i) => (
          <div key={i} className={`chat-msg ${m.role}`}>{m.content}</div>
        ))}
        {loading && <div className="chat-msg assistant loading">Thinking...</div>}
        <div ref={endRef} />
      </div>
      <div className="quick-btns">
        {QUICK.map(q => (
          <button key={q} className="quick-btn" onClick={() => send(q)}>{q}</button>
        ))}
      </div>
      <div className="chat-input-row">
        <input
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about your expenses..."
        />
        <button className="chat-send" onClick={() => send()} disabled={loading}>
          <i className="ti ti-send" style={{ fontSize: 13, color: '#085041' }} />
        </button>
      </div>
    </div>
  );
}
