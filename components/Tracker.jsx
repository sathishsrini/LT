'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Icon } from './ui.jsx';
import { PopupProvider, usePopup } from './Popup.jsx';
import FormDialog from './FormDialog.jsx';
import { Dashboard, DailyLog, Resources, Tests, TopicDetail, Topics } from './pages.jsx';
import {
  CONF, NAV, newId, normalize, RES_TYPES, STATUS, TEST_TYPES, today, topicOptions,
} from '@/lib/data.js';

const NAV_LABELS = { dashboard: 'Dashboard', resources: 'Resource Hub', log: 'Daily Log', topics: 'Topics', tests: 'Tests & Revision' };
const MOBILE_LABELS = { dashboard: 'Dash', resources: 'Resources', log: 'Log', topics: 'Topics', tests: 'Tests' };
const COLLECTION_LABELS = { resources: 'resource', logs: 'log', tasks: 'task', tests: 'test' };

function Tracker({ initialData }) {
  return (
    <PopupProvider>
      <Workspace initialData={initialData} />
    </PopupProvider>
  );
}

function Workspace({ initialData }) {
  const popup = usePopup();
  const [data, setData] = useState(initialData);
  const dataRef = useRef(initialData);
  const [page, setPage] = useState('dashboard');
  const [topicId, setTopicId] = useState(null);
  const [filters, setFilters] = useState({ topicQ: '', topicSubject: '', topicStatus: '', resQ: '', resType: '', resStatus: '' });
  const [form, setForm] = useState(null);
  const [saveState, setSaveState] = useState('idle');
  const [dbOnline, setDbOnline] = useState(true);
  const [sideDate] = useState(() => new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }));

  useEffect(() => {
    let active = true;
    fetch('/api/data').then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Database unavailable');
      if (active) { setData(normalize(json.data)); dataRef.current = normalize(json.data); setDbOnline(true); }
    }).catch((err) => {
      if (active) { setDbOnline(false); popup.toast(`Database unavailable — using local data (${err.message})`); }
    });
    return () => { active = false; };
  }, [popup.toast]);

  useEffect(() => {
    const warn = (e) => { if (saveState === 'error') { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveState]);

  const commit = useCallback((updater) => {
    const next = updater(dataRef.current);
    dataRef.current = next;
    setData(next);
    setSaveState('saving');
    fetch('/api/data', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Save failed');
        setSaveState('saved');
        setDbOnline(true);
      })
      .catch((err) => {
        setSaveState('error');
        setDbOnline(false);
        popup.toast(`Save failed: ${err.message}`);
      });
  }, [popup.toast]);

  const go = useCallback((p, id = null) => { setPage(NAV.includes(p) ? p : 'dashboard'); setTopicId(id || null); window.scrollTo(0, 0); }, []);
  const byId = useCallback((id) => dataRef.current.topics.find((t) => t.id === id) || null, []);
  const requireTopic = useCallback(() => {
    if (dataRef.current.topics.length) return true;
    popup.alert('Add a topic first', 'Create a topic before adding resources, logs or tests.');
    return false;
  }, [popup.alert]);

  const openForm = useCallback((title, fields, initial, onSave, onDelete = null) => {
    setForm({ title, fields, initial, onSave, onDelete });
  }, []);
  const closeForm = useCallback(() => setForm(null), []);

  const editGoal = useCallback(() => openForm('Edit goal', [
    { name: 'title', label: 'Goal title', required: true },
    { name: 'deadline', label: 'Deadline', type: 'date' },
    { name: 'weeklyHoursTarget', label: 'Weekly hours target', type: 'number', min: 0, step: '0.5', required: true },
  ], dataRef.current.goal, (v) => commit((d) => ({
    ...d, goal: { title: v.title, deadline: v.deadline, weeklyHoursTarget: Math.max(0, Number(v.weeklyHoursTarget) || 0) },
  }))), [openForm, commit]);

  const editTopic = useCallback((id) => {
    const t = id ? byId(id) : null;
    openForm(t ? 'Edit topic' : 'Add topic', [
      { name: 'subject', label: 'Subject', required: true },
      { name: 'title', label: 'Title', required: true },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
      { name: 'confidence', label: 'Confidence', type: 'select', options: CONF },
      { name: 'nextReview', label: 'Next review date', type: 'date' },
    ], t || { status: 'not-started', confidence: '3' }, (v) => commit((d) => {
      if (t) {
        return { ...d, topics: d.topics.map((x) => x.id === t.id ? { ...x, subject: v.subject, title: v.title, status: v.status, confidence: Number(v.confidence), nextReview: v.nextReview } : x) };
      }
      return { ...d, topics: [...d.topics, { id: newId(), subject: v.subject, title: v.title, status: v.status, resources: [], logs: [], keyPoints: [], doubts: [], tasks: [], tests: [], confidence: Number(v.confidence), nextReview: v.nextReview }] };
    }), t ? () => popup.confirmDelete(`Delete ${t.title} and all its data?`, () => {
      commit((d) => ({ ...d, topics: d.topics.filter((x) => x.id !== t.id) }));
      setTopicId(null);
      closeForm();
    }) : null);
  }, [byId, openForm, commit, popup.confirmDelete, closeForm]);

  const editItem = useCallback((field, tid, idx, title, fields, initial, extra = {}) => {
    const t = tid ? byId(tid) : null;
    const cur = t && idx != null ? t[field][idx] : null;
    if (!t && !dataRef.current.topics.length && !extra.noTopicRequired) {
      requireTopic();
      return;
    }
    const baseFields = extra.noTopicRequired ? [] : [{ name: 'topicId', label: 'Topic', type: 'select', options: topicOptions(dataRef.current), required: true }];
    openForm(cur ? `Edit ${title}` : `Add ${title}`, [...baseFields, ...fields],
      cur ? { ...cur, topicId: t.id } : { ...initial, ...(tid ? { topicId: tid } : { topicId: dataRef.current.topics[0]?.id || '' }) },
      (v) => commit((d) => {
        const target = d.topics.find((x) => x.id === v.topicId);
        if (!target) return d;
        const obj = extra.build(v);
        return { ...d, topics: d.topics.map((x) => {
          if (x.id === target.id) {
            const arr = [...x[field]];
            if (cur && x.id === t.id) arr[idx] = obj; else arr.push(obj);
            return { ...x, [field]: arr };
          }
          if (cur && x.id === t.id) return { ...x, [field]: x[field].filter((_, i) => i !== idx) };
          return x;
        }) };
      }),
      cur ? () => popup.confirmDelete(`Delete this ${title}?`, () => {
        commit((d) => ({ ...d, topics: d.topics.map((x) => x.id === t.id ? { ...x, [field]: x[field].filter((_, i) => i !== idx) } : x) }));
        closeForm();
      }) : null);
  }, [byId, requireTopic, openForm, commit, popup.confirmDelete, closeForm]);

  const delItem = useCallback((field, tid, idx) => {
    popup.confirmDelete(`Delete this ${COLLECTION_LABELS[field]}?`, () => {
      commit((d) => ({ ...d, topics: d.topics.map((x) => x.id === tid ? { ...x, [field]: x[field].filter((_, i) => i !== idx) } : x) }));
    });
  }, [popup.confirmDelete, commit]);

  const actions = useMemo(() => ({
    go, editGoal, editTopic,
    deleteTopic: (t) => popup.confirmDelete(`Delete ${t.title} and all its data?`, () => {
      commit((d) => ({ ...d, topics: d.topics.filter((x) => x.id !== t.id) }));
      setTopicId(null);
    }),
    editResource: (tid, idx) => editItem('resources', tid, idx, 'resource', [
      { name: 'title', label: 'Title', required: true },
      { name: 'type', label: 'Type', type: 'select', options: RES_TYPES },
      { name: 'link', label: 'Link (https:// or files/...)', placeholder: 'https://... or files/notes.pdf' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
    ], { type: 'video', status: 'not-started' }, { build: (v) => ({ title: v.title, type: v.type, link: v.link, status: v.status }) }),
    editLog: (tid, idx) => editItem('logs', tid, idx, 'log', [
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'minutes', label: 'Minutes', type: 'number', min: 0, step: '1', required: true },
      { name: 'lesson', label: 'Lesson', required: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'nextAction', label: 'Next action' },
    ], { date: today(), minutes: 30 }, { build: (v) => ({ date: v.date, minutes: Math.max(0, Number(v.minutes) || 0), lesson: v.lesson, summary: v.summary, nextAction: v.nextAction }) }),
    editTask: (tid, idx) => editItem('tasks', tid, idx, 'task', [
      { name: 'title', label: 'Task', required: true },
      { name: 'done', label: 'Done', type: 'checkbox' },
    ], {}, { noTopicRequired: true, build: (v) => ({ title: v.title, done: v.done }) }),
    editTest: (tid, idx) => editItem('tests', tid, idx, 'test', [
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'task', label: 'Task', required: true },
      { name: 'type', label: 'Type', type: 'select', options: TEST_TYPES },
      { name: 'result', label: 'Result', required: true },
    ], { date: today(), type: 'quiz' }, { build: (v) => ({ date: v.date, task: v.task, type: v.type, result: v.result }) }),
    deleteResource: (tid, idx) => delItem('resources', tid, idx),
    deleteLog: (tid, idx) => delItem('logs', tid, idx),
    deleteTask: (tid, idx) => delItem('tasks', tid, idx),
    deleteTest: (tid, idx) => delItem('tests', tid, idx),
    toggleTask: (tid, idx, done) => commit((d) => ({ ...d, topics: d.topics.map((t) => t.id === tid ? { ...t, tasks: t.tasks.map((x, i) => i === idx ? { ...x, done } : x) } : t) })),
    addKeyPoint: (tid, value) => commit((d) => ({ ...d, topics: d.topics.map((t) => t.id === tid ? { ...t, keyPoints: [...t.keyPoints, value] } : t) })),
    removeKeyPoint: (tid, idx) => commit((d) => ({ ...d, topics: d.topics.map((t) => t.id === tid ? { ...t, keyPoints: t.keyPoints.filter((_, i) => i !== idx) } : t) })),
    addDoubt: (tid, value) => commit((d) => ({ ...d, topics: d.topics.map((t) => t.id === tid ? { ...t, doubts: [...t.doubts, value] } : t) })),
    removeDoubt: (tid, idx) => commit((d) => ({ ...d, topics: d.topics.map((t) => t.id === tid ? { ...t, doubts: t.doubts.filter((_, i) => i !== idx) } : t) })),
  }), [go, editGoal, editTopic, editItem, delItem, commit, popup.confirmDelete]);

  const counts = {
    resources: data.topics.reduce((n, t) => n + t.resources.length, 0),
    log: data.topics.reduce((n, t) => n + t.logs.length, 0),
    tests: data.topics.reduce((n, t) => n + t.tests.length, 0),
  };
  const activeTopic = topicId ? data.topics.find((t) => t.id === topicId) : null;
  const dirtyText = saveState === 'saving' ? 'Saving…' : saveState === 'error' ? 'Unsaved changes' : !dbOnline ? 'Local data only' : '';

  const downloadData = () => {
    const text = `window.LEARNING_DATA = ${JSON.stringify(data, null, 2)};\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'data.js';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    popup.toast('data.js downloaded');
  };
  const toggleTheme = () => {
    const root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('lt-theme', root.getAttribute('data-theme')); } catch (e) {}
  };

  return (
    <>
      <div className="mobile-bar">
        <div className="mobile-brand"><span className="brand-mark" style={{ width: 26, height: 26, fontSize: '.78rem' }}>LT</span><span>Learning Tracker</span></div>
        <div className="btn-row">
          <span id="dirty-mobile" className="dirty" aria-live="polite">{dirtyText}</span>
          <Button label="" sm cls="icon-only" icon="theme" onClick={toggleTheme} aria-label="Toggle theme" id="theme-mobile" />
          <Button label="Download data.js" sm cls="primary" onClick={downloadData} id="download-mobile" />
        </div>
      </div>
      <div className="app">
        <aside className="sidebar">
          <div className="brand">
            <span className="brand-mark">LT</span>
            <div><div className="brand-name">Learning Tracker</div><div className="brand-date" id="side-date">{sideDate}</div></div>
          </div>
          <div>
            <div className="eyebrow nav-label">Workspace</div>
            <nav className="nav" id="side-nav" aria-label="Main navigation">
              {NAV.map((p) => (
                <button type="button" key={p} data-page={p} aria-current={page === p ? 'page' : undefined} onClick={() => go(p)}>
                  <Icon name={p} size={18} /><span>{NAV_LABELS[p]}</span>
                  {counts[p] != null || p === 'topics' ? <span className="nav-count">{counts[p] ?? data.topics.length}</span> : null}
                </button>
              ))}
            </nav>
          </div>
          <div className="side-foot">
            <span id="dirty-side" className="dirty" aria-live="polite">{dirtyText}</span>
            <Button label="Toggle theme" sm icon="theme" onClick={toggleTheme} id="theme-side" />
            <Button label="Download data.js" sm cls="primary" icon="download" onClick={downloadData} id="download-side" />
          </div>
        </aside>
        <main>
          {page === 'dashboard' ? <Dashboard data={data} actions={actions} /> : null}
          {page === 'resources' ? <Resources data={data} actions={actions} filters={filters} setFilters={setFilters} /> : null}
          {page === 'log' ? <DailyLog data={data} actions={actions} /> : null}
          {page === 'tests' ? <Tests data={data} actions={actions} /> : null}
          {page === 'topics' ? (activeTopic ? <TopicDetail topic={activeTopic} actions={actions} /> : <Topics data={data} actions={actions} filters={filters} setFilters={setFilters} />) : null}
        </main>
      </div>
      <nav className="bottom-nav" id="bottom-nav" aria-label="Main navigation">
        {NAV.map((p) => (
          <button type="button" key={p} data-page={p} aria-current={page === p ? 'page' : undefined} onClick={() => go(p)}>
            <Icon name={p} size={18} /><span>{MOBILE_LABELS[p]}</span>
          </button>
        ))}
      </nav>
      <FormDialog config={form} onSave={(v) => { form.onSave(v); closeForm(); }}
        onDelete={form?.onDelete ? () => form.onDelete() : null} onClose={closeForm} />
    </>
  );
}

export default Tracker;
