'use client';

import { Badge, Button, Empty, FieldInline, InlineAdd, PageHead, ProgressBar, SectionCard, SelectInline } from './ui.jsx';
import {
  allLogs, allResources, allTests, daysBetween, dueText, fmtMinutes, overallProgress, prettyDate, progressOf,
  RES_TYPES, safeHref, STATUS, statusLabel, resLabel, taskTotals, TEST_TYPES, testLabel,
  todaysFocus, lastStudied, streak, today, weekMinutes,
} from '@/lib/data.js';

export function Dashboard({ data, actions }) {
  const { goal } = data;
  const dl = daysBetween(today(), goal.deadline);
  const tt = taskTotals(data), wm = weekMinutes(data);
  const target = Math.max(0, Number(goal.weeklyHoursTarget) || 0);
  const op = overallProgress(data), st = streak(data), focus = todaysFocus(data);
  const last = lastStudied(data);
  const parked = data.topics.filter((t) => t.status === 'parked');
  const weak = data.topics.filter((t) => t.confidence >= 1 && t.confidence <= 3);

  return (
    <div className="view">
      <PageHead title="Dashboard" sub="Your goal, momentum and what needs attention today"
        actions={<Button label="Edit goal" cls="primary" icon="edit" onClick={actions.editGoal} />} />
      <div className="card hero">
        <div className="eyebrow">Current goal</div>
        <h2>{goal.title || 'No goal set yet'}</h2>
        <div className="hero-meta">
          <span className="meta">Deadline · {goal.deadline ? prettyDate(goal.deadline) : 'Not set'}</span>
          {dl != null ? <Badge text={dl < 0 ? `Overdue by ${Math.abs(dl)}d` : `${dl} days left`} kind={dl < 0 ? 'parked' : 'done'} plain /> : null}
          <span className="meta">Weekly target · {target} h</span>
        </div>
      </div>
      <div className="metrics">
        <div className="card metric primary">
          <div className="eyebrow">Overall progress</div>
          <div className="metric-val">{op}%</div>
          <ProgressBar pct={op} label="Overall task progress" />
          <div className="meta">{tt.done} of {tt.total} tasks completed</div>
        </div>
        <div className="card metric">
          <div className="eyebrow">This week</div>
          <div className="metric-val">{(wm / 60).toFixed(1)} h</div>
          <ProgressBar pct={target ? Math.min(100, (wm / (target * 60)) * 100) : 0} label="Weekly hours" />
          <div className="meta">{fmtMinutes(wm)} logged · Mon–Sun</div>
        </div>
        <div className="card metric">
          <div className="eyebrow">Study streak</div>
          <div className="metric-val">{st} {st === 1 ? 'day' : 'days'}</div>
          <div className="meta">Consecutive days with a log</div>
        </div>
      </div>
      <div className="card">
        <div className="card-head">
          <div><div className="eyebrow">Priority</div><h2>Today&apos;s Focus</h2></div>
          <span className="meta">Max 2 items</span>
        </div>
        {focus.length ? (
          <div className="focus-list">
            {focus.map((x, i) => (
              <div className="focus-item" key={i}>
                <div className="focus-num">{i + 1}</div>
                <div className="focus-body">
                  <div className="row" style={{ marginBottom: 4 }}>
                    <Badge text={x.kind} kind={x.kind === 'Overdue review' ? 'parked' : 'in-progress'} />
                  </div>
                  <h3>{x.title}</h3>
                  <div className="meta">{x.meta}</div>
                </div>
                <Button label="Open" sm onClick={() => actions.go('topics', x.topicId)} />
              </div>
            ))}
          </div>
        ) : <Empty title="Nothing due today" hint="Overdue reviews and your latest next action will show up here." />}
      </div>
      <div className="grid">
        <div className="card">
          <div className="card-head"><div><div className="eyebrow">Recent activity</div><h2>Last topic studied</h2></div></div>
          {last ? (
            <div>
              <div className="meta">{last.topic.subject} · {prettyDate(last.log.date)}</div>
              <h3 style={{ margin: '6px 0' }}>{last.topic.title}</h3>
              {last.log.lesson ? <p style={{ marginBottom: 8 }}>{last.log.lesson}</p> : null}
              {last.log.summary ? <p className="meta" style={{ marginBottom: 10 }}>{last.log.summary}</p> : null}
              <Button label="Open topic" sm icon="back" onClick={() => actions.go('topics', last.topic.id)} />
            </div>
          ) : <Empty title="No study logs yet" hint="Your most recent log will appear here." />}
        </div>
        <div className="card">
          <div className="card-head"><div><div className="eyebrow">On hold</div><h2>Parked for tomorrow</h2></div></div>
          {parked.length ? (
            <div className="list">
              {parked.map((t) => (
                <div className="item" key={t.id}>
                  <div className="item-top"><strong>{t.title}</strong><Badge text="Parked" kind="parked" /></div>
                  <div className="meta">{t.subject}</div>
                  <div className="gap-top"><Button label="Open topic" sm onClick={() => actions.go('topics', t.id)} /></div>
                </div>
              ))}
            </div>
          ) : <Empty title="Nothing parked" hint="Set a topic status to Parked to park it." />}
        </div>
      </div>
      <div className="card">
        <div className="card-head"><div><div className="eyebrow">Review</div><h2>Weak areas</h2></div><span className="meta">Confidence 1–3</span></div>
        {weak.length ? (
          <div className="list">
            {weak.map((t) => (
              <div className="item" key={t.id}>
                <div className="item-top"><strong>{t.title}</strong><Badge text={`Confidence ${t.confidence}/5`} kind="parked" /></div>
                <div className="meta">{t.subject} · Next review: {t.nextReview ? `${prettyDate(t.nextReview)} (${dueText(t.nextReview)})` : 'Not set'}</div>
                <div className="gap-top"><Button label="Open topic" sm onClick={() => actions.go('topics', t.id)} /></div>
              </div>
            ))}
          </div>
        ) : <Empty title="No weak areas" hint="Topics with confidence 1–3 show up here." />}
      </div>
    </div>
  );
}

export function Resources({ data, actions, filters, setFilters }) {
  const q = filters.resQ.toLowerCase().trim();
  const rows = allResources(data).filter((x) =>
    (!q || `${x.item.title} ${x.topic.title} ${x.topic.subject}`.toLowerCase().includes(q)) &&
    (!filters.resType || x.item.type === filters.resType) &&
    (!filters.resStatus || x.item.status === filters.resStatus));

  return (
    <div className="view">
      <PageHead title="Resource Hub" sub="Every resource across your topics, in one place"
        actions={<Button label="Add resource" cls="primary" icon="plus" onClick={() => actions.editResource(null, null)} />} />
      <div className="card">
        <div className="filters">
          <FieldInline label="Search" type="search" value={filters.resQ} placeholder="Title, topic or subject"
            onChange={(v) => setFilters((p) => ({ ...p, resQ: v }))} />
          <SelectInline label="Type" value={filters.resType} options={[{ value: '', label: 'All types' }, ...RES_TYPES]}
            onChange={(v) => setFilters((p) => ({ ...p, resType: v }))} />
          <SelectInline label="Status" value={filters.resStatus} options={[{ value: '', label: 'All statuses' }, ...STATUS]}
            onChange={(v) => setFilters((p) => ({ ...p, resStatus: v }))} />
        </div>
      </div>
      {rows.length ? (
        <div className="list">
          {rows.map((x) => {
            const href = safeHref(x.item.link);
            return (
              <div className="card" key={`${x.topic.id}-${x.idx}`}>
                <div className="item-top">
                  <strong>{x.item.title || 'Untitled resource'}</strong>
                  <div className="row"><Badge text={resLabel(x.item.type)} kind={x.item.type} /><Badge text={statusLabel(x.item.status)} kind={x.item.status} /></div>
                </div>
                <div className="meta">{x.topic.subject} · {x.topic.title}</div>
                <div className="row gap-top">
                  {href ? <a href={href} target="_blank" rel="noopener noreferrer">Open link ↗</a> : <span className="meta">No link</span>}
                  <Button label="Edit" sm icon="edit" onClick={() => actions.editResource(x.topic.id, x.idx)} />
                  <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteResource(x.topic.id, x.idx)} />
                </div>
              </div>
            );
          })}
        </div>
      ) : <Empty title="No resources found" hint="Add resources to your topics, or clear the filters." />}
    </div>
  );
}

export function DailyLog({ data, actions }) {
  const logs = allLogs(data);
  return (
    <div className="view">
      <PageHead title="Daily Log" sub="Newest sessions first"
        actions={<Button label="Add log" cls="primary" icon="plus" onClick={() => actions.editLog(null, null)} />} />
      {logs.length ? (
        <div className="list">
          {logs.map((x) => (
            <div className="card" key={`${x.topic.id}-${x.idx}`}>
              <div className="item-top">
                <strong>{x.item.lesson || 'Study session'}</strong>
                <div className="row"><Badge text={fmtMinutes(x.item.minutes)} kind="in-progress" plain /><span className="meta">{prettyDate(x.item.date)}</span></div>
              </div>
              <div className="meta">{x.topic.subject} · {x.topic.title}</div>
              {x.item.summary ? <p className="gap-top">{x.item.summary}</p> : null}
              {x.item.nextAction ? <p className="meta gap-top">Next action: {x.item.nextAction}</p> : null}
              <div className="row gap-top">
                <Button label="Edit" sm icon="edit" onClick={() => actions.editLog(x.topic.id, x.idx)} />
                <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteLog(x.topic.id, x.idx)} />
              </div>
            </div>
          ))}
        </div>
      ) : <Empty title="No logs yet" hint="Log a study session to start your streak." />}
    </div>
  );
}

export function Tests({ data, actions }) {
  const tests = allTests(data);
  return (
    <div className="view">
      <PageHead title="Tests and Revision" sub="Results, confidence and upcoming reviews"
        actions={<Button label="Add test" cls="primary" icon="plus" onClick={() => actions.editTest(null, null)} />} />
      <div className="card">
        <div className="card-head"><div><div className="eyebrow">Assessment</div><h2>Test results</h2></div></div>
        {tests.length ? (
          <div className="list">
            {tests.map((x) => (
              <div className="item" key={`${x.topic.id}-${x.idx}`}>
                <div className="item-top"><strong>{x.item.task}</strong><div className="row"><Badge text={testLabel(x.item.type)} kind={x.item.type} /><span className="meta">{prettyDate(x.item.date)}</span></div></div>
                <div className="meta">{x.topic.subject} · {x.topic.title}</div>
                <p className="gap-top">Result: {x.item.result || '—'}</p>
                <div className="row gap-top">
                  <Button label="Edit" sm icon="edit" onClick={() => actions.editTest(x.topic.id, x.idx)} />
                  <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteTest(x.topic.id, x.idx)} />
                </div>
              </div>
            ))}
          </div>
        ) : <Empty title="No tests recorded" hint="Add a quiz, practice or project result." />}
      </div>
      <div className="card">
        <div className="card-head"><div><div className="eyebrow">Schedule</div><h2>Confidence and next review</h2></div></div>
        {data.topics.length ? (
          <div className="list">
            {data.topics.map((t) => (
              <div className="item" key={t.id}>
                <div className="item-top"><strong>{t.title}</strong><Badge text={`Confidence ${t.confidence}/5`} kind={t.confidence <= 3 ? 'parked' : 'done'} /></div>
                <div className="meta">{t.subject} · Next review: {t.nextReview ? `${prettyDate(t.nextReview)} (${dueText(t.nextReview)})` : 'Not set'}</div>
                <div className="gap-top"><Button label="Edit topic" sm icon="edit" onClick={() => actions.editTopic(t.id)} /></div>
              </div>
            ))}
          </div>
        ) : <Empty title="No topics yet" hint="Add a topic to track revision dates." />}
      </div>
    </div>
  );
}

export function Topics({ data, actions, filters, setFilters }) {
  const subjects = [...new Set(data.topics.map((t) => t.subject).filter(Boolean))];
  const q = filters.topicQ.toLowerCase().trim();
  const list = data.topics.filter((t) => {
    const text = [t.title, t.subject, t.keyPoints.join(' '), t.doubts.join(' ')].join(' ').toLowerCase();
    return (!q || text.includes(q)) && (!filters.topicSubject || t.subject === filters.topicSubject) && (!filters.topicStatus || t.status === filters.topicStatus);
  });
  return (
    <div className="view">
      <PageHead title="Topics" sub="Search, filter and open a topic for full detail"
        actions={<Button label="Add topic" cls="primary" icon="plus" onClick={() => actions.editTopic(null)} />} />
      <div className="card">
        <div className="filters">
          <FieldInline label="Search" type="search" value={filters.topicQ} placeholder="Title, subject or notes"
            onChange={(v) => setFilters((p) => ({ ...p, topicQ: v }))} />
          <SelectInline label="Subject" value={filters.topicSubject}
            options={[{ value: '', label: 'All subjects' }, ...subjects.map((s) => ({ value: s, label: s }))]}
            onChange={(v) => setFilters((p) => ({ ...p, topicSubject: v }))} />
          <SelectInline label="Status" value={filters.topicStatus} options={[{ value: '', label: 'All statuses' }, ...STATUS]}
            onChange={(v) => setFilters((p) => ({ ...p, topicStatus: v }))} />
        </div>
      </div>
      {list.length ? (
        <div className="grid">
          {list.map((t) => {
            const p = progressOf(t);
            return (
              <div className="card" key={t.id}>
                <div className="item-top"><span className="eyebrow">{t.subject || 'No subject'}</span><Badge text={statusLabel(t.status)} kind={t.status} /></div>
                <h3 style={{ margin: '8px 0' }}>{t.title}</h3>
                <ProgressBar pct={p} label={`Progress for ${t.title}`} />
                <div className="meta" style={{ marginTop: 8 }}>{p}% · {t.tasks.filter((x) => x.done).length}/{t.tasks.length} tasks</div>
                <div className="meta" style={{ marginTop: 4 }}>Confidence {t.confidence}/5 · Review: {t.nextReview ? prettyDate(t.nextReview) : 'Not set'}</div>
                <div className="btn-row gap-top">
                  <Button label="Open" sm cls="primary" onClick={() => actions.go('topics', t.id)} />
                  <Button label="Edit" sm icon="edit" onClick={() => actions.editTopic(t.id)} />
                  <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteTopic(t)} />
                </div>
              </div>
            );
          })}
        </div>
      ) : <Empty title="No topics match" hint="Add a topic or clear the filters." />}
    </div>
  );
}

export function TopicDetail({ topic: t, actions }) {
  const p = progressOf(t);
  const sortedLogs = [...t.logs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return (
    <div className="view">
      <PageHead title={t.title} sub={t.subject || 'No subject'}
        actions={<>
          <Button label="All topics" sm icon="back" onClick={() => actions.go('topics', null)} />
          <Button label="Edit topic" icon="edit" onClick={() => actions.editTopic(t.id)} />
          <Button label="Delete topic" cls="danger" icon="trash" onClick={() => actions.deleteTopic(t)} />
        </>} />
      <div className="row"><Badge text={statusLabel(t.status)} kind={t.status} /><Badge text={`Confidence ${t.confidence}/5`} kind={t.confidence <= 3 ? 'parked' : 'done'} /></div>
      <div className="card metric">
        <div className="eyebrow">Topic progress</div>
        <div className="metric-val">{p}%</div>
        <ProgressBar pct={p} label={`Progress for ${t.title}`} />
        <div className="meta">{t.tasks.filter((x) => x.done).length}/{t.tasks.length} tasks · Next review: {t.nextReview ? `${prettyDate(t.nextReview)} (${dueText(t.nextReview)})` : 'Not set'}</div>
      </div>
      <div className="grid">
        <div className="card">
          <div className="card-head"><div><div className="eyebrow">Notes</div><h2>Key points</h2></div></div>
          {t.keyPoints.length ? (
            <div className="pill-list">
              {t.keyPoints.map((k, i) => <span className="chip" key={i}><span>{k}</span><Button label="×" sm onClick={() => actions.removeKeyPoint(t.id, i)} /></span>)}
            </div>
          ) : <p className="meta">No key points yet.</p>}
          <InlineAdd placeholder="Add key point" onAdd={(v) => actions.addKeyPoint(t.id, v)} />
        </div>
        <div className="card">
          <div className="card-head"><div><div className="eyebrow">Open questions</div><h2>Doubts</h2></div></div>
          {t.doubts.length ? (
            <div className="pill-list">
              {t.doubts.map((d, i) => <span className="chip" key={i}><span>{d}</span><Button label="×" sm onClick={() => actions.removeDoubt(t.id, i)} /></span>)}
            </div>
          ) : <p className="meta">No doubts yet.</p>}
          <InlineAdd placeholder="Add doubt" onAdd={(v) => actions.addDoubt(t.id, v)} />
        </div>
      </div>
      <SectionCard title="Tasks" count={t.tasks.length} addLabel="Add task" onAdd={() => actions.editTask(t.id, null)}
        body={t.tasks.length ? <div className="list">{t.tasks.map((x, i) => (
          <div className="item" key={i}>
            <div className="item-top">
              <label className="row" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={x.done} onChange={(e) => actions.toggleTask(t.id, i, e.target.checked)} />
                <span>{x.title}</span>
              </label>
              <div className="row">
                <Button label="Edit" sm icon="edit" onClick={() => actions.editTask(t.id, i)} />
                <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteTask(t.id, i)} />
              </div>
            </div>
          </div>
        ))}</div> : <Empty title="No tasks" hint="Break this topic into small tasks." />} />
      <SectionCard title="Resources" count={t.resources.length} addLabel="Add resource" onAdd={() => actions.editResource(t.id, null)}
        body={t.resources.length ? <div className="list">{t.resources.map((r, i) => {
          const href = safeHref(r.link);
          return (
            <div className="item" key={i}>
              <div className="item-top"><strong>{r.title}</strong><div className="row"><Badge text={resLabel(r.type)} kind={r.type} /><Badge text={statusLabel(r.status)} kind={r.status} /></div></div>
              <div className="row gap-top">
                {href ? <a href={href} target="_blank" rel="noopener noreferrer">Open link ↗</a> : <span className="meta">No link</span>}
                <Button label="Edit" sm icon="edit" onClick={() => actions.editResource(t.id, i)} />
                <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteResource(t.id, i)} />
              </div>
            </div>
          );
        })}</div> : <Empty title="No resources" hint="Add videos, PDFs, articles or courses." />} />
      <SectionCard title="Study logs" count={t.logs.length} addLabel="Add log" onAdd={() => actions.editLog(t.id, null)}
        body={sortedLogs.length ? <div className="list">{sortedLogs.map((l) => {
          const i = t.logs.indexOf(l);
          return (
            <div className="item" key={i}>
              <div className="item-top"><strong>{l.lesson || 'Study session'}</strong><div className="row"><Badge text={fmtMinutes(l.minutes)} kind="in-progress" plain /><span className="meta">{prettyDate(l.date)}</span></div></div>
              {l.summary ? <p className="gap-top">{l.summary}</p> : null}
              {l.nextAction ? <p className="meta gap-top">Next action: {l.nextAction}</p> : null}
              <div className="row gap-top">
                <Button label="Edit" sm icon="edit" onClick={() => actions.editLog(t.id, i)} />
                <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteLog(t.id, i)} />
              </div>
            </div>
          );
        })}</div> : <Empty title="No logs" hint="Record what you studied." />} />
      <SectionCard title="Tests" count={t.tests.length} addLabel="Add test" onAdd={() => actions.editTest(t.id, null)}
        body={t.tests.length ? <div className="list">{t.tests.map((x, i) => (
          <div className="item" key={i}>
            <div className="item-top"><strong>{x.task}</strong><div className="row"><Badge text={testLabel(x.type)} kind={x.type} /><span className="meta">{prettyDate(x.date)}</span></div></div>
            <p className="gap-top">Result: {x.result || '—'}</p>
            <div className="row gap-top">
              <Button label="Edit" sm icon="edit" onClick={() => actions.editTest(t.id, i)} />
              <Button label="Delete" sm cls="danger" icon="trash" onClick={() => actions.deleteTest(t.id, i)} />
            </div>
          </div>
        ))}</div> : <Empty title="No tests" hint="Add a quiz, practice or project result." />} />
    </div>
  );
}
