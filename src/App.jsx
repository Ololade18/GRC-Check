import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sampleState } from './sample.js';
import { ownerOf, evidenceList, hasEvidence } from './track.js';
import Evidence from './Evidence.jsx';
import {
  FRAMEWORKS,
  QUESTIONS,
  PHASES,
  GOAL_LINES,
  assessFrameworks,
  buildPlan,
  isLarge,
  visibleFrameworks,
  authorities,
} from './data.js';
import Docs from './Docs.jsx';
import Terms from './Terms.jsx';
import Risks from './Risks.jsx';
import Overview from './Overview.jsx';
import Auditor from './Auditor.jsx';
import Landing from './Landing.jsx';

const KEY = 'start-here-v1';
const THEME_KEY = 'grc-theme';

// Older saved answers stored certs and goal as a single value. Convert them to lists.
function migrate(a) {
  const out = { ...a };
  ['certs', 'goal'].forEach((k) => {
    if (typeof out[k] === 'string') out[k] = [out[k] === 'iso' ? 'iso27001' : out[k]];
  });
  if (typeof out.data === 'string') out.data = out.data === 'customers' ? ['individuals'] : out.data === 'staff' ? ['staff'] : ['none'];
  if (typeof out.region === 'string') out.region = out.region === 'ukeu' ? ['uk', 'eu'] : ['uk'];
  if (Array.isArray(out.sells) && out.sells.length === 0) out.sells = ['none'];
  if (typeof out.size === 'string' && /^s[1-6]$/.test(out.size)) delete out.size; // old bands: ask again
  if (Object.keys(out).length > 0 && out.policies === undefined) out.policies = ['none'];
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        const hadOld = typeof (s.a || {}).size === 'string' && /^s[1-6]$/.test(s.a.size);
        const a = migrate(s.a || {});
        // Size bands changed in v30: send returning users back to question 1 so the plan is built on the new bands.
        if (hadOld) return { a, d: s.d || {}, t: s.t || {}, r: s.r || {}, step: 'intake', qi: 0 };
        return { a, d: s.d || {}, t: s.t || {}, r: s.r || {}, step: s.step || 'intro', qi: s.qi || 0 };
      }
    }
  } catch (e) {
    /* storage unavailable */
  }
  return { a: {}, d: {}, t: {}, r: {}, step: 'intro', qi: 0 };
}

function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) {
    /* ignore */
  }
}

const systemTheme = () => {
  try {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch (e) {
    return 'dark';
  }
};

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || systemTheme());
  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {
      /* ignore */
    }
    setTheme(next);
  };
  return [theme, toggle];
}

const safe = (v) => {
  const s = String(v == null ? '' : v);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
};

const csvCell = (v) => '"' + safe(v).replace(/"/g, '""') + '"';

const SUN = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
  </svg>
);
const MOON = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.7 6.7 0 0 0 9.7 9.7z" />
  </svg>
);

function Nav({ theme, onTheme, page, onHome }) {
  const links = [
    ['/readiness-check', 'Readiness check'],
    ['/soa-builder', 'SoA builder'],
    ['/documents', 'Document checklist'],
    ['/ai-vendor', 'AI vendor check'],
  ];
  const [open, setOpen] = useState(false);
  const [tools, setTools] = useState('');
  const groups = [
    {
      id: 'plan',
      label: 'My plan',
      items: [
        ['/#overview', 'Readiness overview', page === 'overview'],
        ['/#evidence', 'Evidence log', page === 'evidence'],
        ['/#risks', 'Risk register', page === 'risks'],
        ['/#policies', 'Policy generator', page === 'docs'],
      ],
    },
    { id: 'tools', label: 'Tools', items: links.map(([h, t]) => [h, t, false]) },
  ];
  useEffect(() => {
    const close = () => {
      setOpen(false);
      setTools('');
    };
    const key = (e) => e.key === 'Escape' && close();
    const away = (e) => {
      if (!e.target.closest || !e.target.closest('.navtools')) setTools('');
    };
    window.addEventListener('hashchange', close);
    window.addEventListener('keydown', key);
    document.addEventListener('click', away);
    return () => {
      window.removeEventListener('hashchange', close);
      window.removeEventListener('keydown', key);
      document.removeEventListener('click', away);
    };
  }, []);
  return (
    <nav className={'nav' + (open ? ' open' : '')} aria-label="ÌLÀNÀ tools">
      <a
        className="lbl"
        href="/"
        aria-label="ÌLÀNÀ home, back to the top"
        onClick={(e) => {
          if (window.location.pathname === '/' || window.location.pathname === '') {
            e.preventDefault();
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            window.dispatchEvent(new Event('hashchange'));
            window.scrollTo(0, 0);
            if (onHome) onHome();
          }
        }}
      >
        <span className="lbl-word">ÌLÀNÀ</span>
        <svg className="lbl-mark" viewBox="4 2 112 112" aria-hidden="true" focusable="false"><mask id="lm" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><rect width="120" height="120" fill="#fff"/><g stroke="#000" strokeLinecap="round" fill="none"><path d="M60 90v11" strokeWidth="6.5"/><path d="M60 72v10" strokeWidth="5.2"/><path d="M60 56v9" strokeWidth="4"/></g></mask><path d="M42 106 L53 42 H67 L78 106 Z" mask="url(#lm)"/><path className="lm-h" d="M26 42H94"/><path className="lm-a" d="M45 13 L63 26"/></svg>
      </a>
      <button type="button" className="tt" onClick={onTheme} aria-label={'Switch to ' + (theme === 'light' ? 'dark' : 'light') + ' theme'}>
        {theme === 'light' ? MOON : SUN}
      </button>
      <button type="button" className="menu" aria-expanded={open} aria-controls="navlinks" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
        <span />
        <span />
        <span />
      </button>
      <div className="navlinks" id="navlinks" onClick={(e) => e.target.closest('a') && setOpen(false)}>
        <a href="/" aria-current={page === 'start' ? 'page' : undefined}>
          Start here
        </a>
        {groups.map((g) => (
          <div key={g.id} className={'navtools' + (tools === g.id ? ' open' : '') + (g.items.some((i) => i[2]) ? ' current' : '')}>
            <span className="navhead">{g.label}</span>
            <button type="button" className="toolbtn" aria-haspopup="true" aria-expanded={tools === g.id} onClick={() => setTools((t) => (t === g.id ? '' : g.id))}>
              {g.label}
            </button>
            <div className="toolmenu">
              {g.items.map(([h, t, cur]) => (
                <a key={h} href={h} aria-current={cur ? 'page' : undefined}>
                  {t}
                </a>
              ))}
            </div>
          </div>
        ))}
        <a href="/#auditor" aria-current={page === 'auditor' ? 'page' : undefined}>
          Auditor mode
        </a>
        <a href="/#terms" aria-current={page === 'terms' ? 'page' : undefined}>
          Terms
        </a>
      </div>
    </nav>
  );
}

function Intro({ onStart, hasAnswers, onResume, region }) {
  const r = Array.isArray(region) ? region : [];
  const uk = r.length === 0 || r.includes('uk');
  const ng = r.length === 0 || r.includes('nigeria');
  const eu = r.includes('eu');
  const list = [];
  if (uk) list.push('UK GDPR');
  if (ng) list.push('the Nigeria Data Protection Act');
  if (eu) list.push('EU GDPR');
  if (r.includes('other')) list.push('a privacy baseline for other countries');
  if (uk) list.push('Cyber Essentials');
  list.push('ISO 27001', 'AI governance');
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
  const n = words[list.length];
  const joined = list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  return (
    <section className="intro">
      <div className="dict">
        <p className="dict-head">
          <span className="word">ÌLÀNÀ</span> <span className="pron">/ee-LAH-nah/</span> <span className="pos">noun, Yoruba</span>
        </p>
        <ol className="dict-defs">
          <li>A path; a way forward.</li>
          <li>Guidance; direction.</li>
        </ol>
        <p className="dict-use">
          <em>In use:</em> &ldquo;Her business found its ÌLÀNÀ: one plan, {n} frameworks.&rdquo;
        </p>
      </div>
      <h1>One action, many frameworks.</h1>
      <p className="sub">Where do I start with security, data protection and AI?</p>
      <p className="lede">
        {joined.charAt(0).toUpperCase() + joined.slice(1)} look like {n} separate rulebooks, but they overlap heavily.
        Answer 14 plain questions and get one 90-day plan that shows which of them apply to you, and which actions
        count towards several at once.
      </p>
      <ul className="points">
        <li>
          No jargon, no sign-up, and nothing leaves your browser. New to the words? <a href="/#terms">Read the plain-English terms</a>.
        </li>
        <li>Takes about three minutes.</li>
        <li>Guidance to get you moving, not legal advice.</li>
      </ul>
      <div className="row">
        <button className="btn primary" onClick={onStart}>
          {hasAnswers ? 'Start again' : 'Start'}
        </button>
        {hasAnswers && (
          <button className="btn" onClick={onResume}>
            Continue where I left off
          </button>
        )}
      </div>
      <section className="aims" aria-labelledby="aims-h">
        <h2 id="aims-h">What ÌLÀNÀ aims to do</h2>
        <ul>
          <li>
            <strong>Make it understandable.</strong> Plain English for people who have never read a standard.
          </li>
          <li>
            <strong>Show the overlap.</strong> One plan that covers {joined} together, so work is never done twice.
          </li>
          <li>
            <strong>Keep your information yours.</strong> No sign-up, and nothing you enter leaves your browser.
          </li>
          <li>
            <strong>Be honest.</strong> Say what can wait, and be clear that this is guidance, not legal advice.
          </li>
        </ul>
      </section>
    </section>
  );
}

function Intake({ state, setState, onDone }) {
  const q = QUESTIONS[state.qi];
  const val = state.a[q.id];
  const answered = q.type === 'multi' ? (val || []).length > 0 : Boolean(val);
  const total = QUESTIONS.length;
  const [warn, setWarn] = useState(false);
  const headRef = useRef(null);

  useEffect(() => {
    if (headRef.current) headRef.current.focus();
    setWarn(false);
  }, [state.qi]);

  const choose = (v) => {
    setWarn(false);
    setState((s) => {
      let next;
      if (q.type === 'multi') {
        const cur = s.a[q.id] || [];
        if (cur.includes(v)) next = cur.filter((x) => x !== v);
        else if (q.exclusive && v === q.exclusive) next = [v];
        else next = [...cur.filter((x) => x !== q.exclusive), v];
      } else {
        next = v;
      }
      return { ...s, a: { ...s.a, [q.id]: next } };
    });
  };

  const isOn = (v) => (q.type === 'multi' ? (val || []).includes(v) : val === v);

  return (
    <section className="intake" aria-labelledby="q-title">
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={state.qi + 1}>
        <div className="progress-fill" style={{ width: ((state.qi + 1) / total) * 100 + '%' }} />
      </div>
      <p className="kicker">
        Question {state.qi + 1} of {total}
      </p>
      <h2 id="q-title" tabIndex={-1} ref={headRef}>
        {q.q}
      </h2>
      <p className="help">{q.help}</p>
      <div
        className={'opts' + (warn ? ' err' : '')}
        role={q.type === 'multi' ? 'group' : 'radiogroup'}
        aria-labelledby="q-title"
        aria-describedby={warn ? 'q-warn' : undefined}
      >
        {q.options.map((o, i) => (
          <React.Fragment key={o.v}>
            {o.group && (i === 0 || q.options[i - 1].group !== o.group) && (
              <p className="optgroup" aria-hidden="true">
                {o.group}
              </p>
            )}
            <button
              type="button"
              className={'opt' + (isOn(o.v) ? ' on' : '')}
              role={q.type === 'multi' ? 'checkbox' : 'radio'}
              aria-checked={isOn(o.v)}
              onClick={() => choose(o.v)}
            >
              <span className="mark" aria-hidden="true" />
              <span className="opt-l">{o.label}</span>
              {o.hint && <span className="opt-h">{o.hint}</span>}
            </button>
          </React.Fragment>
        ))}
      </div>
      {warn && (
        <p id="q-warn" className="warn" role="alert">
          {q.type === 'multi' ? 'Please choose at least one option to continue.' : 'Please choose an option to continue.'}
        </p>
      )}
      <div className="row">
        <button
          className="btn"
          onClick={() => (state.qi === 0 ? setState((s) => ({ ...s, step: 'intro' })) : setState((s) => ({ ...s, qi: s.qi - 1 })))}
        >
          Back
        </button>
        <button
          className="btn primary"
          onClick={() => {
            if (!answered) {
              setWarn(true);
              return;
            }
            if (state.qi === total - 1) onDone();
            else setState((s) => ({ ...s, qi: s.qi + 1 }));
          }}
        >
          {state.qi === total - 1 ? 'See my plan' : 'Next'}
        </button>
      </div>
    </section>
  );
}

function FwTag({ id }) {
  const f = FRAMEWORKS.find((x) => x.id === id);
  return <span className={'tag t-' + id}>{f.short}</span>;
}

const STATUSES = [
  ['todo', 'Not started'],
  ['doing', 'In progress'],
  ['blocked', 'Blocked'],
  ['done', 'Done'],
  ['na', 'Not applicable'],
];
const statusLabel = (v) => (STATUSES.find((x) => x[0] === v) || STATUSES[0])[1];

function ActionItem({ item, done, onToggle, existing, vis, status, tnote, tdate, tev, trv, towner, tevl, onStatus, onNote, onField, onEvl }) {
  const mapped = vis.filter((f) => item.fw[f.id]);
  const owner = (towner || '').trim() || item.owner;
  const evl = tevl || [];
  const setEvl = (i, k, v) => onEvl(evl.map((e, j) => (j === i ? { ...e, [k]: v } : e)));
  return (
    <li className={'act' + (done ? ' done' : '')}>
      <div className="act-top">
        <input
          type="checkbox"
          id={'c-' + item.id}
          checked={done}
          onChange={onToggle}
          aria-label={'Mark done: ' + item.title}
        />
        <details>
          <summary>
            <span className="act-title">{item.title}</span>
            <span className="meta">
              {item.basis && item.basis.badges.map((b) => (
                <span key={b.kind} className={'chip basis b-' + b.kind}>
                  {b.label}
                </span>
              ))}
              {status && status !== 'todo' && status !== 'done' && <span className={'chip st st-' + status}>{statusLabel(status)}</span>}
              <span className="chip">{item.effort}</span>
              <span className="chip">{owner}</span>
              {evl.length > 0 && <span className="chip">{evl.length} evidence</span>}
              {existing && <span className="chip have">You have this: review it</span>}
              {mapped.map((f) => (
                <FwTag key={f.id} id={f.id} />
              ))}
            </span>
          </summary>
          <div className="act-body">
            <p>{item.why}</p>
            {item.basis && (
              <>
                <h4>Is it required?</h4>
                <ul className="basis-list">
                  {item.basis.law.map((l) => (
                    <li key={l}>
                      <strong>{item.basis.badges[0].kind === 'law' ? 'Legal requirement.' : 'Supports a legal duty.'}</strong>{' '}
                      {l.replace(/^Supports /, '').replace(/^./, (c) => c.toUpperCase())}.
                    </li>
                  ))}
                  {item.basis.deal && (
                    <li>
                      <strong>Contract, tender or audit.</strong> {item.basis.deal}
                    </li>
                  )}
                  {!item.basis.law.length && !item.basis.deal && (
                    <li>
                      <strong>Good practice.</strong> Not a legal or contractual requirement for you today, but it makes the rest of the plan stronger.
                    </li>
                  )}
                </ul>
                {item.basis.risk && (
                  <>
                    <h4>If you do not do it</h4>
                    <p>{item.basis.risk}</p>
                  </>
                )}
              </>
            )}
            <div className="trk">
              <label>
                <span>Status</span>
                <select value={status || 'todo'} onChange={(e) => onStatus(e.target.value)}>
                  {STATUSES.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Owner</span>
                <input type="text" value={towner || ''} placeholder={item.owner} maxLength={100} onChange={(e) => onField('o', e.target.value)} />
              </label>
              <label className="trk-n">
                <span>Your note</span>
                <textarea rows={2} value={tnote || ''} onChange={(e) => onNote(e.target.value)} />
              </label>
              <div className="trk-dates">
                <label>
                  <span>Evidence dated</span>
                  <input type="date" value={tev || ''} onChange={(e) => onField('ev', e.target.value)} />
                </label>
                <label>
                  <span>Review by</span>
                  <input type="date" value={trv || ''} onChange={(e) => onField('rv', e.target.value)} />
                </label>
              </div>
              <div className="evl">
                <h5>Evidence log</h5>
                <p className="evl-h">Record what the evidence is and where to find it. Keep the file itself in your own storage: ÌLÀNÀ stores only these notes, in your browser.</p>
                {evl.map((e, i) => (
                  <fieldset key={i} className="evl-e">
                    <legend className="sr">Evidence {i + 1}</legend>
                    <label>
                      <span>What it is</span>
                      <input type="text" value={e.w} maxLength={200} placeholder="e.g. Screenshot of MFA enforcement report" onChange={(ev) => setEvl(i, 'w', ev.target.value)} />
                    </label>
                    <label>
                      <span>Where it lives</span>
                      <input type="text" value={e.l} maxLength={300} placeholder="e.g. SharePoint, Security, Evidence folder" onChange={(ev) => setEvl(i, 'l', ev.target.value)} />
                    </label>
                    <label>
                      <span>Held by</span>
                      <input type="text" value={e.by} maxLength={100} onChange={(ev) => setEvl(i, 'by', ev.target.value)} />
                    </label>
                    <label>
                      <span>Last checked</span>
                      <input type="date" value={e.at} onChange={(ev) => setEvl(i, 'at', ev.target.value)} />
                    </label>
                    <button type="button" className="btn evl-x" onClick={() => onEvl(evl.filter((_, j) => j !== i))}>
                      Remove
                    </button>
                  </fieldset>
                ))}
                <button type="button" className="btn" disabled={evl.length >= 30} onClick={() => onEvl([...evl, { w: '', l: '', by: '', at: new Date().toISOString().slice(0, 10) }])}>
                  Add evidence
                </button>
              </div>
              {tdate && <p className="trk-d">Status last changed {tdate}</p>}
            </div>
            <h4>How to do it</h4>
            <ol>
              {item.how.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
            <h4>Evidence to keep</h4>
            <p>{item.evidence}</p>
            <h4>Where this fits</h4>
            <dl className="refs">
              {mapped.map((f) => (
                <React.Fragment key={f.id}>
                  <dt>{f.short}</dt>
                  <dd>{item.fw[f.id]}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        </details>
      </div>
    </li>
  );
}

const has_uk = (a) => Array.isArray(a.region) && a.region.includes('uk');

function Plan({ state, setState, onEdit }) {
  const [filter, setFilter] = useState('all');
  const [ownerF, setOwnerF] = useState('all');
  const [statusF, setStatusF] = useState('all');
  const [armed, setArmed] = useState(false);
  const [note, setNote] = useState('');
  const [fallback, setFallback] = useState('');
  const a = state.a;
  const fw = useMemo(() => assessFrameworks(a), [a]);
  const vis = useMemo(() => visibleFrameworks(a), [a]);
  const plan = useMemo(() => buildPlan(a), [a]);
  const T = state.t || {};
  const isNa = (id) => T[id] && T[id].s === 'na';
  const counted = plan.filter((x) => !isNa(x.id));
  const naCount = plan.length - counted.length;
  const doneCount = counted.filter((x) => state.d[x.id]).length;
  const doingCount = counted.filter((x) => !state.d[x.id] && T[x.id] && (T[x.id].s === 'doing' || T[x.id].s === 'blocked')).length;
  const pct = counted.length ? Math.round((doneCount / counted.length) * 100) : 0;
  const nowList = vis.filter((f) => fw[f.id].tone === 'now').map((f) => f.short);
  const goals = (Array.isArray(a.goal) ? a.goal : []).map((g) => GOAL_LINES[g]).filter(Boolean);
  const goalText = goals.length ? goals.map((g, i) => (i === 0 ? g : g.charAt(0).toLowerCase() + g.slice(1))).join('; ') : 'Get organised';
  const overlap = plan.filter((x) => vis.filter((f) => x.fw[f.id]).length >= 2).length;

  const large = isLarge(a);
  const have = Array.isArray(a.policies) ? a.policies : [];
  const covered = (x) => Array.isArray(x.covers) && x.covers.some((c) => have.includes(c));
  const isVerify = (x) => large && (x.basic || covered(x));
  const statusOf = (x) => (state.d[x.id] ? 'done' : (T[x.id] && T[x.id].s) || 'todo');
  const owners = Array.from(new Set(plan.map((x) => ownerOf(x, T[x.id])))).sort((p, q) => p.localeCompare(q));
  const ownerFx = owners.includes(ownerF) ? ownerF : 'all';
  const shown = plan.filter((x) => (filter === 'all' || x.fw[filter]) && (ownerFx === 'all' || ownerOf(x, T[x.id]) === ownerFx) && (statusF === 'all' || statusOf(x) === statusF));
  const verifyItems = shown.filter(isVerify);
  const buildItems = shown.filter((x) => !isVerify(x));

  const today = () => new Date().toISOString().slice(0, 10);
  const setStatus = (id, st) =>
    setState((s) => ({
      ...s,
      d: { ...s.d, [id]: st === 'done' },
      t: { ...(s.t || {}), [id]: { ...((s.t || {})[id] || {}), s: st, at: today() } },
    }));
  const setTNote = (id, n) => setState((s) => ({ ...s, t: { ...(s.t || {}), [id]: { ...((s.t || {})[id] || {}), n } } }));
  const setField = (id, k, v) => setState((s) => ({ ...s, t: { ...(s.t || {}), [id]: { ...((s.t || {})[id] || {}), [k]: v } } }));
  const toggle = (id) => setStatus(id, state.d[id] ? 'todo' : 'done');
  const aprops = (x) => ({
    status: state.d[x.id] ? 'done' : (T[x.id] && T[x.id].s) || 'todo',
    tnote: T[x.id] && T[x.id].n,
    tdate: T[x.id] && T[x.id].at,
    tev: T[x.id] && T[x.id].ev,
    trv: T[x.id] && T[x.id].rv,
    towner: T[x.id] && T[x.id].o,
    tevl: evidenceList(T[x.id]),
    onEvl: (list) => setField(x.id, 'evl', list),
    onField: (k, v) => setField(x.id, k, v),
    onStatus: (v) => setStatus(x.id, v),
    onNote: (v) => setTNote(x.id, v),
  });

  const saveFile = () => {
    try {
      const data = { app: 'ilana', version: 1, savedAt: new Date().toISOString(), a: state.a, d: state.d, t: state.t || {}, r: state.r || {} };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const el = document.createElement('a');
      el.href = url;
      el.download = 'ilana-progress-' + today() + '.json';
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNote('Progress file saved. Keep it somewhere safe: it holds your answers and plan status.');
    } catch (e) {
      setNote('Download was blocked in this browser.');
    }
  };
  const loadFile = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const j = JSON.parse(String(r.result));
        if (!j || j.app !== 'ilana' || typeof j.a !== 'object' || j.a === null) throw new Error('bad');
        setState({ a: migrate(j.a), d: j.d && typeof j.d === 'object' ? j.d : {}, t: j.t && typeof j.t === 'object' ? j.t : {}, r: j.r && typeof j.r === 'object' ? j.r : {}, step: 'plan', qi: 0 });
        setNote('Progress loaded.');
      } catch (err) {
        setNote('That file is not an ÌLÀNÀ progress file, so nothing was changed.');
      }
    };
    r.onerror = () => setNote('The file could not be read.');
    r.readAsText(f);
  };

  const planText = () => {
    const lines = ['My 90-day plan', ''];
    PHASES.forEach((p) => {
      lines.push(p.title.toUpperCase());
      plan
        .filter((x) => x.phase === p.id)
        .forEach((x) => lines.push((state.d[x.id] ? '[x] ' : isNa(x.id) ? '[-] ' : '[ ] ') + x.title + ' (' + ownerOf(x, T[x.id]) + ', ' + x.effort.toLowerCase() + '; ' + x.basis.badges.map((b) => b.label).join(' and ').toLowerCase() + ')'));
      lines.push('');
    });
    lines.push('Guidance only, not legal advice.');
    return lines.join('\n');
  };

  const csv = () => {
    const head = ['Phase', 'Action', 'Effort', 'Owner', 'Status', 'Your note', 'Status last changed', 'Evidence dated', 'Review by', 'Evidence log', 'Why it is needed', 'If you do not do it', 'Evidence to keep', ...vis.map((f) => f.short)];
    const rows = plan.map((x) =>
      [
        PHASES.find((p) => p.id === x.phase).title,
        x.title,
        x.effort,
        ownerOf(x, T[x.id]),
        statusLabel(state.d[x.id] ? 'done' : (T[x.id] && T[x.id].s) || 'todo'),
        (T[x.id] && T[x.id].n) || '',
        (T[x.id] && T[x.id].at) || '',
        (T[x.id] && T[x.id].ev) || '',
        (T[x.id] && T[x.id].rv) || '',
        evidenceList(T[x.id]).map((e) => [e.w, e.l && 'at ' + e.l, e.by && 'held by ' + e.by, e.at && 'checked ' + e.at].filter(Boolean).join(', ')).join(' | '),
        x.basis.badges.map((b) => b.label).join(' and '),
        x.basis.risk,
        x.evidence,
        ...vis.map((f) => x.fw[f.id] || ''),
      ]
        .map(csvCell)
        .join(',')
    );
    return '﻿' + [head.map(csvCell).join(','), ...rows].join('\r\n');
  };

  const download = () => {
    try {
      const blob = new Blob([csv()], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const el = document.createElement('a');
      el.href = url;
      el.download = 'my-90-day-plan.csv';
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNote('CSV downloaded.');
    } catch (e) {
      setFallback(csv());
      setNote('Download was blocked. Copy the text below instead.');
    }
  };

  const copy = async () => {
    const text = planText();
    try {
      await navigator.clipboard.writeText(text);
      setNote('Plan copied.');
      setFallback('');
    } catch (e) {
      setFallback(text);
      setNote('Copy was blocked. Select the text below and copy it.');
    }
  };

  const reset = () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 4000);
      return;
    }
    setState({ a: {}, d: {}, t: {}, r: {}, step: 'intro', qi: 0 });
  };

  return (
    <div className="plan">
      <header className="head">
        <p className="kicker">Your plan</p>
        <h1>
          {nowList.length
            ? 'Start with ' + nowList.join(' and ') + '.'
            : 'You are in good shape. Keep it current.'}
        </h1>
        <p className="lede">
          {goals.length > 1 ? 'Your priorities: ' : 'Your priority: '}<strong>{goalText}</strong>. Below is what applies to you, then one
          sequenced plan. {overlap} of your {plan.length} actions help with two or more frameworks at once.
        </p>
      </header>

      {large && (
        <section className="largebox" aria-labelledby="lg-h">
          <h2 id="lg-h">At your size, treat this as a gap check</h2>
          <p>
            An organisation with 250 or more people usually has policies and a compliance function already. The basics below are grouped as things to verify, and the plan focuses on what is likely to be missing or thin. For a deeper check, start with these tools:
          </p>
          <div className="tools">
            <a href="/readiness-check">
              <strong>Readiness check</strong>
              <span>Test your programme against 47 ISO 27001 requirements.</span>
            </a>
            <a href="/soa-builder">
              <strong>SoA builder</strong>
              <span>Check applicability and justification across all 93 controls.</span>
            </a>
            <a href="/documents">
              <strong>Document checklist</strong>
              <span>See which documents are current, drafted or overdue.</span>
            </a>
            <a href="/ai-vendor">
              <strong>AI vendor check</strong>
              <span>Assess an AI supplier before you rely on it.</span>
            </a>
          </div>
        </section>
      )}

      <p className="disclaimer" role="note">
        <strong>Guidance, not legal advice.</strong> This plan helps you decide where to start. It does not replace advice from a qualified professional, and legal references are kept at topic level. Check current official guidance ({authorities(state.a)}) before you rely on it.
      </p>

      <section aria-labelledby="fw-h">
        <h2 id="fw-h">What applies to you</h2>
        {!has_uk(a) && (
          <p className="note-line">
            UK rules (UK GDPR and Cyber Essentials) are hidden because you did not choose the United Kingdom. UK GDPR can still apply if you offer goods or services to people in the UK.
          </p>
        )}
        <div className="fws">
          {vis.map((f) => (
            <article key={f.id} className={'fw tone-' + fw[f.id].tone}>
              <p className="fw-kind">{f.kind}</p>
              <h3>{f.name}</h3>
              <p className="verdict">{fw[f.id].label}</p>
              <p className="why">{fw[f.id].why}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="plan-h">
        <div className="sumrow">
          <h2 id="plan-h">Your 90-day plan</h2>
          <div className="meter-wrap" aria-label={doneCount + ' of ' + counted.length + ' actions done'}>
            <div className="meter">
              <div style={{ width: pct + '%' }} />
            </div>
            <span className="count">
              {doneCount} of {counted.length} done{doingCount > 0 ? ', ' + doingCount + ' under way' : ''}{naCount > 0 ? ', ' + naCount + ' not applicable' : ''}
            </span>
          </div>
        </div>

        <p className="legend" aria-label="What the labels mean">
          <span><span className="chip basis b-law">Legal requirement</span>a duty in the law itself</span>
          <span><span className="chip basis b-law-support">Supports a legal duty</span>helps you meet the law</span>
          <span><span className="chip basis b-deal">Contract, tender or audit</span>clients or auditors expect it</span>
          <span><span className="chip basis b-practice">Good practice</span>sensible, not required</span>
        </p>

        <div className="filters" role="group" aria-label="Filter by framework">
          <button className={'fchip' + (filter === 'all' ? ' on' : '')} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
            All actions
          </button>
          {vis.map((f) => (
            <button
              key={f.id}
              className={'fchip' + (filter === f.id ? ' on' : '')}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.short}
            </button>
          ))}
        </div>
        <div className="filters2">
          <label>
            <span>Owner</span>
            <select value={ownerFx} onChange={(e) => setOwnerF(e.target.value)}>
              <option value="all">Everyone</option>
              {owners.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Status</span>
            <select value={statusF} onChange={(e) => setStatusF(e.target.value)}>
              <option value="all">Any status</option>
              {STATUSES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          {(ownerFx !== 'all' || statusF !== 'all' || filter !== 'all') && (
            <button type="button" className="btn" onClick={() => { setOwnerF('all'); setStatusF('all'); setFilter('all'); }}>
              Clear filters
            </button>
          )}
          <p className="filters2-n" role="status">
            Showing {shown.length} of {plan.length} actions.
          </p>
        </div>

        {PHASES.map((p) => {
          const items = buildItems.filter((x) => x.phase === p.id);
          if (!items.length) return null;
          return (
            <div key={p.id} className="phase">
              <h3>
                {p.title} <span className="sub">{p.sub}</span>
              </h3>
              <ul className="acts">
                {items.map((x) => (
                  <ActionItem key={x.id} item={x} done={Boolean(state.d[x.id])} onToggle={() => toggle(x.id)} existing={covered(x)} vis={vis} {...aprops(x)} />
                ))}
              </ul>
            </div>
          );
        })}

        {verifyItems.length > 0 && (
          <details className="verify" open={filter !== 'all' ? true : undefined}>
            <summary>
              <strong>Verify what you likely have in place</strong>
              <span className="sub"> {verifyItems.length} actions. Check they are evidenced and reviewed, not rebuilt.</span>
            </summary>
            <ul className="acts">
              {verifyItems.map((x) => (
                <ActionItem key={x.id} item={x} done={Boolean(state.d[x.id])} onToggle={() => toggle(x.id)} existing={covered(x)} vis={vis} {...aprops(x)} />
              ))}
            </ul>
          </details>
        )}
      </section>

      <section aria-labelledby="gen-h" className="gen">
        <h2 id="gen-h">Turn the plan into documents</h2>
        <p className="lede">
          Generate a starter information security policy, AI use policy and incident plan, tailored to your answers.
        </p>
        <div className="row">
          <a className="btn primary linkbtn" href="/#policies">
            Generate starter documents
          </a>
          <a className="btn linkbtn" href="/#overview">
            See your readiness overview
          </a>
          <a className="btn linkbtn" href="/#risks">
            See your risk register
          </a>
        </div>
      </section>

      <section aria-labelledby="next-h" className="next">
        <h2 id="next-h">Go deeper with the other tools</h2>
        <div className="tools">
          <a href="/readiness-check">
            <strong>Readiness check</strong>
            <span>Score yourself against 47 ISO 27001 requirements.</span>
          </a>
          <a href="/soa-builder">
            <strong>SoA builder</strong>
            <span>Build your Statement of Applicability for all 93 controls.</span>
          </a>
          <a href="/documents">
            <strong>Document checklist</strong>
            <span>Track the documents auditors expect to see.</span>
          </a>
          <a href="/ai-vendor">
            <strong>AI vendor check</strong>
            <span>Check an AI supplier before you rely on it.</span>
          </a>
        </div>
      </section>

      <section className="toolbar" aria-label="Save and share">
        <button className="btn" onClick={copy}>
          Copy plan as text
        </button>
        <button className="btn" onClick={download}>
          Download CSV
        </button>
        <button className="btn" onClick={saveFile}>
          Save progress file
        </button>
        <label className="btn filebtn">
          Load progress file
          <input type="file" accept="application/json,.json" onChange={loadFile} />
        </label>
        <button className="btn" onClick={onEdit}>
          Edit my answers
        </button>
        <button className={'btn' + (armed ? ' danger' : '')} onClick={reset}>
          {armed ? 'Click again to clear everything' : 'Start over'}
        </button>
        <p className="note" role="status">
          {note}
        </p>
        {fallback && <textarea className="fallback" readOnly value={fallback} rows={8} onFocus={(e) => e.target.select()} />}
      </section>

      <p className="foot">
        Guidance to help you get started, not legal advice. Framework references are kept at topic level on purpose, so
        check the current official requirements before you certify. Your answers and progress stay in this browser and are
        never sent anywhere. Not sure what a word means? See the <a href="/#terms">plain-English terms</a>.
      </p>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState(load);
  const [theme, toggleTheme] = useTheme();
  const [hash, setHash] = useState(() => window.location.hash);
  const [sample, setSample] = useState(false);
  const stash = useRef(null);

  // Sample mode: the visitor's own saved plan is set aside and nothing from the sample is written to storage.
  const startSample = () => {
    stash.current = state;
    setSample(true);
    setState(sampleState());
  };
  const leaveSample = (fresh) => {
    const back = stash.current || { a: {}, d: {}, t: {}, r: {}, step: 'intro', qi: 0 };
    stash.current = null;
    setSample(false);
    setState(fresh ? { a: {}, d: {}, t: {}, r: {}, step: 'intake', qi: 0 } : { ...back, step: back.step === 'plan' || back.step === 'intake' ? back.step : 'intro' });
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setHash('');
    }
  };

  useEffect(() => {
    const h = () => setHash(window.location.hash);
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);

  useEffect(() => {
    if (!sample) save(state);
  }, [state, sample]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [hash, state.step, state.qi]);

  const hasAnswers = Object.keys(state.a).length > 0;
  const complete = QUESTIONS.every((q) => {
    const v = state.a[q.id];
    if (q.type === 'multi') return Array.isArray(v) && v.length > 0;
    return Boolean(v);
  });

  const docsView = hash === '#policies';
  const termsView = hash === '#terms';
  const risksView = hash === '#risks';
  const overviewView = hash === '#overview';
  const auditorView = hash === '#auditor';
  const evidenceView = hash === '#evidence';
  const goHome = () => setState((s) => ({ ...s, step: 'intro' }));

  const leaveDocs = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setHash('');
  };

  let view;
  let landing = false;
  if (termsView) {
    view = <Terms onBack={leaveDocs} />;
  } else if (auditorView) {
    view = <Auditor migrate={migrate} onBack={leaveDocs} />;
  } else if (evidenceView) {
    view = <Evidence state={state} onBack={leaveDocs} />;
  } else if (overviewView) {
    view = <Overview state={state} onBack={leaveDocs} />;
  } else if (risksView) {
    view = <Risks state={state} setState={setState} onBack={leaveDocs} />;
  } else if (docsView) {
    view = (
      <Docs
        answers={state.a}
        complete={complete}
        onBack={leaveDocs}
        onIntake={() => {
          leaveDocs();
          setState((s) => ({ ...s, step: 'intake', qi: 0 }));
        }}
      />
    );
  } else if (state.step === 'plan' && complete) {
    view = <Plan state={state} setState={setState} onEdit={() => setState((s) => ({ ...s, step: 'intake', qi: 0 }))} />;
  } else if (state.step === 'intake') {
    view = <Intake state={state} setState={setState} onDone={() => setState((s) => ({ ...s, step: 'plan' }))} />;
  } else {
    landing = true;
    view = (
      <Landing
        region={state.a && state.a.region}
        hasAnswers={hasAnswers}
        onSample={startSample}
        onStart={() => (sample ? leaveSample(true) : setState({ a: {}, d: {}, t: {}, r: {}, step: 'intake', qi: 0 }))}
        onResume={() => setState((s) => ({ ...s, step: complete ? 'plan' : 'intake' }))}
      />
    );
  }

  const sampleBar = sample ? (
    <div className="sample-bar" role="status">
      <p>
        <strong>Sample plan.</strong> This is an imaginary UK business with 50 to 249 people. Nothing you change here is saved.
      </p>
      <span>
        <button type="button" className="btn primary" onClick={() => leaveSample(true)}>Start my own plan</button>
        <button type="button" className="btn" onClick={() => leaveSample(false)}>Leave the sample</button>
      </span>
    </div>
  ) : null;

  if (landing) {
    return (
      <div className="lp-page">
        <header className="topbar">
          <div className="topbar-in lp-in">
            <Nav theme={theme} onTheme={toggleTheme} page="start" onHome={goHome} />
          </div>
        </header>
        {sampleBar}
        <main>{view}</main>
      </div>
    );
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <Nav theme={theme} onTheme={toggleTheme} page={termsView ? 'terms' : docsView ? 'docs' : risksView ? 'risks' : evidenceView ? 'evidence' : overviewView ? 'overview' : auditorView ? 'auditor' : 'start'} onHome={goHome} />
        </div>
      </header>
      {sampleBar}
      <div className="wrap">
        <main>{view}</main>
      </div>
    </>
  );
}
