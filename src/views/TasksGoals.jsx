import React, { useState } from 'react';

const GOAL_ICONS = ['stars', 'flag', 'fitness_center', 'bolt', 'explore', 'school'];

export default function TasksGoals({ goals, globalData, toggleTask, addTask, hideTask, hideGoal, unhideGoal, hiddenGoals, updateTaskLearning, calcProgress, avgCompletion, docNames }) {
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(goals[0]?.id ?? null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [subtaskInputs, setSubtaskInputs] = useState({});
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDoc, setNewTaskDoc] = useState('Custom');

  const submitTask = e => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(newTaskDoc, newTaskTitle.trim());
    unhideGoal(newTaskDoc);
    setNewTaskTitle('');
    setShowTaskForm(false);
  };

  const submitSubtask = (docName, e) => {
    e.preventDefault();
    const v = subtaskInputs[docName] ?? '';
    if (!v.trim()) return;
    addTask(docName, v.trim());
    unhideGoal(docName);
    setSubtaskInputs(p => ({ ...p, [docName]: '' }));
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

      <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

        <div style={{ marginTop: 32 }}>
          {!showTaskForm ? (
            <button
              onClick={() => setShowTaskForm(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14, width: '100%',
                padding: '16px 20px', borderRadius: 10,
                border: '1px dashed rgba(176,206,178,0.2)', background: 'transparent',
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
              }}
              onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(176,206,178,0.5)'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(176,206,178,0.2)'}
            >
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'rgba(176,206,178,0.1)', border: '1px solid rgba(176,206,178,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#b0ceb2' }}>add</span>
              </div>
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#8ba88e', marginBottom: 2 }}>Add New Task</p>
                <p style={{ fontSize: 12, color: '#6b7280' }}>Create a task linked to a document or standalone</p>
              </div>
            </button>
          ) : (
            <form className="animate-fade-in card" style={{ padding: 24 }} onSubmit={submitTask}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: '#e2e2e5' }}>New Task</h3>
                <button type="button" onClick={() => setShowTaskForm(false)}
                  style={{ background: 'none', border: 'none', color: '#8c928b', cursor: 'pointer', fontSize: 13 }}>
                  Cancel
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Field label="Task title" required>
                  <input required value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)}
                    placeholder="e.g. Review quarterly metrics" style={inputStyle} />
                </Field>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <Field label="Document">
                    <select value={newTaskDoc} onChange={e => setNewTaskDoc(e.target.value)}
                      style={{ ...inputStyle, cursor: 'pointer' }}>
                      <option value="Custom">Custom</option>
                      {docNames.map(name => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label=" ">
                    <button type="submit" style={{
                      width: '100%', padding: '10px', background: '#b0ceb2', color: '#1c3622',
                      border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 700,
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}>Create Task</button>
                  </Field>
                </div>
              </div>
            </form>
          )}
        </div>

        {filtered.map((goal, idx) => {
          const pct = calcProgress(goal);
          const isExpanded = expandedId === goal.id;
          const icon = GOAL_ICONS[idx % GOAL_ICONS.length];
          const docName = goal.category;

          return (
            <div
              key={goal.id}
              className={`card ${isExpanded ? 'active' : ''}`}
              style={{ padding: 20, cursor: isExpanded ? 'default' : 'pointer' }}
              onClick={() => !isExpanded && setExpandedId(goal.id)}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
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

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#e2e2e5' }}>{goal.title}</h3>
                    <span style={{
                      fontSize: 10, padding: '2px 7px', borderRadius: 4,
                      background: docName === 'Custom' ? 'rgba(176,206,178,0.08)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${docName === 'Custom' ? 'rgba(176,206,178,0.2)' : 'rgba(255,255,255,0.08)'}`,
                      color: docName === 'Custom' ? '#b0ceb2' : '#8c928b',
                      letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500,
                    }}>{goal.category}</span>
                  </div>
                  <p style={{
                    fontSize: 13, color: '#8c928b', lineHeight: 1.5,
                    display: '-webkit-box', WebkitLineClamp: isExpanded ? 10 : 1,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>{goal.description}</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <span style={{
                    fontSize: 16, fontWeight: 700, color: pct === 100 ? '#b0ceb2' : '#8ba88e',
                    fontFamily: 'monospace',
                    marginRight: 4,
                  }}>{pct}%</span>

                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      hideGoal(docName);
                    }}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#6b7280', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      padding: 2, transition: 'color 0.15s',
                    }}
                    onMouseOver={e => e.currentTarget.style.color = '#ef4444'}
                    onMouseOut={e => e.currentTarget.style.color = '#6b7280'}
                    title="Hide this goal from view"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                  </button>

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

              <div className="progress-bar" style={{ marginBottom: isExpanded ? 20 : 0 }}>
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>

              {!isExpanded && (
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <span className="tag-pill">
                    {goal.subtasks.filter(t => t.completed).length}/{goal.subtasks.length} done
                  </span>
                </div>
              )}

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
                          <SubtaskRow
                            key={task.id}
                            task={task}
                            onToggle={() => toggleTask(docName, task.id)}
                            onDelete={() => hideTask(docName, task.id)}
                            onUpdateLearning={(newVal) => updateTaskLearning(docName, task.id, newVal)}
                          />
                        ))}
                      </div>
                    )}
                    <form onSubmit={e => submitSubtask(docName, e)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.05)' }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#424842' }}>add</span>
                      <input
                        placeholder="Add subtask…"
                        value={subtaskInputs[docName] ?? ''}
                        onChange={e => setSubtaskInputs(p => ({ ...p, [docName]: e.target.value }))}
                        style={{ flex: 1, fontSize: 13, color: '#d1d5db', border: 'none', background: 'transparent' }}
                      />
                      {subtaskInputs[docName]?.trim() && (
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
    </div >
  );
}

function SubtaskRow({ task, onToggle, onDelete, onUpdateLearning }) {
  const [hovered, setHovered] = useState(false);
  const [learningVal, setLearningVal] = useState(task.learning || '');

  React.useEffect(() => {
    setLearningVal(task.learning || '');
  }, [task.learning]);

  const handleBlur = () => {
    if (learningVal !== task.learning) {
      onUpdateLearning(learningVal);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.target.blur();
    }
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '10px 12px',
        borderRadius: 8,
        background: hovered ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.01)',
        border: '1px solid rgba(255,255,255,0.02)',
        marginBottom: 6,
        transition: 'all 0.15s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          onClick={onToggle}
          className={`task-check ${task.completed ? 'done' : ''}`}
          style={{ cursor: 'pointer' }}
        >
          {task.completed && (
            <span className="material-symbols-outlined" style={{ fontSize: 11, color: '#b0ceb2', fontVariationSettings: "'FILL' 1" }}>check</span>
          )}
        </div>
        <span
          onClick={onToggle}
          style={{
            flex: 1, fontSize: 13, color: task.completed ? '#6b7280' : '#d1d5db',
            textDecoration: task.completed ? 'line-through' : 'none', textDecorationColor: '#424842',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >{task.title}</span>
        {hovered && (
          <button
            onClick={e => { e.stopPropagation(); onDelete(); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: '#6b7280' }}
            title="Hide task"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 26 }}>
        <span className="material-symbols-outlined" style={{ fontSize: 13, color: '#8ba88e', opacity: 0.7 }}>psychology</span>
        <input
          type="text"
          value={learningVal}
          onChange={e => setLearningVal(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder="Add key learning or takeaway…"
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            borderBottom: learningVal ? '1px solid rgba(139,168,142,0.2)' : '1px dashed rgba(255,255,255,0.1)',
            fontSize: 12,
            color: '#b0ceb2',
            fontStyle: 'italic',
            fontFamily: '"Newsreader", serif',
            padding: '2px 0',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderBottomColor = 'rgba(176,206,178,0.6)'}
        />
      </div>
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
