import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import TasksGoals from './views/TasksGoals';
import Documents from './views/Documents';
import HistoryExport from './views/HistoryExport';
import {
  readStore, writeStore,
  addDocument, deleteDocument, updateDocContent, renameDocument,
  addTask, toggleTask, deleteTask, updateTaskLearning,
  getHistory, getDocNames, getDocTasks,
  getExportData, nowTimestamp,
} from './dataStore';

const formatTimestamp = (ts) => {
  if (!ts) return '';
  const parts = ts.split('|');
  if (parts.length === 2) {
    const [datePart, timePart] = parts;
    const d = new Date(`${datePart}T${timePart}`);
    if (!isNaN(d.getTime())) {
      const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const weekday = weekdays[d.getDay()];
      const day = String(d.getDate()).padStart(2, '0');
      const year = d.getFullYear();
      const hour = String(d.getHours()).padStart(2, '0');
      const minute = String(d.getMinutes()).padStart(2, '0');
      return `${weekday}-${day}-${year}:${hour}-${minute}`;
    }
  }
  const d = new Date(ts);
  if (!isNaN(d.getTime())) {
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekday = weekdays[d.getDay()];
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    const hour = String(d.getHours()).padStart(2, '0');
    const minute = String(d.getMinutes()).padStart(2, '0');
    return `${weekday}-${day}-${year}:${hour}-${minute}`;
  }
  return ts;
};

export default function App() {
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('zs_tab') || 'tasks');
  const [globalData, setGlobalData] = useState(() => readStore());
  const [focusMode, setFocusMode] = useState(false);
  const [hiddenGoals, setHiddenGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('zs_hidden_goals');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch { return new Set(); }
  });
  const [hiddenTasks, setHiddenTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('zs_hidden_tasks');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch { return new Set(); }
  });

  useEffect(() => { localStorage.setItem('zs_tab', activeTab); }, [activeTab]);
  useEffect(() => { writeStore(globalData); }, [globalData]);

  const handleAddDocument = (name) => {
    setGlobalData(prev => addDocument(prev, name));
  };

  const handleDeleteDocument = (name) => {
    setGlobalData(prev => deleteDocument(prev, name));
  };

  const handleUpdateDocContent = (name, content) => {
    setGlobalData(prev => updateDocContent(prev, name, content));
  };

  const handleRenameDocument = (oldName, newName) => {
    setGlobalData(prev => renameDocument(prev, oldName, newName));
  };

  const handleAddTask = (docName, taskTitle) => {
    setGlobalData(prev => addTask(prev, docName, taskTitle));
  };

  const handleToggleTask = (docName, taskId) => {
    setGlobalData(prev => toggleTask(prev, docName, taskId));
  };

  const handleDeleteTask = (docName, taskId) => {
    setGlobalData(prev => deleteTask(prev, docName, taskId));
  };

  const handleHideGoal = (docName) => {
    setHiddenGoals(prev => {
      const next = new Set(prev);
      next.add(docName);
      localStorage.setItem('zs_hidden_goals', JSON.stringify([...next]));
      return next;
    });
  };

  const handleUnhideGoal = (docName) => {
    setHiddenGoals(prev => {
      const next = new Set(prev);
      next.delete(docName);
      localStorage.setItem('zs_hidden_goals', JSON.stringify([...next]));
      return next;
    });
  };

  const handleHideTask = (docName, taskId) => {
    setHiddenTasks(prev => {
      const next = new Set(prev);
      next.add(taskId);
      localStorage.setItem('zs_hidden_tasks', JSON.stringify([...next]));
      return next;
    });
  };

  const handleUpdateTaskLearning = (docName, taskId, learning) => {
    setGlobalData(prev => updateTaskLearning(prev, docName, taskId, learning));
  };

  const docNames = getDocNames(globalData);

  const goals = (() => {
    const result = [];
    for (const [docName, docValue] of Object.entries(globalData)) {
      if (hiddenGoals.has(docName)) continue;
      if (docName === 'Custom') {
        let tasks = getDocTasks(globalData, 'Custom');
        tasks = tasks.filter(t => !hiddenTasks.has(t.id));
        if (tasks.length > 0) {
          result.push({
            id: 'goal-custom',
            title: 'Custom Tasks',
            description: 'Standalone tasks not linked to any document.',
            category: 'Custom',
            subtasks: tasks,
          });
        }
      } else if (docValue && docValue.subtasks && Object.keys(docValue.subtasks).length > 0) {
        let tasks = getDocTasks(globalData, docName);
        tasks = tasks.filter(t => !hiddenTasks.has(t.id));
        result.push({
          id: `goal-doc-${docName}`,
          title: docName,
          description: `Tasks linked to ${docName}`,
          category: docName,
          subtasks: tasks,
        });
      }
    }
    return result;
  })();

  const calcProgress = (goal) => {
    if (!goal.subtasks?.length) return 0;
    return Math.round((goal.subtasks.filter(t => t.completed).length / goal.subtasks.length) * 100);
  };

  const totalTasks = goals.reduce((a, g) => a + g.subtasks.length, 0);
  const doneTasks = goals.reduce((a, g) => a + g.subtasks.filter(t => t.completed).length, 0);
  const avgCompletion = goals.length ? Math.round(goals.reduce((a, g) => a + calcProgress(g), 0) / goals.length) : 0;

  const VIEW = {
    tasks:     <TasksGoals
                 goals={goals}
                 globalData={globalData}
                 toggleTask={handleToggleTask}
                 addTask={handleAddTask}
                 hideTask={handleHideTask}
                 hideGoal={handleHideGoal}
                 unhideGoal={handleUnhideGoal}
                 hiddenGoals={hiddenGoals}
                 updateTaskLearning={handleUpdateTaskLearning}
                 calcProgress={calcProgress}
                 avgCompletion={avgCompletion}
                 docNames={docNames}
               />,
    documents: <Documents
                 globalData={globalData}
                 addDocument={handleAddDocument}
                 deleteDocument={handleDeleteDocument}
                 updateDocContent={handleUpdateDocContent}
                 renameDocument={handleRenameDocument}
                 formatTimestamp={formatTimestamp}
               />,
    history:   <HistoryExport
                 globalData={globalData}
                 docNames={docNames}
                 formatTimestamp={formatTimestamp}
               />,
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
