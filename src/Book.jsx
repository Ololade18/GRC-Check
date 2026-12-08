import React, { useEffect, useRef, useState } from 'react';

// The homepage hero: a cloth-bound book. It opens itself on every visit,
// and can be opened by tap, key press or by dragging the cover sideways.
function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    return false;
  }
}

const FW = [
  { k: 'ukgdpr', n: 'UK GDPR' },
  { k: 'ndpa', n: 'Nigeria Data Protection Act' },
  { k: 'ce', n: 'Cyber Essentials' },
  { k: 'iso27001', n: 'ISO 27001' },
  { k: 'iso42001', n: 'ISO 42001' },
];

export default function Book({ onStart, onResume, hasAnswers, onHow, onPlan, onPolicies, onAuditor }) {
  const [open, setOpen] = useState(() => prefersReducedMotion());
  const coverRef = useRef(null);
  const pageRef = useRef(null);
  const backRef = useRef(null);
  const drag = useRef({ x: null, moved: false, p: 0, w: 1 });

  const openBook = () => {
    setOpen(true);
  };

  // Every visit: show the closed cover for a moment, then open it (skipped for reduced motion).
  useEffect(() => {
    if (open) return undefined;
    const t = window.setTimeout(openBook, 1400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // While closed, the page behind the cover must not be reachable with the keyboard or a screen reader.
  useEffect(() => {
    [pageRef.current, backRef.current].forEach((el) => {
      if (!el) return;
      if (open) {
        el.removeAttribute('inert');
        el.removeAttribute('aria-hidden');
      } else {
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
      }
    });
  }, [open]);

  const clearDrag = () => {
    const c = coverRef.current;
    if (c) {
      c.style.transition = '';
      c.style.transform = '';
    }
  };
  const onDown = (e) => {
    if (open) return;
    const d = drag.current;
    d.x = e.clientX;
    d.moved = false;
    d.p = 0;
    d.w = (coverRef.current ? coverRef.current.offsetWidth : 300) * 0.8;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {
      /* not all browsers allow capture here */
    }
  };
  const onMove = (e) => {
    const d = drag.current;
    if (d.x === null) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) d.moved = true;
    if (d.moved && coverRef.current) {
      d.p = Math.max(0, Math.min(1, -dx / d.w));
      coverRef.current.style.transition = 'none';
      coverRef.current.style.transform = 'rotateY(' + -d.p * 175 + 'deg)';
    }
  };
  const onUp = () => {
    const d = drag.current;
    if (d.x === null) return;
    const wasMoved = d.moved;
    const prog = d.p;
    d.x = null;
    d.moved = false;
    d.p = 0;
    clearDrag();
    if (!wasMoved || prog > 0.28) openBook();
  };
  const onCancel = () => {
    drag.current.x = null;
    drag.current.moved = false;
    clearDrag();
  };
  const onClick = (e) => {
    // Keyboard activation arrives as a click with no pointer detail.
    if (e.detail === 0 && !open) openBook();
  };

  const startLabel = hasAnswers ? 'Start again' : 'Start the 14 questions →';

  return (
    <div className={'bk' + (open ? ' is-open' : '')}>
      <div className="bk-book">
        <section className="bk-pg" ref={pageRef} aria-label="Start here">
          <p className="bk-eyebrow">Free compliance guide</p>
          <h1>
            One action, <span>many frameworks.</span>
          </h1>
          <p className="bk-lede">
            Answer 14 plain questions. Get one 90-day plan that shows which frameworks apply to you and which actions count for several at once.
          </p>
          <div className="bk-cta">
            {hasAnswers ? (
              <>
                <button type="button" className="btn primary" onClick={onResume}>
                  Continue where I left off
                </button>
                <button type="button" className="btn" onClick={onStart}>
                  {startLabel}
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn primary" onClick={onStart}>
                  {startLabel}
                </button>
                <button type="button" className="btn" onClick={onHow}>
                  See how it works
                </button>
              </>
            )}
          </div>
          <ol className="bk-chap" aria-label="How it works">
            <li>
              <b>I</b>
              <div>
                <button type="button" className="bk-link" onClick={onStart}>
                  The questions
                </button>{' '}
                <span>about 3 minutes</span>
              </div>
            </li>
            <li>
              <b>II</b>
              <div>
                <button type="button" className="bk-link" onClick={onPlan}>
                  Your plan
                </button>{' '}
                <span>90 days, in order</span>
              </div>
            </li>
            <li>
              <b>III</b>
              <div>
                <button type="button" className="bk-link" onClick={onPolicies}>
                  Your policies
                </button>{' '}
                <span>starter documents</span>
              </div>
            </li>
          </ol>
          <div className="bk-wp" aria-label="One action from a plan, with what it counts towards">
            <p className="bk-wp-h">One action, as it appears in your plan</p>
            <p className="bk-wp-t">Turn on multi-factor authentication for email and cloud services</p>
            <dl>
              <div><dt>UK GDPR</dt><dd>Security of processing (Art. 32)</dd></div>
              <div><dt>NDPA</dt><dd>Security of personal data</dd></div>
              <div><dt>Cyber Essentials</dt><dd>User access control</dd></div>
              <div><dt>ISO 27001</dt><dd>Annex A 8.5 Secure authentication</dd></div>
            </dl>
            <p className="bk-wp-e">Evidence: screenshot or report showing MFA enforced for all users.</p>
          </div>
          <p className="bk-aud">
            Auditor or consultant?{' '}
            <button type="button" className="bk-link" onClick={onAuditor}>
              Review a client&rsquo;s file
            </button>
          </p>
          <ul className="bk-proof">
            <li>Free</li>
            <li>No sign-up</li>
            <li>Nothing leaves your browser</li>
          </ul>
        </section>

        <div className="bk-cover" ref={coverRef}>
          <button
            type="button"
            className="bk-face bk-front"
            aria-expanded={open}
            aria-label="Open the book"
            tabIndex={open ? -1 : 0}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
            onClick={onClick}
          >
            <svg viewBox="4 2 112 112" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
              <defs>
                <mask id="bkm" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">
                  <rect width="120" height="120" fill="#fff" />
                  <path d="M60 90v11" stroke="#000" strokeWidth="6.5" />
                  <path d="M60 72v10" stroke="#000" strokeWidth="5.2" />
                  <path d="M60 56v9" stroke="#000" strokeWidth="4" />
                </mask>
              </defs>
              <path d="M42 106 L53 42 H67 L78 106 Z" fill="currentColor" stroke="none" mask="url(#bkm)" />
              <path d="M26 42H94" strokeWidth="6" />
              <path d="M45 13 L63 26" stroke="var(--bk-cover-accent)" strokeWidth="6" />
            </svg>
            <span className="bk-word">ÌLÀNÀ</span>
            <span className="bk-tag">A path through compliance</span>
            <span className="bk-hint">Tap or swipe to open</span>
          </button>

          <section className="bk-face bk-back" ref={backRef} aria-label="The idea">
            <p className="bk-eyebrow">The idea</p>
            <h2>One piece of work, many names.</h2>
            <div className="bk-fan">
              <svg viewBox="0 0 100 500" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 250H28" stroke="var(--fg)" />
                <path d="M28 250C62 250 62 50 100 50" stroke="var(--t-ukgdpr)" />
                <path d="M28 250C62 250 62 150 100 150" stroke="var(--t-ndpa)" />
                <path d="M28 250H100" stroke="var(--t-ce)" />
                <path d="M28 250C62 250 62 350 100 350" stroke="var(--t-iso27001)" />
                <path d="M28 250C62 250 62 450 100 450" stroke="var(--t-iso42001)" />
              </svg>
              <ul>
                {FW.map((f) => (
                  <li key={f.k} style={{ '--c': 'var(--t-' + f.k + ')' }}>
                    {f.n}
                  </li>
                ))}
              </ul>
            </div>
            <p className="bk-quote">The same work keeps getting renamed. Do the work once.</p>
          </section>
        </div>
        <span className="bk-ribbon" aria-hidden="true" />
      </div>
    </div>
  );
}
