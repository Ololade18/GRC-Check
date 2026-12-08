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
    owner: { s: 'done', ev: d(-40), rv: d(320), o: 'Managing director', n: 'Directors agreed who is responsible.', evl: [{ w: 'Board minute naming the security lead', l: 'Shared drive, Governance, Board minutes', by: 'Company secretary', at: d(-40) }] },
    policy: { s: 'done', ev: d(-30), rv: d(335), n: 'Approved at the board meeting.', evl: [{ w: 'Signed information security policy', l: 'Shared drive, Policies', by: 'Operations manager', at: d(-30) }] },
    assets: { s: 'done', ev: d(-25), rv: d(-3), o: 'IT lead', n: 'Spreadsheet of laptops, phones and cloud accounts.', evl: [{ w: 'Asset register spreadsheet', l: 'Shared drive, IT, Assets', by: 'IT lead', at: d(-420) }] },
    mfa: { s: 'done', ev: d(-12), rv: d(170), o: 'IT lead', n: 'Enforced for every user in the admin console.', evl: [{ w: 'Screenshot of the MFA enforcement report', l: 'Shared drive, IT, Evidence', by: 'IT lead', at: d(-12) }] },
    updates: { s: 'done' },
    admin: { s: 'doing', at: d(-4), o: 'IT lead', n: 'Creating separate admin accounts.' },
    malware: { s: 'doing', at: d(-9) },
    firewall: { s: 'blocked', n: 'Waiting for the broadband provider to change the router settings.' },
  };
  const r = { personaldata: { owner: 'Operations manager' }, mfa: { rl: 1, ri: 2 } };
  return { a, d: d1, t, r, step: 'plan', qi: 0 };
}
