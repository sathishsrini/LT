'use client';

import { useState } from 'react';
import {
  AlertCircle, ArrowLeft, ArrowUpRight, BookMarked, CalendarClock, CheckCircle2, ClipboardCheck,
  Clock, ExternalLink, Flame, FolderKanban, LayoutGrid, ListTodo, PauseCircle, Pencil, Plus,
  Sparkles, Table2, Target, Trash2, TrendingUp, X,
} from 'lucide-react';
import { ConfidenceBadge, FilterBar, PageHead, RowActions, SearchField, SelectField, StatusBadge, TypeBadge } from './ui/helpers.jsx';
import { Badge } from './ui/badge.jsx';
import { BarChart, Sparkline } from './ui/charts.jsx';
import { DataTable, sortRows } from './ui/data-table.jsx';
import { Button } from './ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card.jsx';
import { Input } from './ui/input.jsx';
import { Progress } from './ui/progress.jsx';
import { EmptyState } from './ui/empty-state.jsx';
import { Checkbox } from './ui/checkbox.jsx';
import { cn } from '@/lib/utils.js';
import {
  allLogs, allResources, allTests, daysBetween, dueText, fmtMinutes, overallProgress, prettyDate,
  progressOf, RES_TYPES, safeHref, STATUS, statusLabel, resLabel, taskTotals, TEST_TYPES, testLabel,
  todaysFocus, lastStudied, streak, today, weekMinutes, weekStart, addDays,
} from '@/lib/data.js';

const ALL_STATUSES = [{ value: '', label: 'All statuses' }, ...STATUS];

function InlineAdd({ placeholder, onAdd }) {
  const [value, setValue] = useState('');
  const submit = () => {
    const v = value.trim();
    if (v) onAdd(v);
    setValue('');
  };
  return (
    <div className="mt-4 flex gap-2">
      <Input type="text" placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }} />
      <Button size="sm" onClick={submit} className="shrink-0 cursor-pointer"><Plus className="h-3.5 w-3.5" /> Add</Button>
    </div>
  );
}

function dailyMinutes(data, start, count) {
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(start, i);
    const minutes = data.topics.reduce((sum, t) => sum + t.logs.reduce((s, l) => s + (l.date === day ? Number(l.minutes) || 0 : 0), 0), 0);
    return { label: new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' }), value: minutes, date: day };
  });
}

function SectionHeader({ icon: Icon, title, count, onAdd, addLabel }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          <p className="text-xs text-muted-foreground">{count} {count === 1 ? 'item' : 'items'}</p>
        </div>
      </div>
      {onAdd ? <Button size="sm" variant="outline" onClick={onAdd}><Plus className="h-3.5 w-3.5" /> {addLabel}</Button> : null}
    </div>
  );
}

export function Dashboard({ data, actions }) {
  const { goal } = data;
  const dl = daysBetween(today(), goal.deadline);
  const tt = taskTotals(data);
  const wm = weekMinutes(data);
  const target = Math.max(0, Number(goal.weeklyHoursTarget) || 0);
  const op = overallProgress(data);
  const st = streak(data);
  const focus = todaysFocus(data);
  const last = lastStudied(data);
  const parked = data.topics.filter((t) => t.status === 'parked');
  const weak = data.topics.filter((t) => t.confidence >= 1 && t.confidence <= 3);
  const weekBars = dailyMinutes(data, weekStart(today()), 7);

  return (
    <div className="space-y-6">
      <PageHead title="Dashboard" sub="Your goal, momentum and what needs attention today"
        actions={<Button onClick={actions.editGoal}><Pencil className="h-4 w-4" /> Edit goal</Button>} />

      <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/[0.07] via-card to-card">
        <div className="absolute right-0 top-0 h-full w-1 bg-primary" aria-hidden="true" />
        <CardContent className="flex flex-wrap items-center justify-between gap-5 p-6">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <Target className="h-3.5 w-3.5" /> Current goal
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{goal.title || 'No goal set yet'}</h2>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" /> Deadline · {goal.deadline ? prettyDate(goal.deadline) : 'Not set'}</span>
              {dl != null ? <Badge variant={dl < 0 ? 'warning' : 'success'} dot>{dl < 0 ? `Overdue by ${Math.abs(dl)}d` : `${dl} days left`}</Badge> : null}
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Weekly target · {target} h</span>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={actions.editGoal}>Adjust goal</Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Overall progress</span>
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{op}%</div>
          <Progress value={op} label="Overall task progress" className="mt-3" />
          <p className="mt-2.5 text-xs text-muted-foreground">{tt.done} of {tt.total} tasks completed</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">This week</span>
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{(wm / 60).toFixed(1)} <span className="text-base font-normal text-muted-foreground">h</span></div>
          <Sparkline values={weekBars.map((b) => b.value)} className="mt-3" />
          <p className="mt-2.5 text-xs text-muted-foreground">{fmtMinutes(wm)} logged · Mon–Sun</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Study streak</span>
            <Flame className="h-4 w-4 text-warning" />
          </div>
          <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{st} <span className="text-base font-normal text-muted-foreground">{st === 1 ? 'day' : 'days'}</span></div>
          <p className="mt-7 text-xs text-muted-foreground">Consecutive days with a log</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Topics</span>
            <FolderKanban className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{data.topics.length}</div>
          <p className="mt-7 text-xs text-muted-foreground">{data.topics.filter((t) => t.status === 'in-progress').length} in progress · {data.topics.filter((t) => t.status === 'done').length} done</p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" /> Weekly study time</CardTitle>
              <CardDescription>Minutes logged each day, Mon–Sun</CardDescription>
            </div>
            <Badge variant="secondary">{fmtMinutes(wm)} total</Badge>
          </CardHeader>
          <CardContent>
            <BarChart data={weekBars} ariaLabel="Minutes studied per day this week" formatValue={fmtMinutes} height={136} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Today&apos;s Focus</CardTitle>
              <CardDescription>Overdue reviews and latest next action</CardDescription>
            </div>
            <Badge variant="outline">Max 2</Badge>
          </CardHeader>
          <CardContent>
            {focus.length ? (
              <div className="space-y-3">
                {focus.map((x, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary">{i + 1}</span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <Badge variant={x.kind === 'Overdue review' ? 'warning' : 'info'} className="text-[10px]">{x.kind}</Badge>
                      <p className="text-sm font-medium leading-snug">{x.title}</p>
                      <p className="text-xs text-muted-foreground">{x.meta}</p>
                    </div>
                    <Button size="icon-sm" variant="ghost" aria-label={`Open ${x.title}`} onClick={() => actions.go('topics', x.topicId)}>
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : <EmptyState icon={CheckCircle2} title="Nothing due today" hint="Overdue reviews and your latest next action will show up here." className="py-8" />}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookMarked className="h-4 w-4 text-primary" /> Last topic studied</CardTitle>
            <CardDescription>Most recent study session</CardDescription>
          </CardHeader>
          <CardContent>
            {last ? (
              <div className="space-y-2.5">
                <p className="text-xs text-muted-foreground">{last.topic.subject} · {prettyDate(last.log.date)} · {fmtMinutes(last.log.minutes)}</p>
                <h3 className="text-base font-semibold">{last.topic.title}</h3>
                {last.log.lesson ? <p className="text-sm">{last.log.lesson}</p> : null}
                {last.log.summary ? <p className="text-xs text-muted-foreground">{last.log.summary}</p> : null}
                <Button size="sm" variant="outline" className="mt-2" onClick={() => actions.go('topics', last.topic.id)}>Open topic <ArrowUpRight className="h-3.5 w-3.5" /></Button>
              </div>
            ) : <EmptyState icon={BookMarked} title="No study logs yet" hint="Your most recent log will appear here." className="py-8" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PauseCircle className="h-4 w-4 text-warning" /> Parked for tomorrow</CardTitle>
            <CardDescription>Topics currently on hold</CardDescription>
          </CardHeader>
          <CardContent>
            {parked.length ? (
              <div className="space-y-2.5">
                {parked.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{t.title}</p>
                      <p className="text-xs text-muted-foreground">{t.subject}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status="parked" label="Parked" />
                      <Button size="icon-sm" variant="ghost" aria-label={`Open ${t.title}`} onClick={() => actions.go('topics', t.id)}><ArrowUpRight className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : <EmptyState icon={PauseCircle} title="Nothing parked" hint="Set a topic status to Parked to park it." className="py-8" />}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2"><AlertCircle className="h-4 w-4 text-warning" /> Weak areas</CardTitle>
            <CardDescription>Topics needing more review</CardDescription>
          </div>
          <Badge variant="outline">Confidence 1–3</Badge>
        </CardHeader>
        <CardContent>
          {weak.length ? (
            <div className="grid gap-2.5 md:grid-cols-2">
              {weak.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.subject} · Review: {t.nextReview ? `${prettyDate(t.nextReview)} (${dueText(t.nextReview)})` : 'Not set'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ConfidenceBadge value={t.confidence} />
                    <Button size="icon-sm" variant="ghost" aria-label={`Open ${t.title}`} onClick={() => actions.go('topics', t.id)}><ArrowUpRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyState icon={CheckCircle2} title="No weak areas" hint="Topics with confidence 1–3 show up here." className="py-8" />}
        </CardContent>
      </Card>
    </div>
  );
}

export function Resources({ data, actions, filters, setFilters }) {
  const [sort, setSort] = useState({ key: 'title', dir: 'asc' });
  const q = filters.resQ.toLowerCase().trim();
  const rows = allResources(data).filter((x) =>
    (!q || `${x.item.title} ${x.topic.title} ${x.topic.subject}`.toLowerCase().includes(q)) &&
    (!filters.resType || x.item.type === filters.resType) &&
    (!filters.resStatus || x.item.status === filters.resStatus));
  const columns = [
    { key: 'title', label: 'Title', sortValue: (r) => r.item.title, render: (r) => <span className="font-medium">{r.item.title || 'Untitled resource'}</span> },
    { key: 'type', label: 'Type', sortValue: (r) => r.item.type, render: (r) => <TypeBadge type={r.item.type} label={resLabel(r.item.type)} /> },
    { key: 'status', label: 'Status', sortValue: (r) => r.item.status, render: (r) => <StatusBadge status={r.item.status} label={statusLabel(r.item.status)} /> },
    { key: 'topic', label: 'Topic', sortValue: (r) => r.topic.title, hideOnMobile: true, render: (r) => <span className="text-xs text-muted-foreground">{r.topic.subject} · {r.topic.title}</span> },
    { key: 'link', label: 'Link', sortable: false, hideOnMobile: true, render: (r) => {
      const href = safeHref(r.item.link);
      return href ? <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">Open <ExternalLink className="h-3 w-3" /></a> : <span className="text-xs text-muted-foreground">No link</span>;
    } },
    { key: 'actions', label: '', sortable: false, render: (r) => <RowActions label="resource" onEdit={() => actions.editResource(r.topic.id, r.idx)} onDelete={() => actions.deleteResource(r.topic.id, r.idx)} /> },
  ];
  const sorted = sortRows(rows, sort, columns);
  const hasFilters = !!(filters.resQ || filters.resType || filters.resStatus);

  return (
    <div className="space-y-6">
      <PageHead title="Resource Hub" sub="Every resource across your topics, in one place"
        actions={<Button onClick={() => actions.editResource(null, null)}><Plus className="h-4 w-4" /> Add resource</Button>} />
      <FilterBar hasFilters={hasFilters} onClear={() => setFilters((p) => ({ ...p, resQ: '', resType: '', resStatus: '' }))}>
        <SearchField label="Search" value={filters.resQ} placeholder="Title, topic or subject"
          onChange={(v) => setFilters((p) => ({ ...p, resQ: v }))} />
        <SelectField label="Type" value={filters.resType} options={[{ value: '', label: 'All types' }, ...RES_TYPES]}
          onChange={(v) => setFilters((p) => ({ ...p, resType: v }))} />
        <SelectField label="Status" value={filters.resStatus} options={ALL_STATUSES}
          onChange={(v) => setFilters((p) => ({ ...p, resStatus: v }))} />
      </FilterBar>
      <DataTable columns={columns} rows={sorted} sort={sort} onSort={setSort} rowKey={(r) => `${r.topic.id}-${r.idx}`}
        empty={<EmptyState icon={BookMarked} title="No resources found" hint="Add resources to your topics, or clear the filters." className="border-0 py-10" />} />
    </div>
  );
}

export function DailyLog({ data, actions }) {
  const [sort, setSort] = useState({ key: 'date', dir: 'desc' });
  const [q, setQ] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const logs = allLogs(data);
  const filtered = logs.filter((x) => {
    const text = `${x.item.lesson} ${x.item.summary} ${x.item.nextAction} ${x.topic.title} ${x.topic.subject}`.toLowerCase();
    return (!q.trim() || text.includes(q.toLowerCase().trim())) && (!topicFilter || x.topic.id === topicFilter);
  });
  const last7 = dailyMinutes(data, addDays(today(), -6), 7);
  const columns = [
    { key: 'date', label: 'Date', sortValue: (r) => r.item.date, className: 'whitespace-nowrap text-xs text-muted-foreground', render: (r) => prettyDate(r.item.date) },
    { key: 'lesson', label: 'Lesson', sortValue: (r) => r.item.lesson, render: (r) => <div className="min-w-0"><p className="font-medium">{r.item.lesson || 'Study session'}</p>{r.item.summary ? <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{r.item.summary}</p> : null}</div> },
    { key: 'topic', label: 'Topic', sortValue: (r) => r.topic.title, hideOnMobile: true, render: (r) => <span className="text-xs text-muted-foreground">{r.topic.subject} · {r.topic.title}</span> },
    { key: 'minutes', label: 'Duration', sortValue: (r) => r.item.minutes, render: (r) => <Badge variant="info">{fmtMinutes(r.item.minutes)}</Badge> },
    { key: 'nextAction', label: 'Next action', sortable: false, hideOnMobile: true, className: 'text-xs text-muted-foreground', render: (r) => r.item.nextAction || '—' },
    { key: 'actions', label: '', sortable: false, render: (r) => <RowActions label="log" onEdit={() => actions.editLog(r.topic.id, r.idx)} onDelete={() => actions.deleteLog(r.topic.id, r.idx)} /> },
  ];
  const sorted = sortRows(filtered, sort, columns);
  const hasFilters = !!(q || topicFilter);

  return (
    <div className="space-y-6">
      <PageHead title="Daily Log" sub="Newest sessions first"
        actions={<Button onClick={() => actions.editLog(null, null)}><Plus className="h-4 w-4" /> Add log</Button>} />
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Study time · last 7 days</CardTitle>
            <CardDescription>Minutes logged per day</CardDescription>
          </div>
          <Badge variant="secondary">{fmtMinutes(last7.reduce((s, d) => s + d.value, 0))} total</Badge>
        </CardHeader>
        <CardContent><BarChart data={last7} ariaLabel="Minutes studied in the last 7 days" formatValue={fmtMinutes} height={120} /></CardContent>
      </Card>
      <FilterBar hasFilters={hasFilters} onClear={() => { setQ(''); setTopicFilter(''); }}>
        <SearchField label="Search" value={q} placeholder="Lesson, summary or next action" onChange={setQ} />
        <SelectField label="Topic" value={topicFilter} options={[{ value: '', label: 'All topics' }, ...data.topics.map((t) => ({ value: t.id, label: t.title }))]} onChange={setTopicFilter} />
      </FilterBar>
      <DataTable columns={columns} rows={sorted} sort={sort} onSort={setSort} rowKey={(r) => `${r.topic.id}-${r.idx}`}
        empty={<EmptyState icon={Clock} title="No logs yet" hint="Log a study session to start your streak." className="border-0 py-10" />} />
    </div>
  );
}

export function Tests({ data, actions }) {
  const [sort, setSort] = useState({ key: 'date', dir: 'desc' });
  const [reviewSort, setReviewSort] = useState({ key: 'nextReview', dir: 'asc' });
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const tests = allTests(data);
  const filtered = tests.filter((x) =>
    (!q.trim() || `${x.item.task} ${x.item.result} ${x.topic.title}`.toLowerCase().includes(q.toLowerCase().trim())) &&
    (!typeFilter || x.item.type === typeFilter));
  const columns = [
    { key: 'date', label: 'Date', sortValue: (r) => r.item.date, className: 'whitespace-nowrap text-xs text-muted-foreground', render: (r) => prettyDate(r.item.date) },
    { key: 'task', label: 'Task', sortValue: (r) => r.item.task, render: (r) => <div className="min-w-0"><p className="font-medium">{r.item.task}</p><p className="text-xs text-muted-foreground">{r.topic.subject} · {r.topic.title}</p></div> },
    { key: 'type', label: 'Type', sortValue: (r) => r.item.type, render: (r) => <TypeBadge type={r.item.type} label={testLabel(r.item.type)} /> },
    { key: 'result', label: 'Result', sortValue: (r) => r.item.result, className: 'text-sm', render: (r) => r.item.result || '—' },
    { key: 'actions', label: '', sortable: false, render: (r) => <RowActions label="test" onEdit={() => actions.editTest(r.topic.id, r.idx)} onDelete={() => actions.deleteTest(r.topic.id, r.idx)} /> },
  ];
  const reviewRows = data.topics.map((t) => ({ ...t }));
  const reviewColumns = [
    { key: 'title', label: 'Topic', sortValue: (r) => r.title, render: (r) => <span className="font-medium">{r.title}</span> },
    { key: 'subject', label: 'Subject', sortValue: (r) => r.subject, hideOnMobile: true, className: 'text-xs text-muted-foreground', render: (r) => r.subject || '—' },
    { key: 'confidence', label: 'Confidence', sortValue: (r) => r.confidence, render: (r) => <ConfidenceBadge value={r.confidence} /> },
    { key: 'nextReview', label: 'Next review', sortValue: (r) => r.nextReview, render: (r) => r.nextReview ? <span className="text-xs">{prettyDate(r.nextReview)} <span className="text-muted-foreground">({dueText(r.nextReview)})</span></span> : <span className="text-xs text-muted-foreground">Not set</span> },
    { key: 'actions', label: '', sortable: false, render: (r) => <RowActions label="topic" onEdit={() => actions.editTopic(r.id)} /> },
  ];
  const hasFilters = !!(q || typeFilter);

  return (
    <div className="space-y-6">
      <PageHead title="Tests and Revision" sub="Results, confidence and upcoming reviews"
        actions={<Button onClick={() => actions.editTest(null, null)}><Plus className="h-4 w-4" /> Add test</Button>} />
      <FilterBar hasFilters={hasFilters} onClear={() => { setQ(''); setTypeFilter(''); }}>
        <SearchField label="Search" value={q} placeholder="Task, result or topic" onChange={setQ} />
        <SelectField label="Type" value={typeFilter} options={[{ value: '', label: 'All types' }, ...TEST_TYPES]} onChange={setTypeFilter} />
      </FilterBar>
      <div className="space-y-2">
        <div className="flex items-center gap-2"><ClipboardCheck className="h-4 w-4 text-primary" /><h2 className="text-sm font-semibold">Test results</h2><Badge variant="secondary">{filtered.length}</Badge></div>
        <DataTable columns={columns} rows={sortRows(filtered, sort, columns)} sort={sort} onSort={setSort} rowKey={(r) => `${r.topic.id}-${r.idx}`}
          empty={<EmptyState icon={ClipboardCheck} title="No tests recorded" hint="Add a quiz, practice or project result." className="border-0 py-10" />} />
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-primary" /><h2 className="text-sm font-semibold">Confidence and next review</h2><Badge variant="secondary">{data.topics.length}</Badge></div>
        <DataTable columns={reviewColumns} rows={sortRows(reviewRows, reviewSort, reviewColumns)} sort={reviewSort} onSort={setReviewSort} rowKey={(r) => r.id}
          empty={<EmptyState icon={FolderKanban} title="No topics yet" hint="Add a topic to track revision dates." className="border-0 py-10" />} />
      </div>
    </div>
  );
}

export function Topics({ data, actions, filters, setFilters }) {
  const [sort, setSort] = useState({ key: 'title', dir: 'asc' });
  const [view, setView] = useState('table');
  const subjects = [...new Set(data.topics.map((t) => t.subject).filter(Boolean))];
  const q = filters.topicQ.toLowerCase().trim();
  const list = data.topics.filter((t) => {
    const text = [t.title, t.subject, t.keyPoints.join(' '), t.doubts.join(' ')].join(' ').toLowerCase();
    return (!q || text.includes(q)) && (!filters.topicSubject || t.subject === filters.topicSubject) && (!filters.topicStatus || t.status === filters.topicStatus);
  });
  const columns = [
    { key: 'title', label: 'Title', sortValue: (r) => r.title, render: (r) => <button type="button" className="text-left font-medium text-foreground hover:text-primary cursor-pointer" onClick={() => actions.go('topics', r.id)}>{r.title}</button> },
    { key: 'subject', label: 'Subject', sortValue: (r) => r.subject, className: 'text-xs text-muted-foreground', render: (r) => r.subject || '—' },
    { key: 'status', label: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge status={r.status} label={statusLabel(r.status)} /> },
    { key: 'progress', label: 'Progress', sortValue: (r) => progressOf(r), className: 'min-w-[130px]', render: (r) => {
      const p = progressOf(r);
      return <div className="flex items-center gap-2"><Progress value={p} label={`Progress for ${r.title}`} className="w-16" /><span className="text-xs tabular-nums text-muted-foreground">{p}%</span></div>;
    } },
    { key: 'confidence', label: 'Confidence', sortValue: (r) => r.confidence, hideOnMobile: true, render: (r) => <ConfidenceBadge value={r.confidence} /> },
    { key: 'nextReview', label: 'Next review', sortValue: (r) => r.nextReview, hideOnMobile: true, className: 'text-xs text-muted-foreground whitespace-nowrap', render: (r) => r.nextReview ? prettyDate(r.nextReview) : 'Not set' },
    { key: 'actions', label: '', sortable: false, render: (r) => <RowActions label={`topic ${r.title}`} onEdit={() => actions.editTopic(r.id)} onDelete={() => actions.deleteTopic(r)} /> },
  ];
  const sorted = sortRows(list, sort, columns);
  const hasFilters = !!(filters.topicQ || filters.topicSubject || filters.topicStatus);
  const clear = () => setFilters((p) => ({ ...p, topicQ: '', topicSubject: '', topicStatus: '' }));

  return (
    <div className="space-y-6">
      <PageHead title="Topics" sub="Search, filter and open a topic for full detail"
        actions={<>
          <div className="flex items-center rounded-lg border border-border bg-card p-0.5">
            <Button size="icon-sm" variant={view === 'table' ? 'secondary' : 'ghost'} onClick={() => setView('table')} aria-label="Table view"><Table2 className="h-4 w-4" /></Button>
            <Button size="icon-sm" variant={view === 'grid' ? 'secondary' : 'ghost'} onClick={() => setView('grid')} aria-label="Grid view"><LayoutGrid className="h-4 w-4" /></Button>
          </div>
          <Button onClick={() => actions.editTopic(null)}><Plus className="h-4 w-4" /> Add topic</Button>
        </>} />
      <FilterBar hasFilters={hasFilters} onClear={clear}>
        <SearchField label="Search" value={filters.topicQ} placeholder="Title, subject or notes"
          onChange={(v) => setFilters((p) => ({ ...p, topicQ: v }))} />
        <SelectField label="Subject" value={filters.topicSubject}
          options={[{ value: '', label: 'All subjects' }, ...subjects.map((s) => ({ value: s, label: s }))]}
          onChange={(v) => setFilters((p) => ({ ...p, topicSubject: v }))} />
        <SelectField label="Status" value={filters.topicStatus} options={ALL_STATUSES}
          onChange={(v) => setFilters((p) => ({ ...p, topicStatus: v }))} />
      </FilterBar>
      {view === 'table' ? (
        <DataTable columns={columns} rows={sorted} sort={sort} onSort={setSort} rowKey={(r) => r.id}
          empty={<EmptyState icon={FolderKanban} title="No topics match" hint="Add a topic or clear the filters." className="border-0 py-10" action={hasFilters ? <Button variant="outline" size="sm" onClick={clear}>Clear filters</Button> : null} />} />
      ) : sorted.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((t) => {
            const p = progressOf(t);
            return (
              <Card key={t.id} className="flex flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t.subject || 'No subject'}</span>
                  <StatusBadge status={t.status} label={statusLabel(t.status)} />
                </div>
                <button type="button" onClick={() => actions.go('topics', t.id)} className="mt-3 text-left text-base font-semibold hover:text-primary cursor-pointer">{t.title}</button>
                <Progress value={p} label={`Progress for ${t.title}`} className="mt-4" />
                <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                  <p>{p}% · {t.tasks.filter((x) => x.done).length}/{t.tasks.length} tasks</p>
                  <p>Confidence {t.confidence}/5 · Review: {t.nextReview ? prettyDate(t.nextReview) : 'Not set'}</p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Button size="sm" onClick={() => actions.go('topics', t.id)}>Open</Button>
                  <Button size="icon-sm" variant="outline" aria-label={`Edit ${t.title}`} onClick={() => actions.editTopic(t.id)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon-sm" variant="outline" aria-label={`Delete ${t.title}`} className="text-muted-foreground hover:text-destructive" onClick={() => actions.deleteTopic(t)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : <EmptyState icon={FolderKanban} title="No topics match" hint="Add a topic or clear the filters." action={hasFilters ? <Button variant="outline" size="sm" onClick={clear}>Clear filters</Button> : null} />}
    </div>
  );
}

export function TopicDetail({ topic: t, actions }) {
  const p = progressOf(t);
  const [taskSort, setTaskSort] = useState({ key: 'title', dir: 'asc' });
  const sortedLogs = [...t.logs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const taskCols = [
    { key: 'done', label: 'Done', sortable: true, sortValue: (x) => (x.done ? 1 : 0), className: 'w-12', render: (x, i) => <Checkbox checked={x.done} onCheckedChange={(v) => actions.toggleTask(t.id, i, v === true)} aria-label={`Mark ${x.title} done`} /> },
    { key: 'title', label: 'Task', sortValue: (x) => x.title, render: (x) => <span className={cn(x.done && 'line-through text-muted-foreground')}>{x.title}</span> },
    { key: 'actions', label: '', sortable: false, render: (_, i) => <RowActions label="task" onEdit={() => actions.editTask(t.id, i)} onDelete={() => actions.deleteTask(t.id, i)} /> },
  ];
  const resCols = [
    { key: 'title', label: 'Title', sortable: false, render: (r) => <span className="font-medium">{r.title}</span> },
    { key: 'type', label: 'Type', sortable: false, render: (r) => <TypeBadge type={r.type} label={resLabel(r.type)} /> },
    { key: 'status', label: 'Status', sortable: false, render: (r) => <StatusBadge status={r.status} label={statusLabel(r.status)} /> },
    { key: 'link', label: '', sortable: false, render: (r) => {
      const href = safeHref(r.link);
      return href ? <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">Open <ExternalLink className="h-3 w-3" /></a> : <span className="text-xs text-muted-foreground">No link</span>;
    } },
    { key: 'actions', label: '', sortable: false, render: (_, i) => <RowActions label="resource" onEdit={() => actions.editResource(t.id, i)} onDelete={() => actions.deleteResource(t.id, i)} /> },
  ];
  const logCols = [
    { key: 'date', label: 'Date', sortable: false, className: 'whitespace-nowrap text-xs text-muted-foreground', render: (l) => prettyDate(l.date) },
    { key: 'lesson', label: 'Lesson', sortable: false, render: (l) => <div><p className="font-medium">{l.lesson || 'Study session'}</p>{l.summary ? <p className="text-xs text-muted-foreground">{l.summary}</p> : null}{l.nextAction ? <p className="text-xs text-muted-foreground">Next action: {l.nextAction}</p> : null}</div> },
    { key: 'minutes', label: 'Duration', sortable: false, render: (l) => <Badge variant="info">{fmtMinutes(l.minutes)}</Badge> },
    { key: 'actions', label: '', sortable: false, render: (l) => {
      const i = t.logs.indexOf(l);
      return <RowActions label="log" onEdit={() => actions.editLog(t.id, i)} onDelete={() => actions.deleteLog(t.id, i)} />;
    } },
  ];
  const testCols = [
    { key: 'date', label: 'Date', sortable: false, className: 'whitespace-nowrap text-xs text-muted-foreground', render: (x) => prettyDate(x.date) },
    { key: 'task', label: 'Task', sortable: false, render: (x) => <span className="font-medium">{x.task}</span> },
    { key: 'type', label: 'Type', sortable: false, render: (x) => <TypeBadge type={x.type} label={testLabel(x.type)} /> },
    { key: 'result', label: 'Result', sortable: false, render: (x) => x.result || '—' },
    { key: 'actions', label: '', sortable: false, render: (_, i) => <RowActions label="test" onEdit={() => actions.editTest(t.id, i)} onDelete={() => actions.deleteTest(t.id, i)} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHead title={t.title} sub={t.subject || 'No subject'}
        actions={<>
          <Button variant="outline" onClick={() => actions.go('topics', null)}><ArrowLeft className="h-4 w-4" /> All topics</Button>
          <Button variant="outline" onClick={() => actions.editTopic(t.id)}><Pencil className="h-4 w-4" /> Edit topic</Button>
          <Button variant="destructive" onClick={() => actions.deleteTopic(t)}><Trash2 className="h-4 w-4" /> Delete</Button>
        </>} />
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={t.status} label={statusLabel(t.status)} />
        <ConfidenceBadge value={t.confidence} />
      </div>
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Topic progress</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{p}%</p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <p>{t.tasks.filter((x) => x.done).length}/{t.tasks.length} tasks</p>
            <p>Next review: {t.nextReview ? `${prettyDate(t.nextReview)} (${dueText(t.nextReview)})` : 'Not set'}</p>
          </div>
        </div>
        <Progress value={p} label={`Progress for ${t.title}`} className="mt-4 h-2.5" />
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionHeader icon={Sparkles} title="Key points" count={t.keyPoints.length} />
          {t.keyPoints.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {t.keyPoints.map((k, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 py-1 pl-3 pr-1.5 text-xs">
                  {k}
                  <button type="button" onClick={() => actions.removeKeyPoint(t.id, i)} aria-label={`Remove key point ${k}`} className="rounded-full p-0.5 text-muted-foreground hover:text-destructive cursor-pointer"><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
          ) : <p className="mt-4 text-xs text-muted-foreground">No key points yet.</p>}
          <InlineAdd placeholder="Add key point" onAdd={(v) => actions.addKeyPoint(t.id, v)} />
        </Card>
        <Card className="p-5">
          <SectionHeader icon={AlertCircle} title="Doubts" count={t.doubts.length} />
          {t.doubts.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {t.doubts.map((d, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 py-1 pl-3 pr-1.5 text-xs">
                  {d}
                  <button type="button" onClick={() => actions.removeDoubt(t.id, i)} aria-label={`Remove doubt ${d}`} className="rounded-full p-0.5 text-muted-foreground hover:text-destructive cursor-pointer"><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
          ) : <p className="mt-4 text-xs text-muted-foreground">No doubts yet.</p>}
          <InlineAdd placeholder="Add doubt" onAdd={(v) => actions.addDoubt(t.id, v)} />
        </Card>
      </div>
      <div className="space-y-4">
        <Card className="p-5 space-y-3">
          <SectionHeader icon={ListTodo} title="Tasks" count={t.tasks.length} addLabel="Add task" onAdd={() => actions.editTask(t.id, null)} />
          <DataTable columns={taskCols} rows={t.tasks} sort={taskSort} onSort={setTaskSort} rowKey={(_, i) => i}
            empty={<EmptyState icon={ListTodo} title="No tasks" hint="Break this topic into small tasks." className="border-0 py-8" />} />
        </Card>
        <Card className="p-5 space-y-3">
          <SectionHeader icon={BookMarked} title="Resources" count={t.resources.length} addLabel="Add resource" onAdd={() => actions.editResource(t.id, null)} />
          <DataTable columns={resCols} rows={t.resources} rowKey={(_, i) => i}
            empty={<EmptyState icon={BookMarked} title="No resources" hint="Add videos, PDFs, articles or courses." className="border-0 py-8" />} />
        </Card>
        <Card className="p-5 space-y-3">
          <SectionHeader icon={Clock} title="Study logs" count={t.logs.length} addLabel="Add log" onAdd={() => actions.editLog(t.id, null)} />
          <DataTable columns={logCols} rows={sortedLogs} rowKey={(l) => `${l.date}-${t.logs.indexOf(l)}`}
            empty={<EmptyState icon={Clock} title="No logs" hint="Record what you studied." className="border-0 py-8" />} />
        </Card>
        <Card className="p-5 space-y-3">
          <SectionHeader icon={ClipboardCheck} title="Tests" count={t.tests.length} addLabel="Add test" onAdd={() => actions.editTest(t.id, null)} />
          <DataTable columns={testCols} rows={t.tests} rowKey={(_, i) => i}
            empty={<EmptyState icon={ClipboardCheck} title="No tests" hint="Add a quiz, practice or project result." className="border-0 py-8" />} />
        </Card>
      </div>
    </div>
  );
}
