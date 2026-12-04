import React, { useMemo } from 'react';
import { PHASES, assessFrameworks, buildPlan, visibleFrameworks } from './data.js';
import { riskRows, riskBand } from './Risks.jsx';

const DAY = 86400000;
const iso = (d) => d.toISOString().slice(0, 10);
const fmt = (s) => {
  const d = new Date(s + 'T12:00:00');
  return isNaN(d) ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

function Bar({ done, total, color }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="ov-bar" role="img" aria-label={done + ' of ' + total + ' done'}>
      <div style={{ width: pct + '%', background: color || 'var(--sage)' }} />
    </div>
  );
}

export default function Overview({ state, onBack }) {
  const T = state.t || {};
  const plan = useMemo(() => buildPlan(state.a), [state.a]);
  const vis = useMemo(() => visibleFrameworks(state.a), [state.a]);
  const fw = useMemo(() => assessFrameworks(state.a), [state.a]);
  const counted = plan.filter((x) => !(T[x.id] && T[x.id].s === 'na'));
  const done = counted.filter((x) => state.d[x.id]);
  const pct = counted.length ? Math.round((done.length / counted.length) * 100) : 0;
  const risks = useMemo(() => riskRows(state), [state.a, state.d, state.t, state.r]); // eslint-disable-line react-hooks/exhaustive-deps
  const openRisks = risks.filter((r) => !r.done);
  const rc = (b) => openRisks.filter((r) => riskBand(r.score) === b).length;

  const today = iso(new Date());
  const soon = iso(new Date(Date.now() + 30 * DAY));
  const flags = [];
  counted.forEach((x) => {
    const t = T[x.id] || {};
    if (t.s === 'blocked') flags.push({ k: 'Blocked', x, text: t.n || 'No note yet on what is blocking it.' });
    if (t.rv && t.rv < today) flags.push({ k: 'Review overdue', x, text: 'Review was due ' + fmt(t.rv) + '.' });
    else if (t.rv && t.rv <= soon) flags.push({ k: 'Review due soon', x, text: 'Review due ' + fmt(t.rv) + '.' });
    if (state.d[x.id] && !t.ev) flags.push({ k: 'No evidence date', x, text: 'Marked done, but no dated evidence recorded. An auditor will ask for it.' });
  });
  const order = ['Blocked', 'Review overdue', 'Review due soon', 'No evidence date'];
  flags.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k));

  const byFw = vis.map((f) => {
    const items = counted.filter((x) => x.fw[f.id]);
    return { f, total: items.length, done: items.filter((x) => state.d[x.id]).length };
  });

  if (!plan.length) {
    return (
      <div className="ov">
        <header className="head">
          <p className="kicker">Readiness overview</p>
          <h1>Finish the questions first</h1>
          <p className="lede">The overview summarises your plan, so it needs your answers before it has anything to show.</p>
        </header>
        <button className="btn" onClick={onBack}>Back</button>
      </div>
    );
  }

  return (
    <div className="ov">
      <header className="head">
        <p className="kicker">Readiness overview</p>
        <h1>
          {done.length} of {counted.length} plan actions done
        </h1>
        <p className="lede">
          This shows progress against your own plan and how fresh your evidence is. It is not a measure of how secure you are: a plan can be finished and still miss something. Use the Readiness check for a test against ISO 27001 itself.
        </p>
      </header>

      <section className="ov-grid" aria-label="Summary">
        <div className="ov-card">
          <strong>{pct}%</strong>
          <span>of your plan is done</span>
          <Bar done={done.length} total={counted.length} />
        </div>
        <div className="ov-card">
          <strong>{flags.length}</strong>
          <span>{flags.length === 1 ? 'thing needs attention' : 'things need attention'}</span>
        </div>
        <div className="ov-card">
          <strong>{rc('High')}</strong>
          <span>open high risks ({openRisks.length} open in all)</span>
        </div>
      </section>

      <section aria-labelledby="ov-f">
        <h2 id="ov-f">What needs attention</h2>
        {flags.length === 0 ? (
          <p>Nothing flagged. Record an evidence date and a review-by date inside each action as you finish it, and any gaps will appear here.</p>
        ) : (
          <ul className="ov-flags">
            {flags.map((f, i) => (
              <li key={f.x.id + f.k + i}>
                <span className={'rb ' + (f.k === 'Blocked' || f.k === 'Review overdue' ? 'High' : 'Moderate')}>{f.k}</span>
                <div>
                  <strong>{f.x.title}</strong>
                  <p>{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="ov-p">
        <h2 id="ov-p">By stage of the plan</h2>
        <ul className="ov-rows">
          {PHASES.map((p) => {
            const items = counted.filter((x) => x.phase === p.id);
            const d = items.filter((x) => state.d[x.id]).length;
            return (
              <li key={p.id}>
                <span>{p.title}</span>
                <Bar done={d} total={items.length} />
                <em>{d} of {items.length}</em>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="ov-w">
        <h2 id="ov-w">By framework</h2>
        <p className="ov-sub">One action can count towards several frameworks, so these overlap. That is the point of doing it once.</p>
        <ul className="ov-rows">
          {byFw.map(({ f, total, done: d }) => (
            <li key={f.id}>
              <span>
                {f.short}
                <small>{fw[f.id] ? fw[f.id].label : ''}</small>
              </span>
              <Bar done={d} total={total} color={'var(--t-' + f.id + ')'} />
              <em>{d} of {total}</em>
            </li>
          ))}
        </ul>
      </section>

      <section className="toolbar" aria-label="Next steps">
        <a className="btn primary linkbtn" href="/#risks">Open the risk register</a>
        <a className="btn linkbtn" href="/readiness-check">Run the Readiness check</a>
        <button className="btn" onClick={onBack}>Back to my plan</button>
      </section>
    </div>
  );
}
