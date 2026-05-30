import React, { useState, useRef } from 'react';

const S = {
  page:       { maxWidth: 720, margin: '0 auto', padding: '40px 48px 80px' },
  sectionGap: { marginBottom: 48 },
  label:      { fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#b0ceb2' },
  h2:         { fontSize: 18, fontWeight: 600, color: '#e2e2e5', lineHeight: 1.3 },
  meta:       { fontSize: 12, color: '#8c928b', fontFamily: 'monospace' },
  divider:    { height: 1, background: 'rgba(255,255,255,0.05)', margin: '0 0 20px' },
};

export default function DailyView({ goals, toggleSubtask, calcProgress, addSubtask, remaining, flowHours, setFlowHours }) {
  const [taskText, setTaskText]     = useState('');
  const [goalId,   setGoalId]       = useState(() => goals[0]?.id ?? '');
  const inputRef                    = useRef(null);

  const handleSubmit = e => {
    e.preventDefault();
    if (!taskText.trim() || !goalId) return;
    const now = new Date();
    addSubtask(goalId, taskText.trim(), 'Daily', now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setTaskText('');
  };

  const activeGoals = goals.filter(g => g.subtasks?.length > 0);

  return (
    <div style={S.page}>

      {/* ── Quick-add input ── */}
      <section style={S.sectionGap}>
        <form onSubmit={handleSubmit}>
          <div className="zen-input-wrap" style={{ borderBottom: '1px solid #424842' }}>
            <input
              ref={inputRef}
              value={taskText}
              onChange={e => setTaskText(e.target.value)}
              placeholder="What needs to be done today?"
              style={{
                width: '100%', border: 'none', background: 'transparent',
                fontSize: 22, fontWeight: 300, color: '#e2e2e5', padding: '14px 0',
                letterSpacing: '-0.01em',
              }}
            />
          </div>

          {/* Goal selector — appears when typing */}
          {taskText.trim() && goals.length > 0 && (
            <div className="animate-fade-in" style={{
              display: 'flex', alignItems: 'center', gap: 12,
              marginTop: 12, padding: '10px 14px',
              background: 'rgba(255,255,255,0.03)', borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <span style={{ fontSize: 12, color: '#8c928b' }}>Link to →</span>
              <select
                value={goalId}
                onChange={e => setGoalId(e.target.value)}
                style={{
                  flex: 1, background: '#1a1c1e', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 6, padding: '4px 8px', fontSize: 12, color: '#d1d5db',
                  cursor: 'pointer',
                }}
              >
                {goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
              </select>
              <button type="submit" style={{
                padding: '5px 14px', background: '#b0ceb2', color: '#1c3622',
                border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
                Add
              </button>
            </div>
          )}
        </form>
      </section>

      {/* ── Task groups ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        {activeGoals.length === 0 ? (
          <EmptyState
            icon="inbox"
            text="No tasks yet. Add your first task above or create a strategic goal."
          />
        ) : (
          activeGoals.map(goal => (
            <GoalSection key={goal.id} goal={goal} progress={calcProgress(goal)} toggleSubtask={toggleSubtask} />
          ))
        )}

        {/* ── Stats bento ── */}
        {activeGoals.length > 0 && (
          <>
            <div className="divider" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <FlowCard flowHours={flowHours} setFlowHours={setFlowHours} />
              <TasksLeftCard remaining={remaining} />
            </div>

            {/* ── Zen Quote ── */}
            <div style={{ padding: '32px 0', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{
                fontFamily: '"Newsreader", serif', fontStyle: 'italic',
                fontSize: 16, lineHeight: 1.8, color: 'rgba(194,200,192,0.55)',
                maxWidth: 480, margin: '0 auto',
              }}>
                "The ability to perform deep work is becoming increasingly rare at exactly the same time it is becoming increasingly valuable."
              </p>
              <p style={{ fontSize: 10, color: '#8c928b', marginTop: 16, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
                — Cal Newport
              </p>
            </div>
          </>
        )}
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => inputRef.current?.focus()} title="Quick-add task">
        <span className="material-symbols-outlined" style={{ fontSize: 22, fontVariationSettings: "'wght' 500" }}>add</span>
      </button>
    </div>
  );
}

function GoalSection({ goal, progress, toggleSubtask }) {
  const icons = ['stars', 'flag', 'fitness_center', 'bolt', 'explore'];
  const idx   = parseInt(goal.id.split('-')[1] ?? 0, 10) - 1;

  return (
    <section className="stagger">
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14 }}>
        <span style={S.label}>{goal.category}</span>
        <h2 style={S.h2}>{goal.title}</h2>
        <span style={{ ...S.meta, marginLeft: 'auto' }}>{progress}%</span>
      </div>

      {/* Progress bar */}
      <div className="progress-bar" style={{ marginBottom: 14 }}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Subtask list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {goal.subtasks.map(task => (
          <TaskRow key={task.id} task={task} onToggle={() => toggleSubtask(goal.id, task.id)} />
        ))}
      </div>
    </section>
  );
}

function TaskRow({ task, onToggle }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onToggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 14px', borderRadius: 6, cursor: 'pointer',
        background: hovered ? 'rgba(255,255,255,0.03)' : 'transparent',
        border: `1px solid ${hovered ? 'rgba(176,206,178,0.2)' : 'transparent'}`,
        transition: 'all 0.15s ease',
      }}
    >
      {/* Checkbox */}
      <div className={`task-check ${task.completed ? 'done' : ''}`}
        style={{ borderColor: task.completed ? '#b0ceb2' : hovered ? 'rgba(176,206,178,0.5)' : '#424842' }}
      >
        {task.completed && (
          <span className="material-symbols-outlined" style={{ fontSize: 12, color: '#b0ceb2', fontVariationSettings: "'FILL' 1, 'wght' 500" }}>check</span>
        )}
        {!task.completed && hovered && (
          <span className="material-symbols-outlined" style={{ fontSize: 12, color: 'rgba(176,206,178,0.4)', fontVariationSettings: "'FILL' 0" }}>check</span>
        )}
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 14, fontWeight: 500, lineHeight: 1.4,
          color: task.completed ? '#6b7280' : '#d1d5db',
          textDecoration: task.completed ? 'line-through' : 'none',
          textDecorationColor: '#424842',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {task.title}
        </p>
        {(task.time || task.tag) && (
          <div style={{ display: 'flex', gap: 12, marginTop: 3 }}>
            {task.time && <MetaChip icon="schedule" text={task.time} />}
            {task.tag  && <MetaChip icon="label"    text={task.tag}  />}
          </div>
        )}
      </div>

      {/* Priority badge */}
      {task.priority && (
        <span style={{
          fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
          padding: '2px 7px', borderRadius: 4,
          background: 'rgba(237,185,195,0.12)', color: '#edb9c3',
          border: '1px solid rgba(237,185,195,0.2)', flexShrink: 0,
        }}>
          {task.priority}
        </span>
      )}
    </div>
  );
}

function MetaChip({ icon, text }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#6b7280' }}>
      <span className="material-symbols-outlined" style={{ fontSize: 13 }}>{icon}</span>
      {text}
    </span>
  );
}

function FlowCard({ flowHours, setFlowHours }) {
  const pct = Math.min(100, (flowHours / 8) * 100);
  return (
    <div className="card" style={{ padding: 20 }}>
      <p style={{ fontSize: 10, color: '#8c928b', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 12 }}>
        Flow State
      </p>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
        <p style={{ fontSize: 32, fontWeight: 600, color: '#e2e2e5', lineHeight: 1 }}>
          {flowHours}
          <span style={{ fontSize: 14, color: '#8c928b', fontFamily: '"Newsreader",serif', fontStyle: 'italic', marginLeft: 4 }}>hrs</span>
        </p>
        <div style={{ display: 'flex', gap: 4 }}>
          {[[-0.5, '−'], [+0.5, '+']].map(([delta, label]) => (
            <button key={label} onClick={() => setFlowHours(h => Math.min(24, Math.max(0, h + delta)))}
              style={{
                width: 26, height: 26, borderRadius: 6, border: '1px solid rgba(255,255,255,0.1)',
                background: '#23272A', color: '#d1d5db', cursor: 'pointer', fontSize: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit',
              }}
            >{label}</button>
          ))}
        </div>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p style={{ fontSize: 10, color: '#6b7280', marginTop: 8 }}>Target: 8 hrs / day</p>
    </div>
  );
}

function TasksLeftCard({ remaining }) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <p style={{ fontSize: 10, color: '#8c928b', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 12 }}>
        Tasks Remaining
      </p>
      <p style={{ fontSize: 48, fontWeight: 700, color: remaining === 0 ? '#b0ceb2' : '#e2e2e5', lineHeight: 1, marginBottom: 12 }}>
        {remaining}
      </p>
      <p style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>
        {remaining === 0
          ? '✓ All tasks complete. Well done.'
          : 'Keep going, one task at a time.'}
      </p>
    </div>
  );
}

function EmptyState({ icon, text }) {
  return (
    <div style={{
      textAlign: 'center', padding: '48px 32px',
      border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 12,
    }}>
      <span className="material-symbols-outlined" style={{ fontSize: 36, color: '#424842', display: 'block', marginBottom: 12 }}>{icon}</span>
      <p style={{ fontFamily: '"Newsreader",serif', fontStyle: 'italic', fontSize: 15, color: '#8c928b', lineHeight: 1.6 }}>{text}</p>
    </div>
  );
}
