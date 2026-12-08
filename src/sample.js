// A made-up, in-memory plan for the "Try the sample plan" button. It is never saved to the visitor's browser.
const day = 86400000;
const d = (n) => new Date(Date.now() + n * day).toISOString().slice(0, 10);

export function sampleState() {
  const a = {
    size: 'b3',
    data: ['staff', 'individuals'],
    special: 'no',
    ai: 'use',
    sells: ['business'],
    asked: 'yes',
    devices: 'yes',
    cloud: 'yes',
    suppliers: 'yes',
    owner: 'part',
    policies: ['infosec'],
    certs: ['ce'],
    region: ['uk'],
    goal: ['clients'],
  };
  const d1 = { owner: true, policy: true, assets: true, mfa: true, updates: true };
  const t = {
    owner: { s: 'done', ev: d(-40), rv: d(320), n: 'Directors agreed who is responsible.' },
    policy: { s: 'done', ev: d(-30), rv: d(335), n: 'Approved at the board meeting.' },
    assets: { s: 'done', ev: d(-25), rv: d(-3), n: 'Spreadsheet of laptops, phones and cloud accounts.' },
    mfa: { s: 'done', ev: d(-12), rv: d(170), n: 'Enforced for every user in the admin console.' },
    updates: { s: 'done' },
    admin: { s: 'doing', at: d(10), n: 'Creating separate admin accounts.' },
    malware: { s: 'doing', at: d(21) },
    firewall: { s: 'blocked', n: 'Waiting for the broadband provider to change the router settings.' },
  };
  const r = { personaldata: { owner: 'Operations manager' } };
  return { a, d: d1, t, r, step: 'plan', qi: 0 };
}
