import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DailyView from './views/DailyView';
import TasksGoals from './views/TasksGoals';
import Documents from './views/Documents';
import HistoryExport from './views/HistoryExport';

const INITIAL_GOALS = [
  {
    id: 'goal-1',
    title: 'Redesign Brand Strategy',
    description: 'Complete redesign of the core dashboard components and user onboarding flow for the 2.0 release.',
    dueDate: 'Sep 14',
    attachment: 'PRD_v2_final.pdf',
    category: 'Q3 Strategy',
    subtasks: [
      { id: 'st-1-1', title: 'Finalize component audit for legacy UI',        completed: true,  time: null,      tag: 'Audit'          },
      { id: 'st-1-2', title: 'Review typography tokens with brand team',       completed: true,  time: null,      tag: 'Design'         },
      { id: 'st-1-3', title: 'Finalize moodboard for Q3 campaign',            completed: false, time: '10:00 AM', tag: 'Design'         },
      { id: 'st-1-4', title: 'Review client feedback on typography',           completed: false, time: '2:30 PM',  tag: 'Design'         },
      { id: 'st-1-5', title: 'Draft interactive prototyping in Figma',         completed: false, time: null,      tag: 'Design',   priority: 'High' },
      { id: 'st-1-6', title: 'Setup developer handoff documentation',          completed: false, time: null,      tag: 'Infra'          },
    ],
  },
  {
    id: 'goal-2',
    title: 'Deep Work Training',
    description: "Consolidating notes from 5 different apps into ZenSpace vault and practising Cal Newport's depth framework.",
    dueDate: 'Ongoing',
    attachment: 'Habit_Stacking.pdf',
    category: 'Reflection',
    subtasks: [
      { id: 'st-2-1', title: 'Read 20 pages of "Deep Work" by Cal Newport',   completed: false, time: null,  tag: 'Reading'  },
      { id: 'st-2-2', title: 'Consolidate notes from 5 apps into ZenSpace',   completed: false, time: null,  tag: 'Vault'    },
      { id: 'st-2-3', title: 'Onboard new collaboration tools',                completed: true,  time: null,  tag: 'Workflow' },
    ],
  },
  {
    id: 'goal-3',
    title: 'Morning Wellness Routine',
    description: 'Habit tracking for meditation, reading, and light exercise.',
    dueDate: 'Daily',
    attachment: '',
    category: 'Wellness',
    subtasks: [
      { id: 'st-3-1', title: 'Meditate for 15 minutes',      completed: true, time: '6:30 AM', tag: 'Health'     },
      { id: 'st-3-2', title: 'Journal morning reflections',   completed: true, time: '7:00 AM', tag: 'Reflection' },
      { id: 'st-3-3', title: 'Light stretching exercises',    completed: true, time: '7:20 AM', tag: 'Health'     },
    ],
  },
];

const INITIAL_HISTORY = [
  { id: 'h-1', title: 'Refactor data schema for Export Widget', tag: 'Infrastructure', time: '10:45 AM', date: 'Monday, Oct 24'   },
  { id: 'h-2', title: 'Audit CSS variables for Zen palette',    tag: 'Design System',  time: '09:20 AM', date: 'Monday, Oct 24'   },
  { id: 'h-3', title: 'Finalize project documentation',          tag: 'Admin',          time: '11:15 PM', date: 'Sunday, Oct 23'   },
  { id: 'h-4', title: 'Review quarterly progress metrics',       tag: 'Strategy',       time: '06:00 PM', date: 'Sunday, Oct 23'   },
  { id: 'h-5', title: 'Onboard new collaboration tools',         tag: 'Workflow',       time: '02:30 PM', date: 'Friday, Oct 21'   },
];

const calcProgress = (goal) => {
  if (!goal.subtasks?.length) return 0;
  return Math.round((goal.subtasks.filter(t => t.completed).length / goal.subtasks.length) * 100);
};

export default function App() {
  const [activeTab,   setActiveTab]   = useState(() => localStorage.getItem('zs_tab')    || 'daily');
  const [goals,       setGoals]       = useState(() => { try { return JSON.parse(localStorage.getItem('zs_goals')) || INITIAL_GOALS; } catch { return INITIAL_GOALS; }});
  const [history,     setHistory]     = useState(() => { try { return JSON.parse(localStorage.getItem('zs_hist'))  || INITIAL_HISTORY; } catch { return INITIAL_HISTORY; }});
  const [focusMode,   setFocusMode]   = useState(false);
  const [flowHours,   setFlowHours]   = useState(3.5);

  useEffect(() => { localStorage.setItem('zs_tab',   activeTab);             }, [activeTab]);
  useEffect(() => { localStorage.setItem('zs_goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('zs_hist',  JSON.stringify(history));}, [history]);

  const toggleSubtask = (goalId, taskId) => {
    setGoals(prev => prev.map(g => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        subtasks: g.subtasks.map(t => {
          if (t.id !== taskId) return t;
          const next = !t.completed;
          if (next) {
            const now  = new Date();
            setHistory(h => [{
              id:    `h-auto-${Date.now()}`,
              title: t.title,
              tag:   t.tag || g.category || 'Task',
              time:  now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              date:  now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' }),
            }, ...h]);
          } else {
            setHistory(h => h.filter(e => e.title !== t.title));
          }
          return { ...t, completed: next };
        }),
      };
    }));
  };

  const addGoal = (title, description = '', category = 'Personal') => {
    if (!title.trim()) return;
    setGoals(prev => [...prev, {
      id: `goal-${Date.now()}`, title, description: description || 'No description yet.',
      dueDate: 'Flexible', attachment: '', category, subtasks: [],
    }]);
  };

  const addSubtask = (goalId, title, tag = '', time = '') => {
    if (!title.trim()) return;
    setGoals(prev => prev.map(g => g.id !== goalId ? g : {
      ...g,
      subtasks: [...g.subtasks, {
        id: `st-${Date.now()}`, title, completed: false,
        tag: tag || g.category || 'Task', time: time || null,
      }],
    }));
  };

  const totalTasks     = goals.reduce((a, g) => a + g.subtasks.length, 0);
  const doneTasks      = goals.reduce((a, g) => a + g.subtasks.filter(t => t.completed).length, 0);
  const remaining      = totalTasks - doneTasks;
  const avgCompletion  = goals.length ? Math.round(goals.reduce((a, g) => a + calcProgress(g), 0) / goals.length) : 0;

  const VIEW = {
    daily:     <DailyView    goals={goals} toggleSubtask={toggleSubtask} calcProgress={calcProgress} addSubtask={addSubtask} remaining={remaining} flowHours={flowHours} setFlowHours={setFlowHours} />,
    tasks:     <TasksGoals   goals={goals} toggleSubtask={toggleSubtask} calcProgress={calcProgress} addGoal={addGoal} addSubtask={addSubtask} avgCompletion={avgCompletion} />,
    documents: <Documents    goals={goals} calcProgress={calcProgress} />,
    history:   <HistoryExport history={history} goals={goals} />,
    settings:  <Settings />,
  };

  return (
    <div className="app-shell">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} focusMode={focusMode} />

      <div className={`main-area transition-opacity duration-500 ${focusMode ? 'opacity-90' : 'opacity-100'}`}>
        <Header
          activeTab={activeTab}
          focusMode={focusMode}
          setFocusMode={setFocusMode}
          setActiveTab={setActiveTab}
        />
        <div className="view-scroll" key={activeTab}>
          <div className="animate-fade-in">
            {VIEW[activeTab] ?? <div className="p-12 text-white/40">View not found.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Settings() {
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '64px 48px' }}>
      <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#b0ceb2', marginBottom: 8 }}>
        Workspace
      </p>
      <h1 className="text-h1" style={{ color: '#e2e2e5', marginBottom: 12 }}>Settings</h1>
      <p style={{ color: '#c2c8c0', fontSize: 15, lineHeight: 1.7, fontFamily: '"Newsreader", serif', marginBottom: 40 }}>
        Manage your ZenSpace preferences. Reset restores all goals and history to the factory defaults.
      </p>
      <button
        onClick={() => { if (confirm('Reset all data to defaults?')) { localStorage.clear(); location.reload(); } }}
        style={{
          width: '100%', padding: '14px 24px', background: 'transparent',
          border: '1px solid #ffb4ab', borderRadius: 6, color: '#ffb4ab',
          fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
          transition: 'background 0.2s',
        }}
        onMouseOver={e => e.currentTarget.style.background = 'rgba(255,180,171,0.05)'}
        onMouseOut={e => e.currentTarget.style.background = 'transparent'}
      >
        Reset to Factory Defaults
      </button>
    </div>
  );
}
