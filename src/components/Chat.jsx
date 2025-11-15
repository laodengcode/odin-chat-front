import { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { validator } from '../utils/validator';

export default function Chat({ currentUser, selectedUser, onBack }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (selectedUser) {
      loadMessages();
      const interval = setInterval(loadMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    try {
      const data = await api.messages.getConversation(selectedUser.id);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const validationError = validator.message(newMessage);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.messages.send({
        receiverId: selectedUser.id,
        content: newMessage,
      });
      setNewMessage('');
      await loadMessages();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedUser) {
    return (
      <div className="chat-empty">
        <p>Select a user to start chatting</p>
      </div>
    );
  }

  return (
    <div className="chat">
      <div className="chat-header">
        <button className="btn-back" onClick={onBack}>←</button>
        <div className="avatar">
          {selectedUser.avatarUrl ? (
            <img src={selectedUser.avatarUrl} alt={selectedUser.username} />
          ) : (
            selectedUser.username[0].toUpperCase()
          )}
        </div>
        <h3>{selectedUser.username}</h3>
      </div>

      <div className="messages">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`message ${msg.senderId === currentUser.id ? 'sent' : 'received'}`}
          >
            <div className="message-content">{msg.content}</div>
            <div className="message-time">
              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form className="message-input" onSubmit={handleSend}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            setError('');
          }}
          placeholder="Type a message..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !newMessage.trim()}>
          {loading ? '⏳' : '📤'}
        </button>
      </form>
      {error && <div className="input-error">{error}</div>}
    </div>
  );
}