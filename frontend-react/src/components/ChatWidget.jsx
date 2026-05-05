// src/components/ChatWidget.jsx
import React, { useState, useEffect } from 'react';
import './ChatWidget.css';
import axios from 'axios';

export default function ChatWidget() {
  const [visible, setVisible] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userId = user.id;

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { sender: 'user', content: input }];
    setMessages(newMessages);
    setInput('');

    try {
      const res = await axios.post('http://localhost:3010/chat/send', {
        userId,
        message: input,
      });
      setMessages([...newMessages, { sender: 'bot', content: res.data.reply }]);
    } catch (err) {
      setMessages([...newMessages, { sender: 'bot', content: 'Erreur serveur 🤖' }]);
    }
  };

  return (
    <div className={`chat-widget ${visible ? 'open' : ''}`}>
      <button className="chat-toggle" onClick={() => setVisible(!visible)}>💬</button>

      {visible && (
        <div className="chat-box">
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.sender}`}>
                {m.content}
              </div>
            ))}
          </div>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Posez une question..."
          />
        </div>
      )}
    </div>
  );
}
