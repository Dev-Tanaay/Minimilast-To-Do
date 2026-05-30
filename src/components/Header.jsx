import React from 'react';

const PAGE_TITLES = {
  daily:     'Daily View',
  tasks:     'Tasks & Goals',
  documents: 'Documents',
  history:   'History & Export',
  settings:  'Settings',
};

export default function Header({ activeTab, focusMode, setFocusMode, setActiveTab }) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <header
      className="topbar"
      style={{
        padding: '0 48px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        background: '#121416',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
      }}
    >
      {/* Left: page title + date */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
        <h1 style={{ fontSize: 16, fontWeight: 600, color: '#e2e2e5', whiteSpace: 'nowrap' }}>
          {PAGE_TITLES[activeTab] ?? 'ZenSpace'}
        </h1>

        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.08)', flexShrink: 0 }} />

        <span style={{
          fontFamily: '"Newsreader", serif',
          fontStyle: 'italic',
          fontSize: 13,
          color: '#8c928b',
          whiteSpace: 'nowrap',
        }}>
          {today}
        </span>
      </div>

      {/* Right: controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {/* Focus Mode */}
        <button
          onClick={() => setFocusMode(f => !f)}
          title={focusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 6,
            border: `1px solid ${focusMode ? 'rgba(235,191,131,0.4)' : 'rgba(255,255,255,0.08)'}`,
            background: focusMode ? 'rgba(235,191,131,0.08)' : 'transparent',
            color: focusMode ? '#ebbf83' : '#6b7280',
            fontSize: 12, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit', letterSpacing: '0.02em',
            transition: 'all 0.2s ease',
          }}
          onMouseOver={e => { if (!focusMode) e.currentTarget.style.color = '#d1d5db'; }}
          onMouseOut={e  => { if (!focusMode) e.currentTarget.style.color = '#6b7280'; }}
        >
          <span style={{
            width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
            background: focusMode ? '#ebbf83' : 'rgba(255,255,255,0.2)',
            boxShadow: focusMode ? '0 0 8px #ebbf83' : 'none',
            transition: 'all 0.3s ease',
          }} />
          {focusMode ? 'Focus On' : 'Focus Mode'}
        </button>

        {/* Quick add */}
        <button
          onClick={() => setActiveTab('tasks')}
          title="Add Goal"
          style={{
            width: 32, height: 32, borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)',
            background: 'transparent', color: '#6b7280', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={e => { e.currentTarget.style.color = '#b0ceb2'; e.currentTarget.style.borderColor = 'rgba(176,206,178,0.3)'; }}
          onMouseOut={e  => { e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
        </button>

        {/* Settings */}
        <button
          onClick={() => setActiveTab('settings')}
          title="Settings"
          style={{
            width: 32, height: 32, borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)',
            background: 'transparent', color: '#6b7280', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
          onMouseOver={e => { e.currentTarget.style.color = '#b0ceb2'; e.currentTarget.style.borderColor = 'rgba(176,206,178,0.3)'; }}
          onMouseOut={e  => { e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>settings</span>
        </button>
      </div>
    </header>
  );
}
