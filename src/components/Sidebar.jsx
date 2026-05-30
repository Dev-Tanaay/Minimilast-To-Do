import React from 'react';

const NAV = [
  { id: 'daily',     label: 'Daily View',       icon: 'today'       },
  { id: 'tasks',     label: 'Tasks & Goals',     icon: 'checklist'   },
  { id: 'documents', label: 'Documents',          icon: 'description' },
  { id: 'history',   label: 'History & Export',  icon: 'history'     },
];

export default function Sidebar({ activeTab, setActiveTab, focusMode }) {
  return (
    <aside
      className="sidebar"
      style={{
        background: '#1a1c1e',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'opacity 0.5s ease',
        opacity: focusMode ? 0.15 : 1,
      }}
      onMouseEnter={e => { if (focusMode) e.currentTarget.style.opacity = 1; }}
      onMouseLeave={e => { if (focusMode) e.currentTarget.style.opacity = 0.15; }}
    >
      {/* Brand */}
      <div style={{ padding: '28px 24px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 24, height: 24, borderRadius: 6,
            background: 'linear-gradient(135deg, #b0ceb2, #8ba88e)',
            flexShrink: 0,
          }} />
          <span style={{ fontSize: 15, fontWeight: 700, color: '#e2e2e5', letterSpacing: '0.04em' }}>
            ZenSpace
          </span>
        </div>
        <p style={{ fontSize: 10, color: '#6b7280', letterSpacing: '0.12em', textTransform: 'uppercase', paddingLeft: 34 }}>
          Deep Work OS
        </p>
      </div>

      {/* Divider */}
      <div className="divider" style={{ margin: '0 16px 12px' }} />

      {/* Nav */}
      <nav style={{ flex: 1, padding: '4px 0' }}>
        {NAV.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span
              className="material-symbols-outlined"
              style={{
                fontSize: 20,
                fontVariationSettings: activeTab === item.id
                  ? "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24"
                  : "'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 24",
              }}
            >
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Bottom: Settings + User */}
      <div>
        <div className="divider" style={{ margin: '0 16px 12px' }} />

        <button
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>settings</span>
          Settings
        </button>

        {/* User card */}
        <div style={{
          margin: '12px 12px 20px',
          padding: '10px 12px',
          borderRadius: 8,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCWE_NnZStBMeRAgvBclCnXbGHDLlX0ls_ypso9f1ZU1n_Vv6tkUlQeyi9JvYxOHPeoHEov2P1RnkGQxLXYVT_ugi9RtOo6JIpI8SLvFNyYa0TxA3g7vDGGRPgs-clErRNvzb5TicS6_6s5OLHxwaL6xql_2aG3T0Aaz8Fs3vur427CFnWn6rZxWjhQdT39S30gpZ1-0FD0L834mhn99OPZrWqKa2ALR-cD2STS9hUTPoMUjNZIn9NIOq1ue5x2is_R3E9SR2fV9XeK"
            alt="Alex Chen"
            style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '1px solid rgba(255,255,255,0.08)' }}
          />
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#d1d5db', lineHeight: 1.3 }}>Alex Chen</p>
            <p style={{ fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Premium</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
