import React, { useState, useEffect } from 'react';

export default function Documents({ goals, calcProgress }) {
  const [title,  setTitle]  = useState('Strategic Growth Roadmap: 2024');
  const [body,   setBody]   = useState(
    'To achieve our quarterly objectives, we must first reconcile the friction between our high-level creative vision and the operational reality of our current distribution channels.\n\nThe core of this strategy rests on Tonal Layering—not just in our UI, but in our communication. We seek to eliminate the noise that currently plagues our user base. Every touchpoint should feel like a sanctuary.\n\nContinuing our focus on technical debt, we will allocate the final two weeks of the sprint strictly to performance optimization. Sub-100ms interaction latency is non-negotiable for the feeling of "digital paper".'
  );
  const [words,  setWords]  = useState(0);
  const [chars,  setChars]  = useState(0);

  useEffect(() => {
    const t = (title + ' ' + body).trim();
    setChars(t.length);
    setWords(t ? t.split(/\s+/).filter(Boolean).length : 0);
  }, [title, body]);

  const primary = goals[0];

  const TOOLBAR = [
    { icon: 'format_bold',          label: 'Bold'   },
    { icon: 'format_italic',        label: 'Italic' },
    { icon: 'format_list_bulleted', label: 'List'   },
    null, // divider
    { icon: 'link',                 label: 'Link'   },
    { icon: 'image',                label: 'Image'  },
  ];

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 73px)', overflow: 'hidden' }}>

      {/* ── Left: Linked Goals Panel ── */}
      <aside style={{
        width: 240, flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column', padding: '24px 0', overflowY: 'auto',
        background: '#0f1113',
      }}
        className="custom-scroll"
      >
        <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6b7280', padding: '0 20px', marginBottom: 16 }}>
          Linked Goals
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 12px' }}>
          {goals.map((g, i) => {
            const pct = calcProgress(g);
            return (
              <div key={g.id} style={{
                padding: '12px 12px', borderRadius: 8, cursor: 'pointer',
                background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
                transition: 'border-color 0.15s',
              }}
                onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(176,206,178,0.2)'}
                onMouseOut={e  => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 10, color: '#ebbf83', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{g.category}</span>
                  <span style={{ fontSize: 11, color: '#8c928b', fontFamily: 'monospace' }}>{pct}%</span>
                </div>
                <p style={{ fontSize: 12, color: '#d1d5db', fontWeight: 500, lineHeight: 1.4 }}>{g.title}</p>
                <div className="progress-bar" style={{ marginTop: 10 }}>
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Decorative image */}
        <div style={{ margin: '20px 12px 0', borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', aspectRatio: '1', position: 'relative' }}>
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCJObkNcxd4LzTSRRnAAxXrwZWC0iaKNeJ8JLw4YvWDuG3APchCju-AdlfiH49u98oWFgjfWMEj3rDjFYoDyXqX9Cmz_pRJc1Vtd-bqNVgSzo0OwcvHRLMBJPKodY3rfby6BQJPdf2FwFeH0F1LK9fNXjScnBxqG6a7lxz_qVuog3SLwr7d03_xbGUB7nXKtOoAvAH5xW-_WLXqA44xe5kTe6Ap01vNfX65so5ZcIKsQcsZgxmFVU9Ubl1COYd0G9wHFfP6k74tY93b"
            alt="Workspace"
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)', opacity: 0.4 }}
          />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, #0f1113 0%, transparent 50%)',
            display: 'flex', alignItems: 'flex-end', padding: 12,
          }}>
            <p style={{ fontSize: 11, color: '#8c928b', fontFamily: '"Newsreader",serif', fontStyle: 'italic', lineHeight: 1.4 }}>
              "Simplicity is the ultimate sophistication."
            </p>
          </div>
        </div>
      </aside>

      {/* ── Right: Editor ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, background: '#1a1c1e' }}>

        {/* Toolbar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 32px', height: 48, borderBottom: '1px solid rgba(255,255,255,0.05)',
          background: '#161819', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {TOOLBAR.map((item, i) =>
              item === null
                ? <div key={i} style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.08)', margin: '0 8px' }} />
                : (
                  <button key={item.icon} title={item.label} style={{
                    width: 30, height: 30, borderRadius: 4, border: 'none', background: 'transparent',
                    color: '#6b7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}
                    onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#d1d5db'; }}
                    onMouseOut={e  => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6b7280'; }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 17 }}>{item.icon}</span>
                  </button>
                )
            )}
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6b7280' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 13 }}>schedule</span>
            Saved just now
          </span>
        </div>

        {/* Writing canvas */}
        <div style={{ flex: 1, overflow: 'auto', padding: '40px 64px 80px' }} className="custom-scroll">
          <div style={{ maxWidth: 640, margin: '0 auto' }}>

            {/* Title */}
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              style={{
                width: '100%', border: 'none', background: 'transparent', padding: 0,
                fontSize: 28, fontWeight: 600, color: '#e2e2e5', letterSpacing: '-0.02em',
                lineHeight: 1.2, marginBottom: 12,
              }}
            />

            {/* Author + tag */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
              <span style={{
                padding: '3px 10px', borderRadius: 4, fontSize: 10, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.08em',
                background: 'rgba(176,206,178,0.08)', color: '#b0ceb2', border: '1px solid rgba(176,206,178,0.2)',
              }}>Strategy</span>
              <span style={{ fontSize: 12, color: '#8c928b' }}>by Alex Chen</span>
            </div>

            {/* Body */}
            <textarea
              value={body}
              onChange={e => setBody(e.target.value)}
              style={{
                width: '100%', border: 'none', background: 'transparent', resize: 'none',
                fontFamily: '"Newsreader",serif', fontSize: 17, color: '#c2c8c0',
                lineHeight: 1.8, minHeight: 200, padding: 0,
              }}
              onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }}
            />

            {/* In-doc tasks */}
            {primary && (
              <div style={{ marginTop: 40, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: '#e2e2e5', marginBottom: 14 }}>Associated Subtasks</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {primary.subtasks.slice(0, 4).map(task => (
                    <div key={task.id} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 10px', borderRadius: 6,
                    }}>
                      <span className="material-symbols-outlined" style={{
                        fontSize: 18, flexShrink: 0,
                        color: task.completed ? '#8ba88e' : '#424842',
                        fontVariationSettings: task.completed ? "'FILL' 1" : "'FILL' 0",
                      }}>
                        {task.completed ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      <span style={{
                        fontSize: 13, color: task.completed ? '#6b7280' : '#d1d5db',
                        textDecoration: task.completed ? 'line-through' : 'none', textDecorationColor: '#424842',
                      }}>{task.title}</span>
                      <span style={{ marginLeft: 'auto', fontSize: 11, color: '#6b7280', opacity: 0.7 }}>
                        {task.completed ? 'Done' : task.time ?? ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Status bar */}
        <div style={{
          height: 36, padding: '0 32px', borderTop: '1px solid rgba(255,255,255,0.05)',
          background: '#161819', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', gap: 20, fontSize: 11, color: '#6b7280', fontFamily: 'monospace' }}>
            <span>{words} words</span>
            <span>{chars} chars</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6b7280' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#b0ceb2', boxShadow: '0 0 6px #b0ceb2' }} />
            Synced
          </div>
        </div>
      </div>

      {/* FAB */}
      <button className="fab" style={{ bottom: 24, right: 24 }} title="Focus editor">
        <span className="material-symbols-outlined" style={{ fontSize: 20, fontVariationSettings: "'wght' 500" }}>edit</span>
      </button>
    </div>
  );
}
