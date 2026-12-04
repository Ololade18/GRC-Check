import React, { useMemo, useState } from 'react';
import { buildPlan } from './data.js';

// A starter risk register built from the plan. Ratings are generic starting points that the person adjusts.
const LV = [
  [1, 'Low'],
  [2, 'Medium'],
  [3, 'High'],
];
const TREAT = ['Reduce', 'Accept', 'Transfer', 'Avoid'];
const lvName = (n) => (LV.find((x) => x[0] === n) || LV[1])[1];
const band = (score) => (score >= 6 ? 'High' : score >= 3 ? 'Medium' : 'Low');
const defaultImpact = (x) => {
  const k = x.basis && x.basis.badges && x.basis.badges[0] ? x.basis.badges[0].kind : 'practice';
  return k === 'law' ? 3 : k === 'law-support' || k === 'deal' ? 2 : 1;
};
const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';

export default function Risks({ state, setState, onBack }) {
  const [note, setNote] = useState('');
  const T = state.t || {};
  const R = state.r || {};
  const rows = useMemo(
    () =>
      buildPlan(state.a)
        .filter((x) => x.basis && x.basis.risk && !(T[x.id] && T[x.id].s === 'na'))
        .map((x) => {
          const r = R[x.id] || {};
          const l = r.l || 2;
          const i = r.i || defaultImpact(x);
          const done = Boolean(state.d[x.id]);
          return { x, l, i, score: l * i, treat: r.treat || 'Reduce', owner: r.owner == null ? x.owner : r.owner, done, status: done ? 'Action done' : (T[x.id] && T[x.id].s === 'doing' && 'In progress') || (T[x.id] && T[x.id].s === 'blocked' && 'Blocked') || 'Not started' };
        })
        .sort((p, q) => Number(p.done) - Number(q.done) || q.score - p.score),
    [state.a, state.d, state.t, state.r] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const open = rows.filter((r) => !r.done);
  const count = (b) => open.filter((r) => band(r.score) === b).length;

  const patch = (id, o) => setState((s) => ({ ...s, r: { ...(s.r || {}), [id]: { ...((s.r || {})[id] || {}), ...o } } }));

  const csv = () => {
    const head = ['Risk', 'Linked action', 'Likelihood', 'Impact', 'Rating', 'Treatment', 'Owner', 'Action status', 'Basis'];
    const lines = rows.map((r) =>
      [r.x.basis.risk, r.x.title, lvName(r.l), lvName(r.i), band(r.score), r.treat, r.owner, r.status, r.x.basis.badges.map((b) => b.label).join(' and ')].map(csvCell).join(',')
    );
    return '﻿' + [head.map(csvCell).join(','), ...lines].join('\r\n');
  };
  const download = () => {
    try {
      const url = URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' }));
      const el = document.createElement('a');
      el.href = url;
      el.download = 'my-risk-register.csv';
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNote('CSV downloaded.');
    } catch (e) {
      setNote('Download was blocked in this browser.');
    }
  };

  const sel = (val, on, opts, label) => (
    <select value={val} onChange={(e) => on(e.target.value)} aria-label={label}>
      {opts.map((o) => (
        <option key={o[0]} value={o[0]}>
          {o[1]}
        </option>
      ))}
    </select>
  );

  return (
    <div className="risks">
      <header className="head">
        <p className="kicker">Risk register</p>
        <h1>Your starting risks</h1>
        <p className="lede">
          Each risk comes from an action in your plan: what could go wrong if it stays undone. The ratings are generic starting points. Change them to fit your business, because you know your own likelihood and impact better than a form does.
        </p>
      </header>

      <div className="risk-sum" role="status">
        <span className="rb High">{count('High')} high</span>
        <span className="rb Medium">{count('Medium')} medium</span>
        <span className="rb Low">{count('Low')} low</span>
        <span className="rs-note">among {open.length} open risks. Finishing the linked action in your plan moves a risk to the bottom.</span>
      </div>

      {rows.length === 0 && <p>Finish the 14 questions first so the plan has actions to draw risks from.</p>}

      <ul className="rlist">
        {rows.map((r) => (
          <li key={r.x.id} className={'risk' + (r.done ? ' done' : '')}>
            <div className="risk-top">
              <span className={'rb ' + band(r.score)}>{band(r.score)}</span>
              <p className="risk-t">{r.x.basis.risk}</p>
            </div>
            <p className="risk-l">
              Linked action: <strong>{r.x.title}</strong> <span className="chip">{r.status}</span>
            </p>
            <div className="risk-f">
              <label>
                <span>Likelihood</span>
                {sel(r.l, (v) => patch(r.x.id, { l: Number(v) }), LV, 'Likelihood for ' + r.x.title)}
              </label>
              <label>
                <span>Impact</span>
                {sel(r.i, (v) => patch(r.x.id, { i: Number(v) }), LV, 'Impact for ' + r.x.title)}
              </label>
              <label>
                <span>Treatment</span>
                {sel(r.treat, (v) => patch(r.x.id, { treat: v }), TREAT.map((t) => [t, t]), 'Treatment for ' + r.x.title)}
              </label>
              <label className="risk-o">
                <span>Owner</span>
                <input type="text" value={r.owner} onChange={(e) => patch(r.x.id, { owner: e.target.value })} />
              </label>
            </div>
          </li>
        ))}
      </ul>

      <section className="toolbar" aria-label="Save and share">
        <button className="btn primary" onClick={download} disabled={!rows.length}>
          Download CSV
        </button>
        <button className="btn" onClick={onBack}>
          Back to my plan
        </button>
        <p className="note" role="status">
          {note}
        </p>
      </section>
      <p className="legend-note">
        Rating = likelihood × impact on a three-point scale (1 to 3 each): 1 to 2 is low, 3 to 4 medium, 6 to 9 high. This is a simple starter method. ISO 27001 expects you to define your own risk method, so treat it as a first draft.
      </p>
    </div>
  );
}
