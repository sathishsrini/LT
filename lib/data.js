export const STATUS = [
  { value: 'not-started', label: 'Not started' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
  { value: 'parked', label: 'Parked' },
];

export const RES_TYPES = [
  { value: 'video', label: 'Video' },
  { value: 'pdf', label: 'PDF' },
  { value: 'article', label: 'Article' },
  { value: 'course', label: 'Course' },
];

export const TEST_TYPES = [
  { value: 'quiz', label: 'Quiz' },
  { value: 'practice', label: 'Practice' },
  { value: 'project', label: 'Project' },
];

export const CONF = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n} / 5` }));

export const NAV = ['dashboard', 'resources', 'log', 'topics', 'tests'];

export const labelFor = (list, value) => list.find((x) => x.value === value)?.label ?? null;
export const statusLabel = (v) => labelFor(STATUS, v);
export const resLabel = (v) => labelFor(RES_TYPES, v);
export const testLabel = (v) => labelFor(TEST_TYPES, v);

export function normalize(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const goal = source.goal && typeof source.goal === 'object' ? source.goal : {};
  const topics = Array.isArray(source.topics) ? source.topics : [];
  const listOf = (v) => (Array.isArray(v) ? v : []);

  return {
    goal: {
      title: String(goal.title || source.title || ''),
      deadline: String(goal.deadline || ''),
      weeklyHoursTarget: Number(goal.weeklyHoursTarget) || 0,
    },
    topics: topics.map((t, idx) => {
      const topic = t || {};
      return {
        id: String(topic.id || `topic-${idx}`),
        subject: String(topic.subject || ''),
        title: String(topic.title || 'Untitled topic'),
        status: labelFor(STATUS, topic.status) ? topic.status : 'not-started',
        resources: listOf(topic.resources).map((r) => ({
          title: String(r?.title || ''),
          type: labelFor(RES_TYPES, r?.type) ? r.type : 'article',
          link: String(r?.link || ''),
          status: labelFor(STATUS, r?.status) ? r.status : 'not-started',
        })),
        logs: listOf(topic.logs ?? topic.log).map((l) => ({
          date: String(l?.date || ''),
          minutes: Number(l?.minutes) || 0,
          lesson: String(l?.lesson || ''),
          summary: String(l?.summary || ''),
          nextAction: String(l?.nextAction || ''),
        })),
        keyPoints: listOf(topic.keyPoints).map(String),
        doubts: listOf(topic.doubts).map(String),
        tasks: listOf(topic.tasks).map((x) => ({ title: String(x?.title || ''), done: !!x?.done })),
        tests: listOf(topic.tests).map((x) => ({
          date: String(x?.date || ''),
          task: String(x?.task || ''),
          type: labelFor(TEST_TYPES, x?.type) ? x.type : 'quiz',
          result: String(x?.result || ''),
        })),
        confidence: Math.min(5, Math.max(1, Number(topic.confidence) || 1)),
        nextReview: String(topic.nextReview || ''),
      };
    }),
  };
}

const pad = (n) => String(n).padStart(2, '0');
export const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => fmtDate(new Date());

export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
export function dayNum(s) {
  const d = parseDate(s);
  return d ? Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) : null;
}
export function addDays(s, n) {
  const d = parseDate(s);
  if (!d) return '';
  d.setDate(d.getDate() + n);
  return fmtDate(d);
}
export function weekStart(s) {
  const d = parseDate(s) || new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return fmtDate(d);
}
export function daysBetween(a, b) {
  const x = dayNum(a), y = dayNum(b);
  return x == null || y == null ? null : y - x;
}
export function prettyDate(s) {
  const d = parseDate(s);
  return d ? d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not set';
}
export function fmtMinutes(m) {
  m = Math.max(0, Math.round(Number(m) || 0));
  const h = Math.floor(m / 60), r = m % 60;
  return h ? `${h}h${r ? ` ${r}m` : ''}` : `${r}m`;
}
export function safeHref(u) {
  u = String(u || '').trim();
  if (!u || /^(javascript|data|vbscript):/i.test(u)) return null;
  if (/^(https?:|mailto:)/i.test(u)) return u;
  if (/^(\.{0,2}\/|files\/|[A-Za-z0-9._-]+(\/|$))/.test(u)) return u;
  return null;
}

export function progressOf(t) {
  const tasks = t.tasks || [];
  return tasks.length ? Math.round((tasks.filter((x) => x.done).length / tasks.length) * 100) : 0;
}
export function taskTotals(data) {
  return data.topics.reduce(
    (acc, t) => {
      acc.total += (t.tasks || []).length;
      acc.done += (t.tasks || []).filter((x) => x.done).length;
      return acc;
    },
    { done: 0, total: 0 },
  );
}
export const overallProgress = (data) => {
  const x = taskTotals(data);
  return x.total ? Math.round((x.done / x.total) * 100) : 0;
};
export function weekMinutes(data) {
  const ws = weekStart(today()), we = addDays(ws, 6);
  let total = 0;
  data.topics.forEach((t) => (t.logs || []).forEach((l) => {
    if (parseDate(l.date) && l.date >= ws && l.date <= we) total += Math.max(0, Number(l.minutes) || 0);
  }));
  return total;
}
export function streak(data) {
  const dates = {};
  data.topics.forEach((t) => (t.logs || []).forEach((l) => { if (parseDate(l.date)) dates[l.date] = true; }));
  let cur = today();
  if (!dates[cur]) {
    cur = addDays(cur, -1);
    if (!dates[cur]) return 0;
  }
  let n = 0;
  while (dates[cur]) { n++; cur = addDays(cur, -1); }
  return n;
}
export function todaysFocus(data) {
  const now = today();
  const overdue = data.topics
    .filter((t) => t.nextReview && parseDate(t.nextReview) && t.nextReview < now)
    .map((t) => ({ kind: 'Overdue review', title: `Review ${t.title}`, meta: `Due ${prettyDate(t.nextReview)}`, topicId: t.id, sort: t.nextReview }))
    .sort((a, b) => (a.sort < b.sort ? -1 : 1));
  const out = overdue.slice(0, 2);
  if (out.length < 2) {
    let latest = null;
    data.topics.forEach((tp) => (tp.logs || []).forEach((l) => {
      if (String(l.nextAction || '').trim() && parseDate(l.date) && (!latest || l.date > latest.date)) {
        latest = { topicId: tp.id, title: String(l.nextAction).trim(), meta: `${tp.title} · ${prettyDate(l.date)}` };
      }
    }));
    if (latest) out.push({ kind: 'Next action', ...latest });
  }
  return out.slice(0, 2);
}
export function lastStudied(data) {
  let best = null;
  data.topics.forEach((tp) => (tp.logs || []).forEach((l) => {
    if (parseDate(l.date) && (!best || l.date > best.log.date)) best = { topic: tp, log: l };
  }));
  return best;
}
export function dueText(s) {
  if (!s || !parseDate(s)) return 'Not set';
  const d = daysBetween(today(), s);
  if (d < 0) return `Overdue by ${Math.abs(d)} day${Math.abs(d) === 1 ? '' : 's'}`;
  if (d === 0) return 'Due today';
  return `In ${d} day${d === 1 ? '' : 's'}`;
}
export function flatten(data, field) {
  const out = [];
  data.topics.forEach((topic) => (topic[field] || []).forEach((item, idx) => out.push({ topic, item, idx })));
  return out;
}
export const allLogs = (data) => flatten(data, 'logs').sort((a, b) => (a.item.date === b.item.date ? b.idx - a.idx : a.item.date < b.item.date ? 1 : -1));
export const allResources = (data) => flatten(data, 'resources');
export const allTests = (data) => flatten(data, 'tests').sort((a, b) => (a.item.date === b.item.date ? b.idx - a.idx : a.item.date < b.item.date ? 1 : -1));
export const topicOptions = (data) => data.topics.map((t) => ({ value: t.id, label: `${t.subject ? `${t.subject} — ` : ''}${t.title}` }));
export const newId = () => `topic-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
