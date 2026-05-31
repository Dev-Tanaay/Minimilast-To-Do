
const NAV = [
  { id: 'tasks', label: 'Tasks & Goals', icon: 'checklist' },
  { id: 'documents', label: 'Documents', icon: 'description' },
  { id: 'history', label: 'History & Export', icon: 'history' },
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

      <div className="divider" style={{ margin: '0 16px 12px' }} />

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
    </aside>
  );
}
