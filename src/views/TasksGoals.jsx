import React, { useState } from 'react';

const GOAL_ICONS = ['stars', 'flag', 'fitness_center', 'bolt', 'explore', 'school'];

export default function TasksGoals({ goals, toggleSubtask, calcProgress, addGoal, addSubtask, avgCompletion }) {
  const [query,          setQuery]          = useState('');
  const [expandedId,     setExpandedId]     = useState(goals[0]?.id ?? null);
  const [showGoalForm,   setShowGoalForm]   = useState(false);
  const [subtaskInputs,  setSubtaskInputs]  = useState({});
  const [newTitle,       setNewTitle]       = useState('');
  const [newDesc,        setNewDesc]        = useState('');
  const [newCat,         setNewCat]         = useState('Personal');

  const submitGoal = e => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addGoal(newTitle.trim(), newDesc.trim(), newCat);
    setNewTitle(''); setNewDesc(''); setNewCat('Personal');
    setShowGoalForm(false);
  };

  const submitSubtask = (goalId, e) => {
    e.preventDefault();
    const v = subtaskInputs[goalId] ?? '';
    if (!v.trim()) return;
    addSubtask(goalId, v.trim());
    setSubtaskInputs(p => ({ ...p, [goalId]: '' }));
  };

  const filtered = goals.filter(g => {
    const q = query.toLowerCase();
    return !q
      || g.title.toLowerCase().includes(q)
      || g.description.toLowerCase().includes(q)
      || g.subtasks.some(t => t.title.toLowerCase().includes(q));
  });

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 48px 80px' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#b0ceb2', marginBottom: 6 }}>
            Current Focus
          </p>
          <h2 style={{ fontSize: 24, fontWeight: 600, color: '#e2e2e5', letterSpacing: '-0.01em' }}>Active Strategic Goals</h2>
        </div>
        <div style={{
          padding: '6px 14px', borderRadius: 20,
          background: 'rgba(176,206,178,0.08)', border: '1px solid rgba(176,206,178,0.2)',
          fontSize: 13, fontWeight: 700, color: '#b0ceb2', fontFamily: 'monospace',
        }}>
          {avgCompletion}% avg
        </div>
      </div>

      {/* ── Search ── */}
      <div style={{ position: 'relative', marginBottom: 32 }}>
        <span className="material-symbols-outlined" style={{
          position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
          fontSize: 18, color: '#424842',
        }}>search</span>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search goals or subtasks…"
          style={{
            width: '100%', paddingLeft: 28, paddingBottom: 10, border: 'none',
            borderBottom: '1px solid #424842', background: 'transparent',
            fontSize: 15, color: '#e2e2e5', fontFamily: '"Newsreader",serif', fontStyle: 'italic',
          }}
        />
      </div>

      {/* ── Goal cards ── */}
      <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 && (
          <p style={{ textAlign: 'center', padding: '48px 0', color: '#8c928b', fontStyle: 'italic', fontFamily: '"Newsreader",serif' }}>
            No goals match your search.
          </p>
        )}
        {filtered.map((goal, idx) => {
          const pct        = calcProgress(goal);
          const isExpanded = expandedId === goal.id;
          const icon       = GOAL_ICONS[idx % GOAL_ICONS.length];

          return (
            <div
              key={goal.id}
              className={`card ${isExpanded ? 'active' : ''}`}
              style={{ padding: 20, cursor: isExpanded ? 'default' : 'pointer' }}
              onClick={() => !isExpanded && setExpandedId(goal.id)}
            >
              {/* Card header */}
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
                {/* Icon */}
                <div style={{
                  width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span className="material-symbols-outlined" style={{
                    fontSize: 18,
                    color: isExpanded ? '#b0ceb2' : '#6b7280',
                    fontVariationSettings: isExpanded ? "'FILL' 1" : "'FILL' 0",
                    transition: 'all 0.2s',
                  }}>{icon}</span>
                </div>

                {/* Title & desc */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#e2e2e5' }}>{goal.title}</h3>
                    <span style={{
                      fontSize: 10, padding: '2px 7px', borderRadius: 4,
                      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                      color: '#8c928b', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500,
                    }}>{goal.category}</span>
                  </div>
                  <p style={{
                    fontSize: 13, color: '#8c928b', lineHeight: 1.5,
                    display: '-webkit-box', WebkitLineClamp: isExpanded ? 10 : 1,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>{goal.description}</p>
                </div>

                {/* % + collapse */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span style={{
                    fontSize: 16, fontWeight: 700, color: pct === 100 ? '#b0ceb2' : '#8ba88e',
                    fontFamily: 'monospace',
                  }}>{pct}%</span>
                  {isExpanded && (
                    <button
                      onClick={e => { e.stopPropagation(); setExpandedId(null); }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 2 }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>expand_less</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Progress */}
              <div className="progress-bar" style={{ marginBottom: isExpanded ? 20 : 0 }}>
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>

              {/* Meta chips */}
              {!isExpanded && (
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <span className="tag-pill">
                    <span className="material-symbols-outlined" style={{ fontSize: 12 }}>calendar_today</span>
                    {goal.dueDate}
                  </span>
                  <span className="tag-pill">
                    {goal.subtasks.filter(t => t.completed).length}/{goal.subtasks.length} done
                  </span>
                </div>
              )}

              {/* Expanded subtasks */}
              {isExpanded && (
                <div className="animate-fade-in" onClick={e => e.stopPropagation()}>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 16 }}>
                    {goal.subtasks.length === 0 ? (
                      <p style={{ fontSize: 12, color: '#6b7280', fontStyle: 'italic', padding: '8px 0' }}>
                        No subtasks yet. Add one below.
                      </p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 12 }}>
                        {goal.subtasks.map(task => (
                          <SubtaskRow key={task.id} task={task} onToggle={() => toggleSubtask(goal.id, task.id)} />
                        ))}
                      </div>
                    )}

                    {/* Add subtask */}
                    <form onSubmit={e => submitSubtask(goal.id, e)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.05)' }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#424842' }}>add</span>
                      <input
                        placeholder="Add subtask…"
                        value={subtaskInputs[goal.id] ?? ''}
                        onChange={e => setSubtaskInputs(p => ({ ...p, [goal.id]: e.target.value }))}
                        style={{ flex: 1, fontSize: 13, color: '#d1d5db', border: 'none', background: 'transparent' }}
                      />
                      {subtaskInputs[goal.id]?.trim() && (
                        <button type="submit" style={{
                          fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 4,
                          background: 'rgba(176,206,178,0.1)', border: '1px solid rgba(176,206,178,0.25)',
                          color: '#b0ceb2', cursor: 'pointer', fontFamily: 'inherit',
                        }}>Add</button>
                      )}
                    </form>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Zen quote ── */}
      <div style={{
        marginTop: 48, padding: '40px 32px', borderRadius: 12,
        background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.06,
          backgroundImage: 'radial-gradient(#8BA88E 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />
        <div style={{ position: 'relative' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 28, color: '#b0ceb2', marginBottom: 12, display: 'block' }}>
            format_quote
          </span>
          <blockquote style={{
            fontFamily: '"Newsreader",serif', fontStyle: 'italic',
            fontSize: 18, color: '#d1d5db', lineHeight: 1.7, marginBottom: 16,
          }}>
            "The way to do is to be."
          </blockquote>
          <cite style={{ fontSize: 11, color: '#8c928b', letterSpacing: '0.1em', textTransform: 'uppercase', fontStyle: 'normal', fontWeight: 600 }}>
            — Lao Tzu
          </cite>
        </div>
      </div>

      {/* ── Add goal button / form ── */}
      <div style={{ marginTop: 32 }}>
        {!showGoalForm ? (
          <button
            onClick={() => setShowGoalForm(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 14, width: '100%',
              padding: '16px 20px', borderRadius: 10,
              border: '1px dashed rgba(176,206,178,0.2)', background: 'transparent',
              cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
            }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(176,206,178,0.5)'}
            onMouseOut={e  => e.currentTarget.style.borderColor = 'rgba(176,206,178,0.2)'}
          >
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(176,206,178,0.1)', border: '1px solid rgba(176,206,178,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#b0ceb2' }}>add</span>
            </div>
            <div style={{ textAlign: 'left' }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#8ba88e', marginBottom: 2 }}>Establish New Strategic Goal</p>
              <p style={{ fontSize: 12, color: '#6b7280' }}>Define a core objective for this cycle</p>
            </div>
          </button>
        ) : (
          <form className="animate-fade-in card" style={{ padding: 24 }} onSubmit={submitGoal}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: '#e2e2e5' }}>New Strategic Goal</h3>
              <button type="button" onClick={() => setShowGoalForm(false)}
                style={{ background: 'none', border: 'none', color: '#8c928b', cursor: 'pointer', fontSize: 13 }}>
                Cancel
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Field label="Goal title" required>
                <input required value={newTitle} onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Q4 Revenue Strategy" style={inputStyle} />
              </Field>
              <Field label="Objective">
                <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)}
                  placeholder="What does success look like?" rows={2}
                  style={{ ...inputStyle, resize: 'none' }} />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Category">
                  <input value={newCat} onChange={e => setNewCat(e.target.value)}
                    placeholder="e.g. Strategy, Health" style={inputStyle} />
                </Field>
                <Field label=" ">
                  <button type="submit" style={{
                    width: '100%', padding: '10px', background: '#b0ceb2', color: '#1c3622',
                    border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 700,
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}>Create Goal</button>
                </Field>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function SubtaskRow({ task, onToggle }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onToggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 10px', borderRadius: 6, cursor: 'pointer',
        background: hovered ? 'rgba(255,255,255,0.03)' : 'transparent',
        transition: 'background 0.15s',
      }}
    >
      <div className={`task-check ${task.completed ? 'done' : ''}`}>
        {task.completed && (
          <span className="material-symbols-outlined" style={{ fontSize: 11, color: '#b0ceb2', fontVariationSettings: "'FILL' 1" }}>check</span>
        )}
      </div>
      <span style={{
        flex: 1, fontSize: 13, color: task.completed ? '#6b7280' : '#d1d5db',
        textDecoration: task.completed ? 'line-through' : 'none', textDecorationColor: '#424842',
      }}>{task.title}</span>
      {task.priority && (
        <span style={{
          fontSize: 10, padding: '2px 6px', borderRadius: 4,
          background: 'rgba(237,185,195,0.1)', color: '#edb9c3',
          border: '1px solid rgba(237,185,195,0.2)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>{task.priority}</span>
      )}
      {!task.priority && task.tag && (
        <span className="tag-pill">{task.tag}</span>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', display: 'block', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '9px 12px', fontSize: 13, color: '#d1d5db',
  background: '#121416', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 6, fontFamily: 'inherit',
};
