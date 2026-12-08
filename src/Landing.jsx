import React from 'react';
import Book from './Book.jsx';

// Front page. Shown before the questions. Start buttons open the intake.
export default function Landing({ onStart, hasAnswers, onResume, onSample }) {
  // The front page always shows all the frameworks, whatever was saved from an earlier visit.
  const uk = true;
  const ng = true;
  const fws = [];
  if (uk) fws.push({ k: 'ukgdpr', n: 'UK GDPR', long: 'UK GDPR' });
  fws.push({ k: 'eugdpr', n: 'EU GDPR', long: 'the EU GDPR' });
  if (ng) fws.push({ k: 'ndpa', n: 'NDPA', long: 'the Nigeria Data Protection Act' });
  if (uk) fws.push({ k: 'ce', n: 'Cyber Essentials', long: 'Cyber Essentials' });
  fws.push({ k: 'iso27001', n: 'ISO 27001', long: 'ISO 27001' }, { k: 'iso42001', n: 'ISO 42001', long: 'ISO 42001' });
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
  const n = fws.length + 0;
  const count = words[n];
  const names = fws.map((f) => f.long);
  const joined = names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  const Count = count.charAt(0).toUpperCase() + count.slice(1);

  const go = (id) => () => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const startLabel = hasAnswers ? 'Start again' : 'Start the 14 questions →';

  const Cta = () => (
    <div className="cta">
      <button type="button" className="btn primary" onClick={onStart}>
        {startLabel}
      </button>
      {hasAnswers ? (
        <button type="button" className="btn" onClick={onResume}>
          Continue where I left off
        </button>
      ) : (
        <button type="button" className="btn" onClick={go('how')}>
          See how it works
        </button>
      )}
    </div>
  );

  return (
    <div className="lp">
      {/* Hero */}
      <section className="hero bkhero">
        <div className="lpw">
          <div className="bkintro">
            <p className="dictpill">
              <b>ÌLÀNÀ</b> <span className="mono">/ee-LAH-nah/</span> <em>noun, Yoruba</em> <span>A path; a way forward. Guidance.</span>
            </p>
          </div>
          <Book
            hasAnswers={hasAnswers}
            onStart={onStart}
            onResume={onResume}
            onHow={go('how')}
            onSample={onSample}
            onPlan={go('get')}
            onPolicies={() => {
              window.location.hash = '#policies';
            }}
            onAuditor={() => {
              window.location.hash = '#auditor';
            }}
          />
        </div>
      </section>

      {/* Frameworks */}
      <div className="fwstrip">
        <div className="lpw">
          <p>One plan covers</p>
          {fws.map((f) => (
            <span key={f.k} className="pill" style={{ '--c': 'var(--t-' + f.k + ')' }}>
              {f.n}
            </span>
          ))}
        </div>
      </div>

      {/* Overlap */}
      <section className="s">
        <div className="lpw overlap">
          <div className="head">
            <p className="eyebrow">The idea</p>
            <h2>Different rulebooks, same work.</h2>
            <p>
              The frameworks look separate, but they overlap heavily. ÌLÀNÀ does not hand you a checklist for each. It gives you one list of actions and shows which frameworks each action supports, so work is never done twice.
            </p>
          </div>
          <div className="flow" aria-label="One action serving several frameworks">
            <div className="one">
              <small>One piece of work</small>
              Turn on multi-factor authentication
            </div>
            <div className="arrow" aria-hidden="true">
              ↓
            </div>
            {uk && (
              <div className="frow" style={{ '--c': 'var(--t-ukgdpr)' }}>
                <b>UK GDPR</b>
                <span>Security of processing (Art. 32)</span>
              </div>
            )}
            <div className="frow" style={{ '--c': 'var(--t-eugdpr)' }}>
              <b>EU GDPR</b>
              <span>Security of processing (Art. 32)</span>
            </div>
            {ng && (
              <div className="frow" style={{ '--c': 'var(--t-ndpa)' }}>
                <b>NDPA</b>
                <span>Appropriate security measures</span>
              </div>
            )}
            {uk && (
              <div className="frow" style={{ '--c': 'var(--t-ce)' }}>
                <b>Cyber Essentials</b>
                <span>User access control</span>
              </div>
            )}
            <div className="frow" style={{ '--c': 'var(--t-iso27001)' }}>
              <b>ISO 27001</b>
              <span>A.8.5 Secure authentication</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="s alt" id="how">
        <div className="lpw">
          <div className="head">
            <p className="eyebrow">How it works</p>
            <h2>From “where do I start?” to a plan in three minutes.</h2>
          </div>
          <ol className="steps">
            <li>
              <h3>Answer 14 plain questions</h3>
              <p>How big you are, what data you hold, whether you use AI, who you sell to and where you operate. Nothing needs a glossary.</p>
            </li>
            <li>
              <h3>See what applies to you</h3>
              <p>Each framework gets a verdict and a one-line reason. It says “not yet” as often as “do now”.</p>
            </li>
            <li>
              <h3>Follow your 90-day plan</h3>
              <p>Actions in three phases, each marked as a legal requirement, a contract or audit expectation, or good practice, with what happens if you skip it.</p>
            </li>
            <li>
              <h3>Turn it into documents</h3>
              <p>Starter policies tailored to your answers: information security, AI use, and incident and breach response. Open them in Word.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* What you get */}
      <section className="s" id="get">
        <div className="lpw">
          <div className="head">
            <p className="eyebrow">What you get</p>
            <h2>Practical, not theoretical.</h2>
            <p>Everything is written for someone who has never read a standard, with the technical references tucked behind each action for people who want them.</p>
          </div>
          <div className="grid">
            <article className="card" style={{ '--c': 'var(--gold)' }}>
              <div className="ic">1</div>
              <h3>A clear verdict per framework</h3>
              <p>Required by law, do now, plan next, later or not needed, each with the reason.</p>
            </article>
            <article className="card" style={{ '--c': 'var(--t-ukgdpr)' }}>
              <div className="ic">2</div>
              <h3>Why each action matters</h3>
              <p>Legal, contractual or good practice, plus the consequence of leaving it undone.</p>
            </article>
            <article className="card" style={{ '--c': 'var(--t-ndpa)' }}>
              <div className="ic">3</div>
              <h3>UK and Nigeria</h3>
              <p>Choose either or both. The plan, documents and breach steps name the right regulator, the ICO or the NDPC.</p>
            </article>
            <article className="card" style={{ '--c': 'var(--t-iso27001)' }}>
              <div className="ic">4</div>
              <h3>Larger organisations too</h3>
              <p>With 250 or more staff, the plan checks what you already have instead of starting from scratch.</p>
            </article>
            <article className="card" style={{ '--c': 'var(--t-iso42001)' }}>
              <div className="ic">5</div>
              <h3>Starter policies</h3>
              <p>With “who this is for”, an asset inventory, review triggers and a calendar reminder you can download.</p>
            </article>
            <article className="card" style={{ '--c': 'var(--gold)' }}>
              <div className="ic">6</div>
              <h3>Tools to go deeper</h3>
              <p>Audit readiness check, Statement of Applicability builder, document checklist and AI vendor check.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Audience */}
      <section className="s alt" id="for">
        <div className="lpw">
          <div className="head">
            <p className="eyebrow">Who it is for</p>
            <h2>Built for people who have to figure it out.</h2>
          </div>
          <div className="aud">
            <div>
              <h3>Small business owners</h3>
              <p>A client sent a security questionnaire and nobody owns security. Start here and know what to do on Monday.</p>
            </div>
            <div>
              <h3>Larger organisations</h3>
              <p>You have policies and a team. Use it as a gap check against the frameworks, then go deeper with the tools.</p>
            </div>
            <div>
              <h3>Consultants and auditors</h3>
              <p>Hand it to a client who is just starting out, and challenge the verdicts where you disagree.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Honesty */}
      <section className="s">
        <div className="lpw honest">
          <div className="head">
            <p className="eyebrow">Straight talk</p>
            <h2>Honest about what it is.</h2>
            <p>A compliance tool that oversells itself is worse than none, so here are the limits up front.</p>
          </div>
          <ul>
            <li>
              <b>Guidance, not legal advice.</b>
              <span>It helps you decide where to start. Check current guidance from the ICO, the NCSC and the NDPC before you rely on it.</span>
            </li>
            <li>
              <b>Your answers stay with you.</b>
              <span>No sign-up and no backend. Everything is saved in your own browser and never sent anywhere.</span>
            </li>
            <li>
              <b>It does not replace an audit.</b>
              <span>The plan tells you where to look. It cannot tell you whether you would pass.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Final CTA */}
      <section className="s final">
        <div className="lpw">
          <div className="box">
            <p className="eyebrow">Ready?</p>
            <h2 style={{ marginTop: '0.8rem' }}>Find your path.</h2>
            <p>14 questions, about three minutes, and one plan you can start on today.</p>
            <Cta />
          </div>
        </div>
      </section>

      <div className="lpw">
      <p className="lpfine">
        Guidance to help you get started, not legal advice. Framework references are kept at topic level on purpose, so check the current official requirements before you certify. Not sure what a word means? See the <a href="/#terms">plain-English terms</a>.
      </p>
      </div>
    </div>
  );
}
