import React, { useState, useEffect, useRef } from 'react';


export default function Documents({ globalData, addDocument, deleteDocument, updateDocContent, renameDocument, formatTimestamp }) {
  const docEntries = Object.entries(globalData).filter(([name]) => name !== 'Custom');

  const [activeDocName, setActiveDocName] = useState(() => {
    return localStorage.getItem('zs_docs_active') || null;
  });

  const activeDoc = (() => {
    if (activeDocName && globalData[activeDocName] && activeDocName !== 'Custom') {
      return { name: activeDocName, ...globalData[activeDocName] };
    }
    if (docEntries.length > 0) {
      return { name: docEntries[0][0], ...docEntries[0][1] };
    }
    return null;
  })();

  const textareaRef = useRef(null);
  const titleInputRef = useRef(null);
  const [titleInput, setTitleInput] = useState('');

  useEffect(() => {
    if (activeDoc) {
      setTitleInput(activeDoc.name);
    } else {
      setTitleInput('');
    }
  }, [activeDoc?.name]);

  const [words, setWords] = useState(0);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    if (!activeDoc) {
      setWords(0);
      setChars(0);
      return;
    }

    const text = `${activeDoc.name} ${activeDoc.content || ''}`.trim();
    setChars(text.length);
    setWords(text ? text.split(/\s+/).filter(Boolean).length : 0);
  }, [activeDoc]);

  useEffect(() => {
    if (activeDoc) {
      localStorage.setItem('zs_docs_active', activeDoc.name);
    } else {
      localStorage.removeItem('zs_docs_active');
    }
  }, [activeDoc]);

  const createDocument = () => {
    let baseName = 'New Document';
    let name = baseName;
    let counter = 1;
    while (globalData[name]) {
      name = `${baseName} ${counter}`;
      counter++;
    }
    addDocument(name);
    setActiveDocName(name);
    setTimeout(() => {
      if (titleInputRef.current) {
        titleInputRef.current.focus();
        titleInputRef.current.select();
      }
    }, 50);
  };

  const applyFormat = (marker) => {
    const textarea = textareaRef.current;
    if (!textarea || !activeDoc) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = activeDoc.content || '';
    const selected = current.slice(start, end);
    const wrapper = marker;
    const replacement = selected ? `${wrapper}${selected}${wrapper}` : `${wrapper}${wrapper}`;
    const nextBody = `${current.slice(0, start)}${replacement}${current.slice(end)}`;

    updateDocContent(activeDoc.name, nextBody);

    const cursor = selected ? start + wrapper.length + selected.length + wrapper.length : start + wrapper.length;
    setTimeout(() => textarea.setSelectionRange(cursor, cursor), 0);
    textarea.focus();
  };

  const allSubtasks = (() => {
    if (!activeDoc || !activeDoc.subtasks) return [];
    return Object.entries(activeDoc.subtasks).map(([id, t]) => ({
      id,
      title: t.tasks,
      completed: t.checked,
      createdAt: t.start_time,
      completedAt: t.end_time,
      learning: t.learning || '',
    }));
  })();

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 73px)', overflow: 'hidden' }}>
      <aside style={{
        width: 280, flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column', padding: '24px 0', overflowY: 'auto',
        background: '#0f1113',
      }}
        className="custom-scroll"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px 20px', gap: 10 }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6b7280', margin: 0 }}>
            Documents
          </p>
          <button
            type="button"
            onClick={createDocument}
            style={{
              width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.04)', color: '#b0ceb2', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}
            title="Create document"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 12px' }}>
          {docEntries.map(([name, data]) => (
            <div
              key={name}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '12px', borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.05)',
                background: name === activeDoc?.name ? 'rgba(176,206,178,0.12)' : 'rgba(255,255,255,0.02)',
                transition: 'border-color 0.15s, background 0.15s',
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                onClick={() => setActiveDocName(name)}
                style={{
                  flex: 1, textAlign: 'left', padding: 0, border: 'none', background: 'transparent',
                  color: name === activeDoc?.name ? '#e2e2e5' : '#c2c8c0',
                  cursor: 'pointer',
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                <p style={{
                  fontSize: 13, fontWeight: 600, margin: 0, lineHeight: 1.4,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>{name}</p>
              </button>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  deleteDocument(name);
                  if (name === activeDoc?.name) {
                    const remaining = docEntries.filter(([n]) => n !== name);
                    setActiveDocName(remaining[0]?.[0] || null);
                  }
                }}
                style={{
                  width: 32, height: 32, borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.04)', color: '#b0ceb2', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}
                title="Delete document"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Right: Editor ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, background: '#1a1c1e' }}>
        {!activeDoc ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
            <p style={{ fontSize: 16, color: '#6b7280', textAlign: 'center' }}>
              No document selected. Create a new document to get started.
            </p>
          </div>
        ) : (
          <>
            {/* Writing canvas */}
            <div style={{ flex: 1, overflow: 'auto', padding: '40px 64px 80px' }} className="custom-scroll">
              <div style={{ maxWidth: 640, margin: '0 auto' }}>

                {/* Title */}
                <input
                  ref={titleInputRef}
                  value={titleInput}
                  onChange={e => setTitleInput(e.target.value)}
                  onBlur={() => {
                    const trimmed = titleInput.trim();
                    if (!trimmed || trimmed === activeDoc.name) {
                      setTitleInput(activeDoc.name);
                      return;
                    }
                    if (globalData[trimmed] && trimmed !== 'Custom') {
                      alert('A document with this name already exists.');
                      setTitleInput(activeDoc.name);
                      return;
                    }
                    renameDocument(activeDoc.name, trimmed);
                    setActiveDocName(trimmed);
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.target.blur();
                    }
                  }}
                  style={{
                    width: '100%', border: 'none', background: 'transparent', padding: 0,
                    fontSize: 28, fontWeight: 600, color: '#e2e2e5', letterSpacing: '-0.02em',
                    lineHeight: 1.2, marginBottom: 12,
                  }}
                />

                {/* Body */}
                <textarea
                  ref={textareaRef}
                  value={activeDoc.content || ''}
                  onChange={e => updateDocContent(activeDoc.name, e.target.value)}
                  style={{
                    width: '100%', border: 'none', background: 'transparent', resize: 'none',
                    fontFamily: '"Newsreader",serif', fontSize: 17, color: '#c2c8c0',
                    lineHeight: 1.8, minHeight: 200, padding: 0,
                  }}
                  onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }}
                />

                <div style={{ display: 'flex', gap: 16, marginTop: 20, color: '#8c928b', fontSize: 12 }}>
                  <span>{words} words</span>
                  <span>{chars} chars</span>
                </div>

                {/* In-doc tasks (read-only) */}
                {activeDoc && allSubtasks.length > 0 && (
                  <div style={{ marginTop: 40, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: '#e2e2e5', marginBottom: 14 }}>Associated Subtasks</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {allSubtasks.map(task => {
                        const createdText = task.createdAt ? formatTimestamp(task.createdAt) : '';
                        const completedText = task.completedAt ? formatTimestamp(task.completedAt) : '';
                        const timestampText = (createdText && completedText)
                          ? `${createdText} | ${completedText}`
                          : (createdText || completedText || '');

                        return (
                          <div
                            key={task.id}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 12,
                              padding: '8px 10px',
                              borderRadius: 6,
                              cursor: 'default',
                            }}
                          >
                            <span className="material-symbols-outlined" style={{
                              fontSize: 18, flexShrink: 0,
                              color: task.completed ? '#8ba88e' : '#424842',
                              fontVariationSettings: task.completed ? "'FILL' 1" : "'FILL' 0",
                              marginTop: 2,
                              transition: 'color 0.2s',
                            }}>
                              {task.completed ? 'check_circle' : 'radio_button_unchecked'}
                            </span>
                            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                              <span style={{
                                fontSize: 13, color: task.completed ? '#6b7280' : '#d1d5db',
                                textDecoration: task.completed ? 'line-through' : 'none', textDecorationColor: '#424842',
                                transition: 'color 0.2s',
                              }}>{task.title}</span>
                              {task.learning && (
                                <span style={{
                                  fontSize: 11, color: '#b0ceb2', fontStyle: 'italic',
                                  fontFamily: '"Newsreader", serif', marginTop: 3,
                                  display: 'flex', alignItems: 'center', gap: 4,
                                }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: 11, color: '#8ba88e' }}>psychology</span>
                                  {task.learning}
                                </span>
                              )}
                              {timestampText && (
                                <span style={{ fontSize: 11, color: '#6b7280', marginTop: 4, fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                                  {timestampText}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
