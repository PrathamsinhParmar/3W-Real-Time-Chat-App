import React, { useState } from 'react';
import { Send, Smile } from 'lucide-react';
import './MessageInput.css';

const QUICK_EMOJIS = ['👋', '😄', '🔥', '❤️', '👍', '🎉', '🙌', '✨', '😂', '🤔', '💯', '🚀'];
const MAX_LENGTH = 1000;

export default function MessageInput({ onSend, onTyping, disabled = false, placeholder = 'Type a message...' }) {
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const val = e.target.value;
    setText(val);
    if (val.length > MAX_LENGTH) {
      setError(`Message cannot exceed ${MAX_LENGTH} characters (${val.length}/${MAX_LENGTH}).`);
    } else {
      setError('');
    }
    if (onTyping) onTyping(val.length > 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Cannot send an empty message.');
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(`Message cannot exceed ${MAX_LENGTH} characters.`);
      return;
    }
    onSend(trimmed);
    setText('');
    setError('');
    setShowEmojis(false);
    if (onTyping) onTyping(false);
  };

  const addEmoji = (emoji) => {
    setText((prev) => `${prev}${emoji}`);
    setError('');
  };

  return (
    <div className="msg-input-wrap">
      {showEmojis && !disabled && (
        <div className="emoji-popover" role="dialog" aria-label="Emoji picker">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="emoji-btn"
              onClick={() => addEmoji(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <form className="msg-input-form" onSubmit={handleSubmit}>
        <div className="msg-input-field-wrap">
          <button
            type="button"
            className="msg-emoji-toggle"
            onClick={() => setShowEmojis((prev) => !prev)}
            disabled={disabled}
            aria-label="Toggle emoji picker"
          >
            <Smile size={20} />
          </button>

          <input
            type="text"
            className="msg-input-field"
            placeholder={placeholder}
            value={text}
            onChange={handleChange}
            disabled={disabled}
          />
        </div>

        <button
          type="submit"
          className="msg-send-btn"
          disabled={disabled || !text.trim() || text.trim().length > MAX_LENGTH}
          aria-label="Send message"
        >
          <Send size={17} />
        </button>
      </form>

      {error && <div className="msg-input-error">{error}</div>}
    </div>
  );
}
