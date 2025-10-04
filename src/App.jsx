import { useEffect, useMemo, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import './App.css'

function App() {
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', content: 'Hi! Ask me anything.' }
  ])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const listEndRef = useRef(null)
  const textareaRef = useRef(null)
  const socketRef = useRef(null)

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  useEffect(() => {
    // Connect to backend Socket.IO server
    const socket = io('http://localhost:3000', { transports: ['websocket'] })
    socketRef.current = socket

    socket.on('connect', () => {
      // console.log('Connected', socket.id)
    })

    socket.on('ai-message-response', (data) => {
      const text = data?.response || ''
      setMessages(prev => [
        ...prev,
        { id: Date.now() + Math.random(), role: 'assistant', content: text }
      ])
      setIsSending(false)
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  function handleSend() {
    const trimmed = input.trim()
    if (!trimmed || isSending) return
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: trimmed
    }
    setMessages(prev => [...prev, userMessage])
    setInput('')

    // Send to backend via sockets
    setIsSending(true)
    socketRef.current?.emit('ai-message', { prompt: trimmed })
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const dayLabel = useMemo(() => {
    const d = new Date()
    return d.toLocaleString(undefined, { weekday: 'long', hour: '2-digit', minute: '2-digit' })
  }, [])

  return (
    <div className="chat-app">
      <div className="chat-container">
        <header className="chat-header">
          <div className="ai-avatar">AI</div>
          <div>
            <h1>AI Assistant</h1>
            <p>Online</p>
          </div>
        </header>

        <main className="chat-main">
          <div className="time-stamp">{dayLabel}</div>
          {messages.map(msg => (
            <div key={msg.id} className={`message-wrapper ${msg.role}`}>
              {msg.role === 'assistant' && (
                <div className="message assistant">
                  <div className="message-avatar">🤖</div>
                  <div className="message-bubble">
                    {msg.content}
                  </div>
                </div>
              )}
              {msg.role === 'user' && (
                <div className="message user">
                  <div className="message-bubble">
                    {msg.content}
                  </div>
                  <div className="message-avatar">👤</div>
                </div>
              )}
            </div>
          ))}
          <div ref={listEndRef} />
        </main>

        <footer className="chat-footer">
          <div className="input-wrapper">
            <button className="action-btn" title="Attach file">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.49" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <textarea
              ref={textareaRef}
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            ></textarea>
            <button
              className={`send-button ${isSending ? 'sending' : ''}`}
              onClick={handleSend}
              disabled={!input.trim() || isSending}
              title="Send message"
            >
              {isSending ? (
                <div className="loading-spinner"></div>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 2 11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default App;
