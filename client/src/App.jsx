import { useState, useEffect } from 'react';
import './App.css';

// inline icons for speed/no-deps
const Icons = {
  Instagram: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
  ),
  User: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
  ),
  Tag: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
  ),
  Clock: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
  )
};

function App() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConversations();
    // Poll every 5 seconds for real-time feel
    const interval = setInterval(fetchConversations, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (err) {
      console.error("Failed to fetch", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'hot': return 'var(--status-hot)';
      case 'warm': return 'var(--status-warm)';
      case 'new': return 'var(--status-cold)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="app-container">
      <header className="header glass-panel">
        <div className="logo">
          <div className="icon-box"><Icons.Instagram /></div>
          <h1>DM Assistant</h1>
        </div>
        <div className="status-indicator">
          <span className="dot"></span> Live
        </div>
      </header>

      <main className="main-content">
        <div className="intro">
          <h2>Inbox</h2>
          <p>Real-time leads from Instagram</p>
        </div>

        {loading ? (
          <div className="loading">Loading conversations...</div>
        ) : (
          <div className="grid">
            {conversations.length === 0 ? (
              <div className="empty-state">No conversations yet. Waiting for DMs...</div>
            ) : (
              conversations.map(conv => (
                <div key={conv.id} className="card glass-panel" style={{ borderLeft: `4px solid ${getStatusColor(conv.status)}` }}>
                  <div className="card-header">
                    <div className="user-info">
                      <Icons.User />
                      <span className="username">@{conv.username}</span>
                    </div>
                    <span className="badge" style={{ backgroundColor: getStatusColor(conv.status) + '33', color: getStatusColor(conv.status) }}>
                      {conv.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="message-preview">
                    "{conv.last_message}"
                  </div>

                  <div className="card-footer">
                    <div className="tag-list">
                      {/* Parse tags if string */}
                      {/* Simplified for MVP */}
                      <Icons.Tag />
                      <span>{conv.tags === '[]' ? 'No tags' : conv.tags}</span>
                    </div>
                    <div className="time">
                      <Icons.Clock />
                      <span>{new Date(conv.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <style>{`
        .app-container {
          min-height: 100vh;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2rem;
          margin-bottom: 3rem;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 1rem;
          color: var(--text-primary);
        }
        .icon-box {
          background: linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045);
          padding: 8px;
          border-radius: 12px;
          display: flex;
          color: white;
        }
        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #4ade80;
          background: rgba(74, 222, 128, 0.1);
          padding: 0.5rem 1rem;
          border-radius: 20px;
        }
        .dot {
          width: 8px;
          height: 8px;
          background: currentColor;
          border-radius: 50%;
          box-shadow: 0 0 8px currentColor;
        }
        .main-content {
          margin-top: 2rem;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }
        .card {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          transition: transform 0.2s;
        }
        .card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .user-info {
           display: flex;
           align-items: center;
           gap: 0.5rem;
           font-weight: 600;
        }
        .badge {
          font-size: 0.7rem;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-weight: 700;
          letter-spacing: 0.05em;
        }
        .message-preview {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.5;
          flex-grow: 1;
        }
        .card-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .tag-list, .time {
           display: flex;
           align-items: center;
           gap: 0.4rem;
        }
      `}</style>
    </div>
  );
}

export default App;
