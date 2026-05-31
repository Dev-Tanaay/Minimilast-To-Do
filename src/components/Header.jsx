import React from 'react';

const PAGE_TITLES = {
  tasks:     'Tasks & Goals',
  documents: 'Documents',
  history:   'History & Export'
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
    </header>
  );
}
