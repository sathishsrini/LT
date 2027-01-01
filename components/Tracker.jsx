'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import {
  BookOpen, Check, ChevronLeft, ChevronRight, ClipboardCheck, Clock, CloudOff, Download,
  FolderKanban, LayoutDashboard, Loader2, Menu, Moon, PanelLeftClose, PanelLeftOpen,
  Search, Sun, Upload, X,
} from 'lucide-react';
import { PopupProvider, usePopup } from './Popup.jsx';
import FormDialog from './FormDialog.jsx';
import { Dashboard, DailyLog, Resources, Tests, TopicDetail, Topics } from './pages.jsx';
import { Button } from './ui/button.jsx';
import { Skeleton } from './ui/skeleton.jsx';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip.jsx';
import { cn } from '@/lib/utils.js';
import {
  CONF, NAV, newId, normalize, RES_TYPES, STATUS, TEST_TYPES, today, topicOptions,
} from '@/lib/data.js';

const NAV_LABELS = { dashboard: 'Dashboard', resources: 'Resource Hub', log: 'Daily Log', topics: 'Topics', tests: 'Tests & Revision' };
const MOBILE_LABELS = { dashboard: 'Dash', resources: 'Resources', log: 'Log', topics: 'Topics', tests: 'Tests' };
const COLLECTION_LABELS = { resources: 'resource', logs: 'log', tasks: 'task', tests: 'test' };
const NAV_ICONS = { dashboard: LayoutDashboard, resources: BookOpen, log: Clock, topics: FolderKanban, tests: ClipboardCheck };

export default function Tracker({ initialData }) {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={200}>
        <PopupProvider>
          <Workspace initialData={initialData} />
        </PopupProvider>
      </TooltipProvider>
    </MotionConfig>
  );
}

function WorkspaceSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading workspace" role="status">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-56 rounded-xl lg:col-span-3" />
        <Skeleton className="h-56 rounded-xl lg:col-span-2" />
      </div>
    </div>
  );
}

function Workspace({ initialData }) {
  const popup = usePopup();
  const reduced = useReducedMotion();
  const [data, setData] = useState(initialData);
  const dataRef = useRef(initialData);
  const [page, setPage] = useState('dashboard');
  const [topicId, setTopicId] = useState(null);
  const [filters, setFilters] = useState({ topicQ: '', topicSubject: '', topicStatus: '', resQ: '', resType: '', resStatus: '' });
  const [form, setForm] = useState(null);
  const [saveState, setSaveState] = useState('idle');
  const [dbOnline, setDbOnline] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [quickSearch, setQuickSearch] = useState('');
  const [sideDate] = useState(() => new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }));

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('lt-sidebar') === '1');
      const t = localStorage.getItem('lt-theme');
      if (t === 'light' || t === 'dark') setTheme(t);
    } catch (e) {}
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/data').then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Database unavailable');
      if (active) {
        const next = normalize(json.data);
        setData(next);
        dataRef.current = next;
        setDbOnline(true);
      }
    }).catch((err) => {
      if (active) {
        setDbOnline(false);
        popup.toast(`Database unavailable — using local data (${err.message})`, 'error');
      }
    }).finally(() => { if (active) setHydrated(true); });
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
        popup.toast(`Save failed: ${err.message}`, 'error');
      });
  }, [popup.toast]);

  const go = useCallback((p, id = null) => {
    setPage(NAV.includes(p) ? p : 'dashboard');
    setTopicId(id || null);
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, []);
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
  const dirtyText = saveState === 'saving' ? 'Saving…' : saveState === 'error' ? 'Unsaved changes' : !dbOnline ? 'Local data only' : 'All changes saved';
  const saveVariant = saveState === 'error' || !dbOnline ? 'warning' : saveState === 'saving' ? 'info' : 'success';
  const currentTitle = page === 'topics' && activeTopic ? activeTopic.title : NAV_LABELS[page];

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
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    setTheme(next);
    try { localStorage.setItem('lt-theme', next); } catch (e) {}
  };
  const toggleCollapsed = () => setCollapsed((c) => {
    const next = !c;
    try { localStorage.setItem('lt-sidebar', next ? '1' : '0'); } catch (e) {}
    return next;
  });
  const submitQuickSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    setFilters((p) => ({ ...p, topicQ: q, resQ: q }));
    go('topics');
  };

  const navButton = (p, compact = false) => {
    const Icon = NAV_ICONS[p];
    const count = counts[p] != null || p === 'topics' ? counts[p] ?? data.topics.length : null;
    return (
      <Tooltip key={p}>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-page={p}
            aria-current={page === p ? 'page' : undefined}
            aria-label={NAV_LABELS[p]}
            onClick={() => go(p)}
            className={cn(
              'group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 cursor-pointer',
              collapsed && !compact && 'justify-center px-0',
              page === p ? 'bg-primary/12 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {(!collapsed || compact) ? <span className="truncate">{NAV_LABELS[p]}</span> : null}
            {(!collapsed || compact) && count != null ? (
              <span className={cn('ml-auto rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums', page === p ? 'bg-primary/15 text-primary' : 'bg-secondary text-muted-foreground')}>
                {hydrated ? count : <Skeleton className="h-3 w-4" />}
              </span>
            ) : null}
          </button>
        </TooltipTrigger>
        {collapsed && !compact ? <TooltipContent side="right">{NAV_LABELS[p]}</TooltipContent> : null}
      </Tooltip>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col gap-5">
      <div className={cn('flex items-center gap-2.5 px-2 pt-1', collapsed && 'justify-center px-0')}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm">LT</div>
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">Learning Tracker</p>
            <p className="truncate text-[11px] text-muted-foreground" id="side-date">{sideDate}</p>
          </div>
        ) : null}
      </div>
      <nav id="side-nav" aria-label="Main navigation" className="flex flex-col gap-1">
        {!collapsed ? <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Workspace</p> : null}
        {NAV.map((p) => navButton(p))}
      </nav>
      <div className="mt-auto space-y-2 border-t border-border pt-4">
        <div id="dirty-side" aria-live="polite" className={cn('flex items-center gap-1.5 px-2 text-[11px] font-medium', saveState === 'error' || !dbOnline ? 'text-warning' : 'text-muted-foreground')}>
          {saveState === 'saving' ? <Loader2 className="h-3 w-3 animate-spin" /> : saveState === 'error' || !dbOnline ? <CloudOff className="h-3 w-3" /> : <Check className="h-3 w-3 text-success" />}
          {!collapsed ? <span>{dirtyText}</span> : null}
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size={collapsed ? 'icon' : 'default'} onClick={toggleTheme} aria-label="Toggle theme" id="theme-side" className={cn('w-full', collapsed ? 'justify-center' : 'justify-start')}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {!collapsed ? <span>Toggle theme</span> : null}
            </Button>
          </TooltipTrigger>
          {collapsed ? <TooltipContent side="right">Toggle theme</TooltipContent> : null}
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size={collapsed ? 'icon' : 'default'} onClick={downloadData} aria-label="Download data.js" id="download-side" className={cn('w-full', collapsed ? 'justify-center' : 'justify-start')}>
              <Download className="h-4 w-4" />
              {!collapsed ? <span>Download data.js</span> : null}
            </Button>
          </TooltipTrigger>
          {collapsed ? <TooltipContent side="right">Download data.js</TooltipContent> : null}
        </Tooltip>
        {!collapsed ? (
          <Button variant="ghost" size="sm" onClick={toggleCollapsed} className="w-full justify-start text-muted-foreground">
            <PanelLeftClose className="h-4 w-4" /> Collapse sidebar
          </Button>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={toggleCollapsed} aria-label="Expand sidebar" className="w-full justify-center">
                <PanelLeftOpen className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );

  const view = !hydrated ? <WorkspaceSkeleton /> : (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={page === 'topics' && activeTopic ? `topic-${activeTopic.id}` : page}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? undefined : { opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        {page === 'dashboard' ? <Dashboard data={data} actions={actions} /> : null}
        {page === 'resources' ? <Resources data={data} actions={actions} filters={filters} setFilters={setFilters} /> : null}
        {page === 'log' ? <DailyLog data={data} actions={actions} /> : null}
        {page === 'tests' ? <Tests data={data} actions={actions} /> : null}
        {page === 'topics' ? (activeTopic ? <TopicDetail topic={activeTopic} actions={actions} /> : <Topics data={data} actions={actions} filters={filters} setFilters={setFilters} />) : null}
      </motion.div>
    </AnimatePresence>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 248 }}
        transition={reduced ? { duration: 0 } : { duration: 0.2, ease: 'easeInOut' }}
        className="sticky top-0 hidden h-screen shrink-0 border-r border-border bg-card/60 px-3 py-4 backdrop-blur-sm lg:block"
      >
        {sidebarContent}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />
            <motion.aside initial={reduced ? false : { x: -280 }} animate={{ x: 0 }} exit={reduced ? undefined : { x: -280 }}
              transition={{ duration: 0.2 }} className="fixed inset-y-0 left-0 z-50 w-[264px] border-r border-border bg-card p-4 shadow-lg lg:hidden">
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-md p-1 text-muted-foreground hover:bg-accent cursor-pointer">
                <X className="h-4 w-4" />
              </button>
              <div className="[&>div:first-child]:pr-8">{sidebarContent}</div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="icon-sm" onClick={() => setMobileOpen(true)} aria-label="Open menu" className="lg:hidden">
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="hidden text-muted-foreground sm:inline">Workspace</span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/60 sm:inline" />
              <span className="truncate font-semibold">{currentTitle}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <form onSubmit={submitQuickSearch} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input type="search" value={quickSearch} onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Quick search topics…" aria-label="Quick search topics"
                className="h-8 w-52 rounded-lg border border-input bg-card pl-8 pr-3 text-xs shadow-xs outline-none transition-all focus:w-64 focus:ring-2 focus:ring-ring/40" />
            </form>
            <div id="dirty-mobile" aria-live="polite" className={cn('hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex', saveState === 'error' || !dbOnline ? 'border-warning/30 bg-warning-soft text-warning' : 'border-border bg-card text-muted-foreground')}>
              {saveState === 'saving' ? <Loader2 className="h-3 w-3 animate-spin" /> : saveState === 'error' || !dbOnline ? <CloudOff className="h-3 w-3" /> : <Check className="h-3 w-3 text-success" />}
              <span>{dirtyText}</span>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm" onClick={toggleTheme} aria-label="Toggle theme" id="theme-mobile">
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Toggle theme</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="sm" onClick={downloadData} aria-label="Download data.js" id="download-mobile">
                  <Download className="h-3.5 w-3.5" /><span className="hidden sm:inline">Export</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download data.js</TooltipContent>
            </Tooltip>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:pb-10">
          {view}
        </main>
      </div>

      <nav id="bottom-nav" aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        {NAV.map((p) => {
          const Icon = NAV_ICONS[p];
          return (
            <button key={p} type="button" data-page={p} aria-label={NAV_LABELS[p]} aria-current={page === p ? 'page' : undefined}
              onClick={() => go(p)}
              className={cn('flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors cursor-pointer', page === p ? 'text-primary' : 'text-muted-foreground')}>
              <Icon className="h-[18px] w-[18px]" /><span>{MOBILE_LABELS[p]}</span>
            </button>
          );
        })}
      </nav>
      <FormDialog config={form} onSave={(v) => { form.onSave(v); closeForm(); }}
        onDelete={form?.onDelete ? () => form.onDelete() : null} onClose={closeForm} />
    </div>
  );
}
