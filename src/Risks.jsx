import React, { useMemo, useState } from 'react';
import { buildPlan } from './data.js';

// A starter risk register built from the plan. Ratings are generic starting points that the person adjusts.
const LIKE = [
  [1, 'Low'],
  [2, 'Moderate'],
  [3, 'High'],
];
const HOW = LIKE;
const TREAT = [
  ['Reduce', 'Reduce'],
  ['Accept', 'Accept'],
  ['Transfer', 'Transfer'],
  ['Avoid', 'Avoid'],
];
const nameOf = (list, n) => (list.find((x) => x[0] === n) || list[1])[1];
const treatName = (t) => (TREAT.find((x) => x[0] === t) || TREAT[0])[1];
const band = (score) => (score >= 6 ? 'High' : score >= 3 ? 'Moderate' : 'Low');
const defaultImpact = (x) => {
  const k = x.basis && x.basis.badges && x.basis.badges[0] ? x.basis.badges[0].kind : 'practice';
  return k === 'law' ? 3 : k === 'law-support' || k === 'deal' ? 2 : 1;
};
const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';

export const riskBand = band;
export function riskRows(state) {
  const T = state.t || {};
  const R = state.r || {};
  return buildPlan(state.a)
    .filter((x) => x.basis && x.basis.risk && !(T[x.id] && T[x.id].s === 'na'))
    .map((x) => {
      const r = R[x.id] || {};
      const l = r.l || 2;
      const i = r.i || defaultImpact(x);
      const done = Boolean(state.d[x.id]);
      // Residual risk is what is left after the treatment. It starts at the same rating until the action is done,
      // then at Low likelihood. These are assumptions to adjust, not measurements.
      const rl = r.rl || (done ? 1 : l);
      const ri = r.ri || i;
      return {
        x, l, i, score: l * i, rl, ri, rscore: rl * ri, treat: r.treat || 'Reduce', owner: r.owner == null ? x.owner : r.owner, done,
        status: done ? 'Action done' : (T[x.id] && T[x.id].s === 'doing' && 'In progress') || (T[x.id] && T[x.id].s === 'blocked' && 'Blocked') || 'Not started',
      };
    })
    .sort((p, q) => Number(p.done) - Number(q.done) || q.score - p.score);
}

const BANDS = [
  ['High', 'Fix these first', 'High likelihood or high impact. Start here.'],
  ['Moderate', 'Fix these next', 'Worth doing once the first group is under way.'],
  ['Low', 'Keep an eye on these', 'Low likelihood or low impact. Do them when you can.'],
];
const why = (r) => {
  const k = r.x.basis && r.x.basis.badges && r.x.basis.badges[0] ? r.x.basis.badges[0].kind : 'practice';
  return k === 'law' ? 'It is a legal duty for you.' : k === 'law-support' ? 'It helps you meet a legal duty.' : k === 'deal' ? 'Clients or auditors will expect it.' : 'It is good practice rather than a requirement.';
};

export default function Risks({ state, setState, onBack }) {
  const [note, setNote] = useState('');
  const rows = useMemo(() => riskRows(state), [state.a, state.d, state.t, state.r]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = rows.filter((r) => !r.done);
  const closed = rows.filter((r) => r.done);

  const patch = (id, o) => setState((s) => ({ ...s, r: { ...(s.r || {}), [id]: { ...((s.r || {})[id] || {}), ...o } } }));

  const csv = () => {
    const head = ['Risk', 'Linked action', 'Likelihood', 'Impact', 'Rating', 'Residual likelihood', 'Residual impact', 'Residual rating', 'Treatment', 'Owner', 'Action status', 'Basis'];
    const lines = rows.map((r) =>
      [r.x.basis.risk, r.x.title, nameOf(LIKE, r.l), nameOf(HOW, r.i), band(r.score), nameOf(LIKE, r.rl), nameOf(HOW, r.ri), band(r.rscore), treatName(r.treat), r.owner, r.status, r.x.basis.badges.map((b) => b.label).join(' and ')].map(csvCell).join(',')
    );
    return '\ufeff' + [head.map(csvCell).join(','), ...lines].join('\r\n');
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

  const card = (r) => (
    <li key={r.x.id} className={'risk' + (r.done ? ' done' : '')}>
      <p className="risk-t">{r.x.basis.risk}</p>
      <p className="risk-fix">
        <b>What to do:</b> {r.x.title} <span className="chip">{r.status}</span>
      </p>
      <p className="risk-why">
        <b>{band(r.score)}</b>: likelihood {nameOf(LIKE, r.l).toLowerCase()}, impact {nameOf(HOW, r.i).toLowerCase()}. {why(r)}
      </p>
      {(r.done || r.rscore !== r.score) && (
      <p className="risk-res">
        <b>Residual risk: <span className={'rb ' + band(r.rscore)}>{band(r.rscore)}</span></b> after treatment (likelihood {nameOf(LIKE, r.rl).toLowerCase()}, impact {nameOf(HOW, r.ri).toLowerCase()}).
        {r.done && !(((state.r || {})[r.x.id] || {}).rl) ? ' This starts at low likelihood because the action is done. Change it if the action only partly reduces the risk.' : ''}
      </p>
      )}
      <details className="risk-edit">
        <summary>Edit rating, residual risk, treatment and owner</summary>
        <div className="risk-f">
          <label>
            <span>Likelihood</span>
            {sel(r.l, (v) => patch(r.x.id, { l: Number(v) }), LIKE, 'Likelihood: ' + r.x.title)}
          </label>
          <label>
            <span>Impact</span>
            {sel(r.i, (v) => patch(r.x.id, { i: Number(v) }), HOW, 'Impact: ' + r.x.title)}
          </label>
          <label>
            <span>Residual likelihood</span>
            {sel(r.rl, (v) => patch(r.x.id, { rl: Number(v) }), LIKE, 'Residual likelihood: ' + r.x.title)}
          </label>
          <label>
            <span>Residual impact</span>
            {sel(r.ri, (v) => patch(r.x.id, { ri: Number(v) }), HOW, 'Residual impact: ' + r.x.title)}
          </label>
          <label>
            <span>Treatment</span>
            {sel(r.treat, (v) => patch(r.x.id, { treat: v }), TREAT, 'Treatment: ' + r.x.title)}
          </label>
          <label>
            <span>Owner</span>
            <input type="text" value={r.owner} onChange={(e) => patch(r.x.id, { owner: e.target.value })} />
          </label>
        </div>
      </details>
    </li>
  );

  return (
    <div className="risks">
      <header className="head">
        <p className="kicker">Risk register</p>
        <h1>What could go wrong, and what to do first</h1>
        <p className="lede">
          A risk register is a simple list of things that could harm your business, how serious each one is, and what you plan to do about it. Auditors and clients often ask to see one.
        </p>
      </header>

      <section className="risk-how" aria-label="How this page works">
        <h2>How to read this page</h2>
        <ol>
          <li>Each card is one thing that could go wrong. The cards come from the actions in your plan, so they follow your answers to the 14 questions.</li>
          <li>The rating (high, moderate or low) starts from two things: whether the action is a legal duty for you, and an assumption that it is moderately likely to happen. Those starting points are the same for everyone, so adjust them where you know better.</li>
          <li>Doing the action in your plan moves its card to the bottom of the page.</li>
          <li>
            <b>Residual risk</b> is the risk that is left after you have treated it. It starts at the same rating, then drops to low likelihood once the action is done. Adjust it if you think more or less risk remains.
          </li>
          <li>
            Treatment is what you decide to do about a risk: <b>Reduce</b> it (do the action), <b>Accept</b> it (live with it and write down why), <b>Transfer</b> it (insure it or pass it to a supplier) or <b>Avoid</b> it (stop the activity).
          </li>
        </ol>
      </section>

      {rows.length === 0 && <p>Finish the 14 questions first so the plan has actions to draw risks from.</p>}

      {BANDS.map(([b, title, sub]) => {
        const list = open.filter((r) => band(r.score) === b);
        if (!list.length) return null;
        return (
          <section key={b} className="risk-band" aria-labelledby={'rb-' + b}>
            <h2 id={'rb-' + b}>
              <span className={'rb ' + b}>{b}</span> {title} <small>{list.length}</small>
            </h2>
            <p className="rb-sub">{sub}</p>
            <ul className="rlist">{list.map(card)}</ul>
          </section>
        );
      })}

      {closed.length > 0 && (
        <details className="risk-closed">
          <summary>
            Dealt with ({closed.length}). The action is done, so check the residual risk is now low.
          </summary>
          <ul className="rlist">{closed.map(card)}</ul>
        </details>
      )}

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
        This is a simple starter method: the rating is likelihood (1 to 3) times impact (1 to 3), where 1 to 2 is low, 3 to 4 moderate and 6 to 9 high. ISO 27001 expects you to set your own risk method, so treat this as a first draft.
      </p>
    </div>
  );
}
