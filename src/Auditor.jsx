import React, { useMemo, useState } from 'react';
import { PHASES, buildPlan, visibleFrameworks } from './data.js';
import { riskRows, riskBand } from './Risks.jsx';
import { ownerOf, evidenceList, hasEvidence } from './track.js';

const DAY = 86400000;
const iso = (d) => d.toISOString().slice(0, 10);
const fmt = (s) => {
  if (!s) return '';
  const d = new Date(s + 'T12:00:00');
  return isNaN(d) ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
const ST = { todo: 'Not started', doing: 'In progress', blocked: 'Blocked', done: 'Done', na: 'Not applicable' };
const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';

const FILTERS = [
  ['all', 'All'],
  ['attention', 'Needs attention'],
  ['done', 'Done'],
  ['open', 'Not done'],
  ['na', 'Not applicable'],
];

export default function Auditor({ migrate, onBack }) {
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('all');

  const load = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const j = JSON.parse(String(r.result));
        if (!j || j.app !== 'ilana' || typeof j.a !== 'object' || j.a === null) throw new Error('bad');
        setFile({
          a: migrate(j.a),
          d: j.d && typeof j.d === 'object' ? j.d : {},
          t: j.t && typeof j.t === 'object' ? j.t : {},
          r: j.r && typeof j.r === 'object' ? j.r : {},
          savedAt: j.savedAt || '',
        });
        setName(f.name);
        setErr('');
        setFilter('all');
      } catch (x) {
        setErr('That is not an ÌLÀNÀ progress file, so nothing was loaded. Ask the client to use "Save progress file" on their plan page.');
      }
    };
    r.onerror = () => setErr('The file could not be read.');
    r.readAsText(f);
  };

  const pack = useMemo(() => {
    if (!file) return null;
    const plan = buildPlan(file.a);
    const T = file.t;
    const today = iso(new Date());
    const soon = iso(new Date(Date.now() + 30 * DAY));
    const rows = plan.map((x) => {
      const t = T[x.id] || {};
      const status = file.d[x.id] ? 'done' : t.s || 'todo';
      const flags = [];
      if (status === 'blocked') flags.push('Blocked');
      if (t.rv && t.rv < today) flags.push('Review overdue');
      else if (t.rv && t.rv <= soon) flags.push('Review due soon');
      if (status === 'done' && !hasEvidence(t)) flags.push('No evidence');
      return { x, status, note: t.n || '', ev: t.ev || '', rv: t.rv || '', changed: t.at || '', owner: ownerOf(x, t), evl: evidenceList(t), flags };
    });
    const counted = rows.filter((r) => r.status !== 'na');
    const risks = riskRows({ a: file.a, d: file.d, t: file.t, r: file.r });
    const qs = [];
    rows.forEach((r) => {
      if (r.status === 'blocked') qs.push('"' + r.x.title + '" is blocked. What is blocking it, who owns the decision, and by when?');
      if (r.flags.includes('No evidence')) qs.push('"' + r.x.title + '" is marked done. Please show the evidence and where it is kept (' + r.x.evidence.replace(/\.$/, '') + ').');
      if (r.flags.includes('Review overdue')) qs.push('"' + r.x.title + '" was due for review on ' + fmt(r.rv) + '. Has it been reviewed, and what changed?');
    });
    risks.filter((q) => q.treat === 'Accept' && !q.done).forEach((q) => qs.push('The risk "' + q.x.basis.risk.split('. ')[0].replace(/\.$/, '') + '" is accepted. Who approved that, when, and where is it recorded?'));
    risks.filter((q) => !q.done && riskBand(q.score) === 'High').slice(0, 5).forEach((q) => qs.push('High rated risk with "' + q.x.title + '" still open. What is the plan and target date?'));
    qs.push('Who is accountable for security and data protection, and when did management last review this plan?');
    qs.push('Which parts of the business and which systems are in scope, and which are excluded and why?');
    return { plan, rows, counted, risks, qs };
  }, [file, migrate]);

  const shown = useMemo(() => {
    if (!pack) return [];
    return pack.rows.filter((r) => {
      if (filter === 'attention') return r.flags.length > 0;
      if (filter === 'done') return r.status === 'done';
      if (filter === 'open') return r.status !== 'done' && r.status !== 'na';
      if (filter === 'na') return r.status === 'na';
      return true;
    });
  }, [pack, filter]);

  const vis = file ? visibleFrameworks(file.a) : [];

  const download = () => {
    try {
      const head = ['Phase', 'Action', 'Status', 'Owner', 'Evidence expected', 'Evidence dated', 'Evidence log', 'Review by', 'Client note', 'Flags', ...vis.map((f) => f.short)];
      const lines = pack.rows.map((r) =>
        [PHASES.find((p) => p.id === r.x.phase)?.title || r.x.phase, r.x.title, ST[r.status], r.owner, r.x.evidence, r.ev, r.evl.map((e) => [e.w, e.l && 'at ' + e.l, e.by && 'held by ' + e.by, e.at && 'checked ' + e.at].filter(Boolean).join(', ')).join(' | '), r.rv, r.note, r.flags.join('; '), ...vis.map((f) => r.x.fw[f.id] || '')].map(csvCell).join(',')
      );
      const rhead = ['Risk', 'Linked action', 'Rating', 'Residual rating', 'Treatment', 'Owner', 'Action status'];
      const rlines = pack.risks.map((q) => [q.x.basis.risk, q.x.title, riskBand(q.score), riskBand(q.rscore), q.treat, q.owner, q.status].map(csvCell).join(','));
      const text = '﻿' + [head.map(csvCell).join(','), ...lines, '', rhead.map(csvCell).join(','), ...rlines].join('\r\n');
      const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
      const el = document.createElement('a');
      el.href = url;
      el.download = 'client-evidence-pack.csv';
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setErr('Download was blocked in this browser.');
    }
  };

  if (!file) {
    return (
      <div className="aud">
        <header className="head">
          <p className="kicker">Auditor mode</p>
          <h1>Review a client&rsquo;s evidence</h1>
          <p className="lede">
            For auditors and consultants. Your client uses <b>Save progress file</b> on their plan page and sends you the file. Load it here to see, in one read-only place, what they have done, how old their evidence is, what is blocked, and what to ask.
          </p>
        </header>
        <section className="risk-how" aria-label="How it works">
          <h2>What you get</h2>
          <ol>
            <li>A summary: actions done, evidence dated, reviews overdue and anything blocked.</li>
            <li>Every action with its status, the evidence the client should hold, their dates and their notes, mapped to the frameworks in scope.</li>
            <li>The client&rsquo;s risk register, and a list of questions drawn from the gaps.</li>
            <li>One CSV of the whole pack.</li>
          </ol>
          <p className="aud-note">
            The file is read inside your browser and is not uploaded anywhere. Your own saved plan is not touched. This page organises what the client recorded. It does not check the evidence or assess compliance, and it does not replace your own audit method.
          </p>
        </section>
        <section className="toolbar">
          <label className="btn primary filebtn">
            Load a client progress file
            <input type="file" accept="application/json,.json" onChange={load} />
          </label>
          <button className="btn" onClick={onBack}>
            Back
          </button>
          <p className="note" role="status">
            {err}
          </p>
        </section>
      </div>
    );
  }

  const done = pack.counted.filter((r) => r.status === 'done').length;
  const withEv = pack.counted.filter((r) => r.status === 'done' && r.ev).length;
  const count = (k) => pack.rows.filter((r) => r.flags.includes(k)).length;
  const openRisks = pack.risks.filter((q) => !q.done);

  return (
    <div className="aud">
      <header className="head">
        <p className="kicker">Auditor mode, read only</p>
        <h1>Client evidence pack</h1>
        <p className="lede">
          From <b>{name}</b>
          {file.savedAt ? ', saved ' + fmt(file.savedAt.slice(0, 10)) : ''}. Frameworks in scope: {vis.map((f) => f.short).join(', ')}. This organises what the client recorded. It does not check the evidence or assess compliance.
        </p>
      </header>

      <section className="ov-grid" aria-label="Summary">
        <div className="ov-card">
          <strong>
            {done}/{pack.counted.length}
          </strong>
          <span>actions marked done</span>
        </div>
        <div className="ov-card">
          <strong>
            {withEv}/{done}
          </strong>
          <span>done actions with a dated evidence record</span>
        </div>
        <div className="ov-card">
          <strong>{count('Review overdue')}</strong>
          <span>reviews overdue ({count('Blocked')} blocked)</span>
        </div>
        <div className="ov-card">
          <strong>{openRisks.filter((q) => riskBand(q.score) === 'High').length}</strong>
          <span>open high risks ({openRisks.length} open)</span>
        </div>
      </section>

      <section aria-labelledby="aud-a">
        <h2 id="aud-a">Actions and evidence</h2>
        <div className="aud-filters" role="group" aria-label="Filter actions">
          {FILTERS.map(([k, l]) => (
            <button key={k} type="button" className={'chip' + (filter === k ? ' on' : '')} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {l}
            </button>
          ))}
        </div>
        <ul className="aud-list">
          {shown.map((r) => (
            <li key={r.x.id} className="aud-row">
              <div className="aud-top">
                <strong>{r.x.title}</strong>
                <span className={'chip st st-' + r.status}>{ST[r.status]}</span>
              </div>
              <dl>
                <div>
                  <dt>Evidence expected</dt>
                  <dd>{r.x.evidence}</dd>
                </div>
                <div>
                  <dt>Owner</dt>
                  <dd>{r.owner}</dd>
                </div>
                <div className="aud-wide">
                  <dt>Evidence log</dt>
                  <dd>
                    {r.evl.length === 0
                      ? 'Nothing logged'
                      : r.evl.map((e, i) => (
                          <span key={i} className="aud-ev">
                            <b>{e.w || 'Untitled'}</b> {e.l ? 'at ' + e.l : ''}{e.by ? ', held by ' + e.by : ''}{e.at ? ', checked ' + fmt(e.at) : ''}
                          </span>
                        ))}
                  </dd>
                </div>
                <div>
                  <dt>Evidence dated</dt>
                  <dd>{r.ev ? fmt(r.ev) : 'Not recorded'}</dd>
                </div>
                <div>
                  <dt>Review by</dt>
                  <dd>{r.rv ? fmt(r.rv) : 'Not set'}</dd>
                </div>
                <div className="aud-wide">
                  <dt>Client note</dt>
                  <dd>{r.note || 'None'}</dd>
                </div>
                <div className="aud-wide">
                  <dt>Framework references</dt>
                  <dd>
                    {vis.filter((f) => r.x.fw[f.id]).map((f) => (
                      <span key={f.id} className="aud-fw" style={{ '--c': 'var(--t-' + f.id + ')' }}>
                        <b>{f.short}</b> {r.x.fw[f.id]}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
              {r.flags.length > 0 && (
                <p className="aud-flags">
                  {r.flags.map((f) => (
                    <span key={f} className={'rb ' + (f === 'Blocked' || f === 'Review overdue' ? 'High' : 'Moderate')}>
                      {f}
                    </span>
                  ))}
                </p>
              )}
            </li>
          ))}
          {shown.length === 0 && <li className="aud-row">Nothing matches this filter.</li>}
        </ul>
      </section>

      <section aria-labelledby="aud-r">
        <h2 id="aud-r">Risk register</h2>
        <ul className="aud-list">
          {pack.risks.map((q) => (
            <li key={q.x.id} className="aud-row">
              <div className="aud-top">
                <strong>{q.x.basis.risk}</strong>
                <span className={'rb ' + riskBand(q.score)}>{riskBand(q.score)}</span>
              </div>
              <p className="aud-sub">
                Residual risk: <b>{riskBand(q.rscore)}</b>. Treatment: <b>{q.treat}</b>. Owner: {q.owner || 'not set'}. Linked action: {q.x.title} ({q.status}).
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="aud-q">
        <h2 id="aud-q">Questions to ask</h2>
        <ol className="aud-q">
          {pack.qs.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ol>
      </section>

      <section className="toolbar" aria-label="Actions">
        <button className="btn primary" onClick={download}>
          Download the pack as CSV
        </button>
        <label className="btn filebtn">
          Load another file
          <input type="file" accept="application/json,.json" onChange={load} />
        </label>
        <button className="btn" onClick={onBack}>
          Back
        </button>
        <p className="note" role="status">
          {err}
        </p>
      </section>
    </div>
  );
}
