import React, { useMemo, useState } from 'react';
import { buildPlan, PHASES } from './data.js';
import { ownerOf, evidenceList, latestChecked, daysSince, STALE_DAYS, hasEvidence } from './track.js';

const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
const ST = { todo: 'Not started', doing: 'In progress', blocked: 'Blocked', done: 'Done', na: 'Not applicable' };
const FILTERS = [
  ['all', 'Everything'],
  ['gaps', 'Done, no evidence'],
  ['check', 'Needs checking'],
  ['logged', 'Evidence logged'],
];
const ago = (n) => (n == null ? '' : n < 1 ? 'today' : n < 60 ? n + ' days ago' : Math.round(n / 30) + ' months ago');

// The evidence log: what proof exists for each action, where it lives and when it was last checked.
// ÌLÀNÀ stores these notes only. The files themselves stay wherever the person already keeps them.
export default function Evidence({ state, onBack }) {
  const [owner, setOwner] = useState('all');
  const [filter, setFilter] = useState('all');
  const [note, setNote] = useState('');
  const T = state.t || {};
  const today = new Date().toISOString().slice(0, 10);

  const rows = useMemo(
    () =>
      buildPlan(state.a)
        .filter((x) => !(T[x.id] && T[x.id].s === 'na'))
        .map((x) => {
          const t = T[x.id] || {};
          const status = state.d[x.id] ? 'done' : t.s || 'todo';
          const list = evidenceList(t);
          const last = (list.map((e) => e.at).filter(Boolean).sort().pop()) || latestChecked(t);
          const age = daysSince(last);
          const overdue = Boolean(t.rv && t.rv < today);
          const stale = hasEvidence(t) && ((age != null && age > STALE_DAYS) || overdue);
          return { x, status, list, last, age, stale, gap: status === 'done' && !hasEvidence(t), owner: ownerOf(x, t), has: hasEvidence(t), legacy: list.length === 0 && Boolean(t.ev) };
        }),
    [state.a, state.d, state.t] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const owners = Array.from(new Set(rows.map((r) => r.owner))).sort((p, q) => p.localeCompare(q));
  const ownerFx = owners.includes(owner) ? owner : 'all';
  const shown = rows.filter((r) => {
    if (ownerFx !== 'all' && r.owner !== ownerFx) return false;
    if (filter === 'gaps') return r.gap;
    if (filter === 'check') return r.stale;
    if (filter === 'logged') return r.has;
    return r.has || r.gap;
  });
  const gaps = rows.filter((r) => r.gap).length;
  const stale = rows.filter((r) => r.stale).length;
  const logged = rows.filter((r) => r.has).length;

  const download = () => {
    try {
      const head = ['Phase', 'Action', 'Status', 'Owner', 'Evidence', 'Where it lives', 'Held by', 'Last checked', 'Needs checking'];
      const lines = [];
      rows.filter((r) => r.has || r.gap).forEach((r) => {
        const phase = (PHASES.find((p) => p.id === r.x.phase) || {}).title || r.x.phase;
        const t = T[r.x.id] || {};
        if (r.list.length === 0) lines.push([phase, r.x.title, ST[r.status], r.owner, r.has ? 'Dated evidence recorded (no details)' : 'NONE LOGGED', '', '', t.ev || '', r.stale ? 'Yes' : ''].map(csvCell).join(','));
        r.list.forEach((e) => lines.push([phase, r.x.title, ST[r.status], r.owner, e.w, e.l, e.by, e.at, r.stale ? 'Yes' : ''].map(csvCell).join(',')));
      });
      const url = URL.createObjectURL(new Blob(['﻿' + [head.map(csvCell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      const el = document.createElement('a');
      el.href = url;
      el.download = 'my-evidence-log.csv';
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNote('CSV downloaded.');
    } catch (e) {
      setNote('Download was blocked in this browser.');
    }
  };

  return (
    <div className="evidence">
      <header className="head">
        <p className="kicker">Evidence log</p>
        <h1>What proves it, where it is and when you last checked</h1>
        <p className="lede">
          An auditor or client will ask to see proof that an action is really done. This page lists the evidence you have recorded for each action. ÌLÀNÀ keeps only these notes, in your browser. The files stay wherever you already store them.
        </p>
      </header>

      <p className="ov-sentence">
        {logged} {logged === 1 ? 'action has' : 'actions have'} evidence logged.{' '}
        {gaps === 0 ? 'No finished action is missing evidence.' : gaps === 1 ? 'One finished action has none.' : gaps + ' finished actions have none.'}{' '}
        {stale === 0 ? 'Nothing is due for a check.' : stale === 1 ? 'One piece is due for a check.' : stale + ' pieces are due for a check.'}
      </p>

      <div className="filters2" role="group" aria-label="Filter the evidence log">
        <label>
          <span>Owner</span>
          <select value={ownerFx} onChange={(e) => setOwner(e.target.value)}>
            <option value="all">Everyone</option>
            {owners.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>
        <div className="aud-filters" role="group" aria-label="Show">
          {FILTERS.map(([k, l]) => (
            <button key={k} type="button" className={'chip' + (filter === k ? ' on' : '')} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <ul className="aud-list">
        {shown.map((r) => (
          <li key={r.x.id} className="aud-row">
            <div className="aud-top">
              <strong>{r.x.title}</strong>
              <span className={'chip st st-' + r.status}>{ST[r.status]}</span>
            </div>
            <p className="aud-sub">
              Owner: <b>{r.owner}</b>
              {r.last ? ' · last checked ' + r.last + ' (' + ago(r.age) + ')' : ''}
            </p>
            {r.gap && (
              <p className="aud-flags">
                <span className="rb High">No evidence logged</span> Add it inside this action in your plan. Expected: {r.x.evidence}
              </p>
            )}
            {r.list.length > 0 && (
              <ul className="evl-list">
                {r.list.map((e, i) => (
                  <li key={i}>
                    <b>{e.w || 'Untitled evidence'}</b>
                    <span>{e.l ? 'Where: ' + e.l : 'Where: not recorded'}</span>
                    <span>{e.by ? 'Held by: ' + e.by : ''}</span>
                    <span>{e.at ? 'Checked: ' + e.at : 'Checked: not recorded'}</span>
                  </li>
                ))}
              </ul>
            )}
            {r.legacy && <p className="aud-sub">A dated evidence entry exists but has no details. Open the action to say what it is and where it lives.</p>}
            {r.stale && (
              <p className="aud-flags">
                <span className="rb Moderate">Needs checking</span> Older than 12 months, or the review date has passed.
              </p>
            )}
          </li>
        ))}
        {shown.length === 0 && <li className="aud-row">Nothing matches this filter. Add evidence inside an action in your plan and it will appear here.</li>}
      </ul>

      <section className="toolbar" aria-label="Save and share">
        <button className="btn primary" onClick={download} disabled={!rows.some((r) => r.has || r.gap)}>
          Download CSV
        </button>
        <button className="btn" onClick={onBack}>
          Back to my plan
        </button>
        <p className="note" role="status">
          {note}
        </p>
      </section>
    </div>
  );
}
