import React, { useState } from 'react';

export default function HistoryExport({ history, goals }) {
  const [filterGoal,      setFilterGoal]      = useState('all');
  const [showInsight,     setShowInsight]      = useState(false);

  /* Group logs by date */
  const grouped = history.reduce((acc, log) => {
    if (filterGoal !== 'all') {
      const g = goals.find(g => g.id === filterGoal);
      if (g) {
        const match = log.tag.toLowerCase().includes(g.category.toLowerCase())
          || g.title.toLowerCase().includes(log.tag.toLowerCase());
        if (!match) return acc;
      }
    }
    if (!acc[log.date]) acc[log.date] = [];
    acc[log.date].push(log);
    return acc;
  }, {});

  const dates = Object.keys(grouped);

  /* Export stats */
  const completedRate = goals.length
    ? Math.round(goals.reduce((a, g) => {
        if (!g.subtasks.length) return a + 100;
        return a + Math.round((g.subtasks.filter(t => t.completed).length / g.subtasks.length) * 100);
      }, 0) / goals.length)
    : 0;

  const exportData = {
    user_id: 'ZEN_9421', username: 'Alex Chen',
    period: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    metrics: { completion_rate: `${completedRate}%`, deep_work_hours: 142.5, entries: history.length },
    goals: goals.map(g => ({
      id: g.id, title: g.title,
      completion: g.subtasks.length
        ? `${Math.round((g.subtasks.filter(t => t.completed).length / g.subtasks.length) * 100)}%`
        : '0%',
    })),
    logs: history.slice(0, 10).map(l => ({ title: l.title, tag: l.tag, time: l.time, date: l.date })),
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
    a.download = `zenspace_${Date.now()}.json`;
    a.click();
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 0, height: 'calc(100vh - 73px)', overflow: 'hidden' }}>

      {/* ── Left: Timeline ── */}
      <div style={{ padding: '32px 48px', overflowY: 'auto' }} className="custom-scroll">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#e2e2e5' }}>Archive Activity</h2>
          <select
            value={filterGoal}
            onChange={e => setFilterGoal(e.target.value)}
            style={{
              background: '#1a1c1e', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6, padding: '5px 10px', fontSize: 12, color: '#d1d5db',
              cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            <option value="all">All Goals</option>
            {goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
        </div>

        {dates.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '64px 32px',
            border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 12,
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 36, color: '#424842', display: 'block', marginBottom: 12 }}>event_busy</span>
            <p style={{ fontFamily: '"Newsreader",serif', fontStyle: 'italic', fontSize: 15, color: '#8c928b', lineHeight: 1.6 }}>
              No archived logs yet. Complete some tasks to build your history.
            </p>
          </div>
        ) : (
          <div style={{ position: 'relative', paddingLeft: 32 }}>
            {/* Timeline line */}
            <div style={{
              position: 'absolute', left: 7, top: 8, bottom: 8,
              width: 1, background: 'rgba(255,255,255,0.08)',
            }} />

            <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
              {dates.map((date, di) => (
                <div key={date} style={{ position: 'relative' }}>
                  {/* Node */}
                  <div style={{
                    position: 'absolute', left: -32, top: 3,
                    width: 14, height: 14, borderRadius: '50%',
                    background: di === 0 ? '#b0ceb2' : '#1e2022',
                    border: `2px solid ${di === 0 ? '#b0ceb2' : '#424842'}`,
                    boxShadow: di === 0 ? '0 0 10px rgba(176,206,178,0.4)' : 'none',
                  }} />

                  <p style={{
                    fontSize: 12, fontWeight: 600, color: di === 0 ? '#b0ceb2' : '#6b7280',
                    marginBottom: 12, letterSpacing: '0.02em',
                  }}>{date}</p>

                  <div style={{
                    display: 'flex', flexDirection: 'column', gap: 8,
                    opacity: di === 0 ? 1 : 0.7,
                  }}>
                    {grouped[date].map(log => (
                      <div key={log.id} style={{
                        padding: '12px 16px', borderRadius: 8,
                        background: '#1a1c1e', border: '1px solid rgba(255,255,255,0.05)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        transition: 'border-color 0.15s',
                      }}
                        onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(176,206,178,0.2)'}
                        onMouseOut={e  => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}
                      >
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 500, color: '#d1d5db', marginBottom: 4 }}>{log.title}</p>
                          <p style={{ fontSize: 11, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>flag</span>
                            {log.tag} · {log.time}
                          </p>
                        </div>
                        <span className="material-symbols-outlined" style={{
                          fontSize: 20, color: '#8ba88e', flexShrink: 0,
                          fontVariationSettings: "'FILL' 1",
                        }}>check_circle</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Right: Export Panel ── */}
      <div style={{
        borderLeft: '1px solid rgba(255,255,255,0.05)',
        background: '#0f1113', overflowY: 'auto', padding: '32px 24px',
      }} className="custom-scroll">

        {/* Export card */}
        <div style={{
          borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)',
          background: '#1a1c1e', padding: 24, marginBottom: 12, position: 'relative', overflow: 'hidden',
        }}>
          {/* Glow */}
          <div style={{
            position: 'absolute', top: -40, right: -40, width: 120, height: 120,
            background: '#b0ceb2', borderRadius: '50%', opacity: 0.04, filter: 'blur(40px)',
            pointerEvents: 'none',
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#b0ceb2' }}>data_object</span>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#e2e2e5' }}>Export Data</h3>
          </div>
          <p style={{ fontSize: 13, color: '#8c928b', lineHeight: 1.6, fontFamily: '"Newsreader",serif', marginBottom: 20 }}>
            Download your completion history and focus metrics as structured JSON.
          </p>

          {/* JSON preview */}
          <div style={{
            background: '#0c0e10', border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: 8, padding: '12px 14px', marginBottom: 20, overflow: 'hidden',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>JSON Preview</span>
              <span style={{ fontSize: 10, color: '#424842', fontFamily: 'monospace' }}>v1.2</span>
            </div>
            <div style={{ maxHeight: 200, overflowY: 'auto' }} className="custom-scroll">
              <pre style={{ fontSize: 11, color: '#8ba88e', fontFamily: 'monospace', whiteSpace: 'pre-wrap', lineHeight: 1.6, margin: 0 }}>
                {JSON.stringify(exportData, null, 2)}
              </pre>
            </div>
          </div>

          {/* CTA */}
          <button onClick={download} style={{
            width: '100%', padding: '12px', borderRadius: 8,
            background: '#b0ceb2', color: '#1c3622', border: 'none',
            fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'filter 0.15s',
          }}
            onMouseOver={e => e.currentTarget.style.filter = 'brightness(1.08)'}
            onMouseOut={e  => e.currentTarget.style.filter = 'brightness(1)'}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'wght' 500" }}>download</span>
            Export All History
          </button>

          {/* Stats footer */}
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            {[
              ['Completion rate', `${completedRate}%`],
              ['Total entries',   `${history.length} items`],
              ['Goals tracked',   `${goals.length}`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12 }}>
                <span style={{ color: '#6b7280' }}>{k}</span>
                <span style={{ color: '#d1d5db', fontFamily: 'monospace', fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Insight card */}
        <div
          onClick={() => setShowInsight(true)}
          style={{
            borderRadius: 12, border: '1px solid rgba(255,255,255,0.07)',
            background: '#1a1c1e', padding: '16px 20px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            transition: 'border-color 0.2s',
          }}
          onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(235,191,131,0.3)'}
          onMouseOut={e  => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 8,
              background: 'rgba(235,191,131,0.1)', border: '1px solid rgba(235,191,131,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#ebbf83' }}>auto_graph</span>
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#d1d5db', marginBottom: 2 }}>Generate Insight Report</p>
              <p style={{ fontSize: 11, color: '#6b7280' }}>AI-powered pattern summary</p>
            </div>
          </div>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#6b7280' }}>chevron_right</span>
        </div>
      </div>

      {/* ── Insight Modal ── */}
      {showInsight && (
        <div
          onClick={() => setShowInsight(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 100, backdropFilter: 'blur(6px)', padding: 24,
          }}
        >
          <div
            className="animate-scale-up"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: 480, width: '100%', background: '#1e2022',
              border: '1px solid rgba(235,191,131,0.2)', borderRadius: 16,
              padding: 32, position: 'relative', boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
            }}
          >
            <button onClick={() => setShowInsight(false)} style={{
              position: 'absolute', top: 16, right: 16,
              background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#ebbf83' }}>auto_graph</span>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: '#e2e2e5' }}>Deep Focus Insight</h3>
            </div>

            <div style={{ fontFamily: '"Newsreader",serif', fontSize: 16, color: '#c2c8c0', lineHeight: 1.8, marginBottom: 20 }}>
              <p style={{ marginBottom: 16 }}>
                Hello Alex. Your current cycle shows a strong affinity for{' '}
                <strong style={{ color: '#b0ceb2' }}>Strategic Design</strong> and{' '}
                <strong style={{ color: '#ebbf83' }}>Wellness Routines</strong>.
              </p>
              <p style={{ marginBottom: 16 }}>
                With an average completion rate of{' '}
                <strong style={{ color: '#b0ceb2' }}>{completedRate}%</strong>, your focus is
                exceptionally balanced. Sustained sessions of ~3.5 hours indicate healthy deep work cycles.
              </p>
              <blockquote style={{
                borderLeft: '2px solid #ebbf83', paddingLeft: 16,
                fontStyle: 'italic', color: '#8c928b', fontSize: 14, lineHeight: 1.7,
              }}>
                "By doing nothing, everything is done." A slow, intentional pace is the cornerstone of creative endurance.
              </blockquote>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowInsight(false)} style={{
                padding: '9px 20px', background: '#ebbf83', color: '#452b00',
                border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.04em', textTransform: 'uppercase',
              }}>
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
