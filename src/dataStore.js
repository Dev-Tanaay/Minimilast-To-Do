const STORAGE_KEY = 'zs_global';

export function nowTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}|${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function readStore() {
  if (typeof window !== 'undefined' && window.electronAPI) {
    try {
      const data = window.electronAPI.readStore();
      return typeof data === 'object' && data !== null ? data : {};
    } catch (err) {
      console.error('Failed to read native store:', err);
      return {};
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function writeStore(data) {
  if (typeof window !== 'undefined' && window.electronAPI) {
    try {
      window.electronAPI.writeStore(data);
      return;
    } catch (err) {
      console.error('Failed to write native store:', err);
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function addDocument(data, name) {
  if (!name || data[name]) return data;
  return {
    ...data,
    [name]: {
      time_stamp: nowTimestamp(),
      content: '',
      subtasks: {},
    },
  };
}

export function deleteDocument(data, name) {
  const next = { ...data };
  delete next[name];
  return next;
}

export function updateDocContent(data, name, content) {
  if (!data[name]) return data;
  return {
    ...data,
    [name]: { ...data[name], content },
  };
}

export function renameDocument(data, oldName, newName) {
  if (!data[oldName] || !newName || oldName === newName) return data;
  const next = {};
  for (const key of Object.keys(data)) {
    if (key === oldName) {
      next[newName] = { ...data[oldName] };
    } else {
      next[key] = data[key];
    }
  }
  return next;
}

export function addTask(data, docName, taskTitle) {
  if (!taskTitle) return data;
  const taskId = `st-${Date.now()}`;
  const taskEntry = {
    tasks: taskTitle,
    checked: false,
    start_time: nowTimestamp(),
    end_time: null,
  };

  if (docName === 'Custom') {
    const custom = data['Custom'] || {};
    return {
      ...data,
      Custom: { ...custom, [taskId]: taskEntry },
    };
  }

  if (!data[docName]) return data;
  return {
    ...data,
    [docName]: {
      ...data[docName],
      subtasks: { ...data[docName].subtasks, [taskId]: taskEntry },
    },
  };
}

export function toggleTask(data, docName, taskId) {
  if (docName === 'Custom') {
    const custom = data['Custom'];
    if (!custom || !custom[taskId]) return data;
    const task = custom[taskId];
    const nextChecked = !task.checked;
    return {
      ...data,
      Custom: {
        ...custom,
        [taskId]: {
          ...task,
          checked: nextChecked,
          end_time: nextChecked ? nowTimestamp() : null,
        },
      },
    };
  }

  if (!data[docName] || !data[docName].subtasks || !data[docName].subtasks[taskId]) return data;
  const task = data[docName].subtasks[taskId];
  const nextChecked = !task.checked;
  return {
    ...data,
    [docName]: {
      ...data[docName],
      subtasks: {
        ...data[docName].subtasks,
        [taskId]: {
          ...task,
          checked: nextChecked,
          end_time: nextChecked ? nowTimestamp() : null,
        },
      },
    },
  };
}

export function deleteTask(data, docName, taskId) {
  if (docName === 'Custom') {
    const custom = { ...data['Custom'] };
    delete custom[taskId];
    return { ...data, Custom: custom };
  }

  if (!data[docName]) return data;
  const subtasks = { ...data[docName].subtasks };
  delete subtasks[taskId];
  return {
    ...data,
    [docName]: { ...data[docName], subtasks },
  };
}

export function getHistory(data, filterDoc = 'all') {
  const results = [];

  for (const [docName, docValue] of Object.entries(data)) {
    if (filterDoc !== 'all' && docName !== filterDoc) continue;

    if (docName === 'Custom') {
      for (const [taskId, task] of Object.entries(docValue)) {
        if (typeof task !== 'object' || !task.tasks) continue;
        results.push({
          id: taskId,
          title: task.tasks,
          tag: 'Custom',
          start_time: task.start_time,
          end_time: task.end_time,
          checked: task.checked,
          learning: task.learning || '',
          docName: 'Custom',
        });
      }
    } else if (docValue && docValue.subtasks) {
      for (const [taskId, task] of Object.entries(docValue.subtasks)) {
        results.push({
          id: taskId,
          title: task.tasks,
          tag: docName,
          start_time: task.start_time,
          end_time: task.end_time,
          checked: task.checked,
          learning: task.learning || '',
          docName,
        });
      }
    }
  }

  results.sort((a, b) => {
    const timeA = a.end_time || a.start_time || '';
    const timeB = b.end_time || b.start_time || '';
    return timeB.localeCompare(timeA);
  });

  return results;
}

export function getDocNames(data) {
  return Object.keys(data).filter(k => k !== 'Custom');
}

export function getDocTasks(data, docName) {
  if (docName === 'Custom') {
    const custom = data['Custom'] || {};
    return Object.entries(custom)
      .filter(([, v]) => typeof v === 'object' && v.tasks)
      .map(([id, t]) => ({
        id,
        title: t.tasks,
        completed: t.checked,
        createdAt: t.start_time,
        completedAt: t.end_time,
        learning: t.learning || '',
      }));
  }
  if (!data[docName] || !data[docName].subtasks) return [];
  return Object.entries(data[docName].subtasks)
    .filter(([, v]) => typeof v === 'object' && v.tasks)
    .map(([id, t]) => ({
      id,
      title: t.tasks,
      completed: t.checked,
      createdAt: t.start_time,
      completedAt: t.end_time,
      learning: t.learning || '',
    }));
}

export function updateTaskLearning(data, docName, taskId, learning) {
  if (docName === 'Custom') {
    const custom = data['Custom'];
    if (!custom || !custom[taskId]) return data;
    const task = custom[taskId];
    return {
      ...data,
      Custom: {
        ...custom,
        [taskId]: {
          ...task,
          learning,
        },
      },
    };
  }

  if (!data[docName] || !data[docName].subtasks || !data[docName].subtasks[taskId]) return data;
  const task = data[docName].subtasks[taskId];
  return {
    ...data,
    [docName]: {
      ...data[docName],
      subtasks: {
        ...data[docName].subtasks,
        [taskId]: {
          ...task,
          learning,
        },
      },
    },
  };
}

export function getExportData(data) {
  return JSON.stringify(data, null, 2);
}
