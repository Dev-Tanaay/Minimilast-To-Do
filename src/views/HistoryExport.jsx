import React, { useState } from 'react';
import { getHistory, getExportData } from '../dataStore';

export default function HistoryExport({ globalData, docNames, formatTimestamp }) {
  const [filterDoc, setFilterDoc] = useState('all');

  /* Get history from global data — completed tasks sorted descending */
  const history = getHistory(globalData, filterDoc);  /* Group logs by date for timeline display */
  const grouped = history.reduce((acc, log) => {
    const dateStr = (() => {
      const ts = log.end_time || log.start_time;
      if (!ts) return 'Unknown';
      // Parse "yyyy-mm-dd|hh:mm:ss" format
      const parts = ts.split('|');
      if (parts.length === 2) {
        const d = new Date(`${parts[0]}T${parts[1]}`);
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
        }
      }
      return 'Unknown';
    })();
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(log);
    return acc;
  }, {});

  const dates = Object.keys(grouped);

  /* Export the full global JSON */
  const exportData = getExportData(globalData);

  const download = () => {
    const a = document.createElement('a');
    a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
    a.download = `zenspace_${Date.now()}.json`;
    a.click();
  };

  /* Stats */
  const totalTasks = (() => {
    let count = 0;
    for (const [docName, docValue] of Object.entries(globalData)) {
      if (docName === 'Custom') {
        count += Object.values(docValue).filter(v => typeof v === 'object' && v.tasks).length;
      } else if (docValue && docValue.subtasks) {
        count += Object.keys(docValue.subtasks).length;
      }
    }
    return count;
  })();

  const completedTasks = history.filter(h => h.checked).length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 0, height: 'calc(100vh - 73px)', overflow: 'hidden' }}>

      {/* ── Left: Timeline ── */}
      <div style={{ padding: '32px 48px', overflowY: 'auto' }} className="custom-scroll">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#e2e2e5' }}>Archive Activity</h2>
          <select
            value={filterDoc}
            onChange={e => setFilterDoc(e.target.value)}
            style={{
              background: '#1a1c1e', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6, padding: '5px 10px', fontSize: 12, color: '#d1d5db',
              cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            <option value="all">All</option>
            <option value="Custom">Custom</option>
            {docNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>

        {dates.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '64px 32px',
            border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 12,
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 36, color: '#424842', display: 'block', marginBottom: 12 }}>event_busy</span>
            <p style={{ fontFamily: '"Newsreader",serif', fontStyle: 'italic', fontSize: 15, color: '#8c928b', lineHeight: 1.6 }}>
              No archived logs yet. Add some tasks to build your history.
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
                        onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}
                      >
                        <div style={{ flex: 1, minWidth: 0, marginRight: 16 }}>
                          <p style={{ fontSize: 13, fontWeight: 500, color: log.checked ? '#d1d5db' : '#8c928b', marginBottom: 4 }}>
                            {log.title}
                          </p>
                          <p style={{ fontSize: 11, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6, marginBottom: log.learning ? 6 : 0 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>flag</span>
                            {log.tag}
                            <span> · {log.checked ? `Completed: ${formatTimestamp(log.end_time)}` : `Created: ${formatTimestamp(log.start_time)}`}</span>
                          </p>
                          {log.learning && (
                            <div style={{
                              display: 'flex', alignItems: 'center', gap: 6,
                              padding: '4px 8px', borderRadius: 4,
                              background: 'rgba(176,206,178,0.05)', border: '1px solid rgba(176,206,178,0.1)',
                              fontSize: 11, color: '#b0ceb2', fontStyle: 'italic',
                              fontFamily: '"Newsreader", serif',
                            }}>
                              <span className="material-symbols-outlined" style={{ fontSize: 12, color: '#8ba88e' }}>psychology</span>
                              <span>{log.learning}</span>
                            </div>
                          )}
                        </div>
                        {log.checked ? (
                          <span className="material-symbols-outlined" style={{
                            fontSize: 20, color: '#8ba88e', flexShrink: 0,
                            fontVariationSettings: "'FILL' 1",
                          }}>check_circle</span>
                        ) : (
                          <span className="material-symbols-outlined" style={{
                            fontSize: 20, color: '#424842', flexShrink: 0,
                          }}>radio_button_unchecked</span>
                        )}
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

        {/* Stats cards */}
        {/* <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
          <div style={{
            padding: '16px', borderRadius: 10,
            background: '#1a1c1e', border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 6 }}>Completed</p>
            <p style={{ fontSize: 22, fontWeight: 700, color: '#b0ceb2', fontFamily: 'monospace' }}>{completedTasks}</p>
          </div>
          <div style={{
            padding: '16px', borderRadius: 10,
            background: '#1a1c1e', border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 6 }}>Rate</p>
            <p style={{ fontSize: 22, fontWeight: 700, color: '#b0ceb2', fontFamily: 'monospace' }}>{completionRate}%</p>
          </div>
        </div> */}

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
            Download the full global JSON — all documents, tasks, and history.
          </p>

          {/* JSON preview */}
          <div style={{
            background: '#0c0e10', border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: 8, padding: '12px 14px', marginBottom: 20, overflow: 'hidden',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>JSON Preview</span>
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
            marginBottom: (typeof window !== 'undefined' && window.electronAPI) ? 10 : 0
          }}
            onMouseOver={e => e.currentTarget.style.filter = 'brightness(1.08)'}
            onMouseOut={e => e.currentTarget.style.filter = 'brightness(1)'}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'wght' 500" }}>download</span>
            Export Global JSON
          </button>

          {typeof window !== 'undefined' && window.electronAPI && (
            <button 
              onClick={() => window.electronAPI.openStorageFolder()} 
              style={{
                width: '100%', padding: '12px', borderRadius: 8,
                background: 'rgba(176,206,178,0.1)', color: '#b0ceb2', border: '1px solid rgba(176,206,178,0.3)',
                fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.15s',
              }}
              onMouseOver={e => {
                e.currentTarget.style.background = 'rgba(176,206,178,0.2)';
                e.currentTarget.style.borderColor = 'rgba(176,206,178,0.5)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.background = 'rgba(176,206,178,0.1)';
                e.currentTarget.style.borderColor = 'rgba(176,206,178,0.3)';
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>folder_open</span>
              Open Storage Folder
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
