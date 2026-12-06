// Starter document builders. Each builder returns a document object:
// { title, meta: [[label, value]], todo: [string], sections: [{ title, why?, blocks }] }
// Block types: p, ul, ol, table. Square brackets mark text the user must fill in.
// Guidance only, not legal advice.

const P = (text) => ({ t: 'p', text });
const H = (text) => ({ t: 'h', text });
const UL = (items) => ({ t: 'ul', items });
const OL = (items) => ({ t: 'ol', items });
const T = (head, rows) => ({ t: 'table', head, rows });
const S = (title, blocks, why) => ({ title, blocks, why });

const has = (a, k, v) => (Array.isArray(a[k]) ? a[k] : []).includes(v);

const holdsPersonal = (a) => ['staff', 'individuals', 'orgs', 'suppliers'].some((v) => has(a, 'data', v));

// Names of the data protection law(s) and regulator(s) that apply, from where the business operates.
const laws = (a) => {
  const l = [];
  if (has(a, 'region', 'uk')) l.push('UK GDPR');
  if (has(a, 'region', 'nigeria')) l.push('the Nigeria Data Protection Act (NDPA)');
  if (has(a, 'region', 'eu')) l.push('the EU GDPR');
  if (has(a, 'region', 'other')) l.push(l.length ? 'the data protection laws of the other countries where we operate' : 'the data protection law of each country where we operate');
  return l.length ? l.join(' and ') : 'the data protection law that applies to us';
};
const regulators = (a) => {
  const r = [];
  if (has(a, 'region', 'uk')) r.push('the ICO (ico.org.uk)');
  if (has(a, 'region', 'nigeria')) r.push('the NDPC (ndpc.gov.ng)');
  if (has(a, 'region', 'eu')) r.push('your national data protection authority (edpb.europa.eu lists them)');
  if (has(a, 'region', 'other')) r.push('the data protection regulator in each other country where we operate');
  return r.length ? r.join(' and ') : 'the data protection regulator';
};

const isLarge = (a) => a.size === 'b4' || a.size === 'b5';

// "Who this is for": a short audience section placed after Purpose and Scope.
const whoFor = (a, d, kind) => {
  const large = isLarge(a);
  const reach = large
    ? ` It applies across all of our business units, offices and subsidiaries [list the entities covered]. Local procedures may add detail but must not fall below it.`
    : '';
  if (kind === 'isp') {
    return S('Who this is for', [
      P(`This policy is written for everyone at ${d.biz}, and each group has a different part to play.${reach}`),
      UL([
        'All staff, contractors and temporary workers: to know what is expected of you each day. The sections on accounts, devices, updates and reporting are the ones that affect you most.',
        'Managers and team leaders: to approve access for your team, make sure people follow the rules, and pass on any concern straight away.',
        `IT and technical staff: to carry out the technical controls in this policy and keep the evidence that they work.${large ? ' Local IT teams and regional offices follow the same standard.' : ''}`,
        `${d.ownerName} and directors: to own this policy, keep it up to date and make sure the time and budget are there to follow it.`,
        'Suppliers and third parties with access to our systems or information: to follow these rules, or equivalent ones, as set out in their contract.',
        'Clients, auditors and regulators: to see how we protect information when they ask. Share the approved version, not a draft.',
      ]),
    ]);
  }
  if (kind === 'ai') {
    return S('Who this is for', [
      P(`This policy is written for everyone at ${d.biz} who might use, buy or build AI, including tools that have AI switched on by default.${reach}`),
      UL([
        'Everyone who uses AI tools for work: to know what you may and may not enter, and how to check what the tool gives you.',
        'Managers: to approve requests for new tools and to make sure your team follows the rules.',
        'People who buy or connect tools: to run the supplier checks before anything is approved.',
        `${d.ownerName} and directors: to keep the tool register and the policy up to date.`,
        'Contractors and suppliers working for us: to follow the same rules when they handle our information.',
      ]),
    ]);
  }
  return S('Who this is for', [
    P(`This plan is written for everyone at ${d.biz}, because the first minutes of an incident depend on whoever notices it.${reach}`),
    UL([
      'Everyone: to recognise an incident and know how to report it, straight away and without blame.',
      'The incident lead and deputy: to take charge, make decisions and keep the log.',
      'IT and technical staff: to contain the problem and preserve evidence.',
      'Directors and managers: to approve major decisions, talk to clients and sign off notifications.',
      `${large ? 'The Data Protection Officer or privacy lead, legal and communications: ' : 'Whoever handles legal and communications advice: '}to judge whether a breach must be reported and what to say.`,
    ]),
  ]);
};

// "Review this when...": events that should trigger a review, not just the calendar.
const reviewWhen = (a, d, kind) => {
  const eu = has(a, 'region', 'eu');
  const lead = `This ${kind === 'irp' ? 'plan' : 'policy'} is reviewed at least every ${d.months} months. It is also reviewed straight away when any of the following happens, even if the date has not come round yet:`;
  const common = [
    `The law or regulator guidance changes (for example from ${regulators(a)}).`,
    `${d.ownerName} or another key owner leaves or changes role.`,
    'We merge with, buy or sell part of a business, or open or close an office.',
    'An audit, a client review or a certification body raises a finding.',
  ];
  const own =
    kind === 'isp'
      ? [
          'We adopt a new system, cloud service or supplier that will hold our information.',
          'A security incident or near miss shows a gap in these rules.',
          'We start allowing personal devices, remote working or AI tools.',
          'Our asset inventory changes significantly.',
        ]
      : kind === 'ai'
      ? [
          'We add a new AI tool, or an existing tool adds an AI feature.',
          'An AI supplier changes its terms or how it uses our data.',
          'An incident involves AI, or a client raises a concern about it.',
          'We start building or selling AI.',
          ...(eu ? ['The EU AI Act or other AI rules change in a way that affects what we do.'] : []),
        ]
      : [
          'After every real incident and every practice exercise.',
          'A contact in this plan changes, including the insurer, the incident lead or the deputy.',
          'We sign a contract with an earlier notification deadline than we planned for.',
          'We introduce a new system that holds personal data.',
        ];
  return S('Review this when…', [P(lead), UL([...own, ...common])]);
};

export const DOC_LIST = [
  { id: 'isp', label: 'Information security policy', file: 'information-security-policy' },
  { id: 'ai', label: 'AI use policy', file: 'ai-use-policy' },
  { id: 'irp', label: 'Incident and breach plan', file: 'incident-and-breach-plan' },
];

const metaRows = (d) => [
  ['Document owner', d.ownerName + ', ' + d.ownerRole],
  ['Approved by', d.approver],
  ['Version', '1.0'],
  ['Date', d.dateStr],
  ['Next review', d.nextReview],
];

export function buildISP(a, d) {
  const byod = a.devices === 'yes';
  const cloud = a.cloud === 'yes';
  const suppliers = a.suppliers === 'yes' || cloud;
  const special = a.special === 'yes';
  const personal = holdsPersonal(a);
  const usesAI = a.ai !== 'none';
  const wantsCE = !has(a, 'certs', 'ce') && !has(a, 'certs', 'cep') && (has(a, 'sells', 'public') || a.asked === 'yes');

  const sections = [
    S('Purpose', [
      P(
        `This policy sets out how ${d.biz} protects the information it holds and the systems it relies on. It exists so that everyone who works for us knows what is expected, so that customers and partners can trust us with their information, and so that we meet our legal duties, including under ${laws(a)}.`
      ),
    ]),
    S('Scope', [
      P(
        `This policy applies to everyone who works for ${d.biz}, including employees, directors, contractors and temporary staff. It covers all information we hold, in any form, and all devices, accounts, networks and online services used to work with it${
          byod ? ', including personal devices used for work' : ''
        }.`
      ),
    ]),
    whoFor(a, d, 'isp'),
    S('Roles and responsibilities', [
      UL([
        `${d.ownerName} (${d.ownerRole}) is responsible for information security and data protection, and for keeping this policy up to date.`,
        'Directors approve this policy and make sure the time and money needed to follow it are available.',
        'Everyone is responsible for following this policy and for reporting any security concern straight away.',
      ]),
    ]),
    S(
      'Assets and inventory',
      [
        P(
          'We keep an inventory of the devices, software, cloud services and information we rely on, and note which of them hold personal or client data. Every item has a named owner. Anything not on the list is not approved for use with our information.'
        ),
        UL([
          'The inventory is kept in [location of the inventory] and maintained by [Name].',
          'It is updated whenever we buy, set up, change or retire a device, system or service.',
          'It is reviewed in full at least once a year, and the review is recorded.',
        ]),
        T(
          ['Asset', 'Type', 'Owner', 'Holds personal or client data?', 'Location', 'Last reviewed'],
          [['[Asset name]', '[Device, software, cloud service or information]', '[Name]', '[Yes or no]', '[Where it is kept]', '[Date]']]
        ),
      ],
      'auditors for ISO 27001 and Cyber Essentials expect to see an inventory first'
    ),
    S('Accounts, passwords and access', [
      UL([
        'Every person has their own account. Accounts and passwords are never shared.',
        'Multi-factor authentication is turned on for email, cloud services and all administrator accounts.',
        'Passwords are long and unique, and are kept in an approved password manager. They are never written down or reused between systems.',
        'People receive only the access they need to do their job.',
        'Administrator accounts are used for administration only, not for everyday email or browsing.',
        'Administrator access is reviewed every three months, and all other access at least once a year.',
      ]),
    ]),
    S('Devices', [
      UL([
        'Every device used for work is kept up to date, has malware protection switched on, locks automatically after a short period of inactivity, and uses disk encryption where the device supports it.',
        'Default passwords are changed on all devices and equipment, and software and accounts that are no longer needed are removed.',
        'A lost or stolen device is reported immediately so that access can be removed.',
      ]),
    ]),
  ];

  if (byod) {
    sections.push(
      S(
        'Personal devices used for work',
        [
          P('Personal phones and laptops may be used for work only if they meet the device rules in this policy.'),
          UL([
            'Work information is accessed through approved apps or a work profile wherever possible.',
            'Client information is not stored on a personal device unless a director has approved it.',
            'We may remove work information and access from a personal device if it is lost, or when the person leaves.',
          ]),
        ],
        'staff use their own devices for work'
      )
    );
  }

  sections.push(
    S('Software updates', [
      P(
        'Operating systems, browsers, apps and firmware are set to update automatically wherever possible. Updates that fix critical or high-risk security flaws are installed within 14 days of release. Software that no longer receives security updates is replaced or removed.'
      ),
    ]),
    S('Network and firewall', [
      UL([
        'A firewall is switched on for our network and on every device.',
        'Default passwords on routers and network equipment are changed, and administration pages are not exposed to the internet.',
        'Office Wi-Fi uses strong encryption and a strong password, and guests use a separate network where possible.',
        'When working on public Wi-Fi, people use mobile data or a trusted VPN for anything confidential.',
      ]),
    ])
  );

  if (cloud) {
    sections.push(
      S(
        'Cloud services',
        [
          UL([
            'Only approved cloud services are used for business information.',
            'Each service is recorded in our asset list with a named owner.',
            'Sharing links are restricted to named people wherever possible.',
            'Administrator settings for each important service are reviewed at least twice a year.',
          ]),
        ],
        'you use cloud services'
      )
    );
  }

  const handling = [
    P('We use three simple levels so that people know how careful to be.'),
    T(
      ['Level', 'Meaning', 'Examples', 'Handling'],
      [
        ['Public', 'Meant for anyone to see', 'Website content, published marketing', 'No special handling'],
        ['Internal', 'For people working here only', 'Internal procedures, plans', 'Share only inside the business'],
        [
          'Confidential',
          'Would cause harm if disclosed',
          'Client information, personal data, contracts, financial records',
          'Limit access to those who need it and share only through approved services',
        ],
      ]
    ),
  ];
  if (personal) {
    handling.push(P(`Personal data is handled in line with ${laws(a)} and our privacy information, and is kept only as long as we need it.`));
  }
  if (usesAI) {
    handling.push(P('Staff use of AI tools follows our AI Use Policy.'));
  }
  sections.push(S('Handling information', handling));

  if (special) {
    sections.push(
      S(
        'Sensitive information',
        [
          P(
            `We hold sensitive information, such as health information, data about children or biometric data. This is always treated as Confidential. Access is limited to named people, and any new use of it needs approval from ${d.ownerName} and, where required, a data protection impact assessment.`
          ),
        ],
        'you handle sensitive data'
      )
    );
  }

  sections.push(
    S('Backups', [
      UL([
        'Important information is backed up automatically to a separate location.',
        'At least one backup copy cannot be changed or deleted from our main network.',
        'We test restoring from backup at least twice a year and record the result.',
      ]),
    ])
  );

  if (suppliers) {
    sections.push(
      S(
        'Suppliers',
        [
          UL([
            'We keep a list of suppliers that handle our information or look after our systems.',
            'Suppliers that process personal data on our behalf sign a written data processing agreement.',
            'Before we start with an important supplier, and at least once a year after that, we check their security, for example through certificates or a short questionnaire.',
            'Suppliers are told how to report an incident to us.',
          ]),
        ],
        a.suppliers === 'yes' ? 'outside suppliers handle your data or systems' : 'you use cloud services'
      )
    );
  }

  sections.push(
    S('People joining, moving and leaving', [
      UL([
        'New starters receive their accounts, equipment, a copy of this policy and security training in their first week.',
        'When someone changes role, their access is reviewed.',
        'When someone leaves, their access is removed on their last day and all equipment is returned.',
      ]),
    ]),
    S('Training and awareness', [
      P(
        `Everyone receives security awareness training when they join and at least once a year. It covers spotting phishing, passwords, handling information safely${
          usesAI ? ', using AI tools safely' : ''
        } and how to report a problem. We keep a record of who has attended.`
      ),
    ]),
    S('Working away from the office', [
      UL([
        'Screens are locked when left unattended.',
        'Confidential information is not worked on where others can see the screen.',
        'Paper records containing confidential information are kept secure and shredded when no longer needed.',
        'Visitors to our premises are supervised.',
      ]),
    ]),
    S('Reporting problems', [
      P(
        `Anyone who suspects a security incident, a lost device or a mistake involving information must tell ${d.ownerName} straight away. Nobody will be blamed for reporting a concern in good faith. Our Incident and Data Breach Response Plan sets out what happens next.`
      ),
    ])
  );

  if (wantsCE) {
    sections.push(
      S(
        'Certification',
        [
          P(
            'We intend to obtain Cyber Essentials certification by [target date] and to renew it every 12 months. This policy is written to support those requirements.'
          ),
        ],
        'clients or tenders are asking for security assurance'
      )
    );
  }

  sections.push(
    S('Review and compliance', [
      P(
        `Failure to follow this policy may lead to disciplinary action. Questions go to ${d.ownerName}.`
      ),
    ]),
    reviewWhen(a, d, 'isp')
  );

  return {
    title: 'Information Security Policy',
    meta: metaRows(d),
    todo: [
      'Fill in every highlighted [placeholder].',
      'Check each statement is true for your business today. A policy that promises multi-factor authentication or tested backups must match what you actually do. If something is not yet true, put it in your plan and adjust the wording until it is.',
      'Ask a director to approve it, then record the date and version.',
      'Tell all staff where to find it and keep a record that they have read it.',
    ],
    sections,
  };
}

export function buildAI(a, d) {
  const ai = a.ai;
  const special = a.special === 'yes';
  const asked = has(a, 'sells', 'business') || has(a, 'sells', 'public') || a.asked === 'yes';

  if (ai === 'none') {
    return {
      title: 'AI Use Policy',
      meta: metaRows(d),
      todo: [
        'Fill in every highlighted [placeholder].',
        'Review this policy when anyone proposes using an AI tool. Many everyday tools now include AI features that are switched on by default, so check your settings.',
        'Ask a director to approve it, then tell all staff.',
      ],
      sections: [
        S('Purpose', [
          P(
            `At the time of writing, ${d.biz} does not use AI tools for business work. This short policy sets the rule that applies until that changes.`
          ),
        ]),
        whoFor(a, d, 'ai'),
        S('Rules', [
          UL([
            'Staff must not enter business, client or personal information into any AI tool, including free chatbots, unless it has been approved.',
            'AI features inside tools we already use, such as writing assistants or meeting summaries, count as AI tools and need approval before they are switched on.',
            `To request a tool, send ${d.ownerName} the name of the tool, what it is for and what information it would see. The request is assessed using our AI supplier checks before a decision is made.`,
          ]),
        ]),
        S('Review', [P(`Questions about this policy go to ${d.ownerName}.`)]),
        reviewWhen(a, d, 'ai'),
      ],
    };
  }

  const sections = [
    S('Purpose', [
      P(
        `This policy explains how ${d.biz} uses artificial intelligence safely. We want the benefits of AI tools while protecting our clients, our people and our reputation. A person remains responsible for everything that leaves the business, whether or not AI helped to produce it.`
      ),
    ]),
    S('Scope', [
      P(
        'This policy applies to everyone who works for us. It covers generative AI chatbots and assistants, AI features built into other software, browser extensions and plug-ins that use AI, and AI agents that can act on our behalf.'
      ),
    ]),
    whoFor(a, d, 'ai'),
    S('Approved tools', [
      P(
        'Only tools on our AI tool register may be used for business work. The register records each tool, what it is used for, what information it may see and who approved it.'
      ),
      T(
        ['Tool', 'Used for', 'Information allowed', 'Approved by', 'Date'],
        [['[Tool name]', '[Purpose]', '[Public or internal only]', '[Name]', '[Date]']]
      ),
    ]),
    S('What must never be entered', [
      UL([
        'Client information, or anything covered by a contract or confidentiality agreement, unless the tool has been approved for that information.',
        'Personal data such as names, contact details or account details, unless the tool has been approved for it and a data processing agreement is in place.',
        ...(special
          ? ['Sensitive information we hold, such as health information or data about children. This is never entered into an AI tool without written approval from a director.']
          : []),
        'Passwords, access keys or security details.',
        'Source code, designs or financial information that is not public, unless the tool has been approved for it.',
      ]),
    ]),
    S('Using AI output responsibly', [
      UL([
        'Check AI output for accuracy before using it. AI can produce confident answers that are wrong.',
        'Look out for bias and unfair assumptions, especially in anything that affects people.',
        'Do not present AI output as expert advice without review by a suitably qualified person.',
        'Be careful with copyright and ownership. The rules on AI-generated material are still developing, so check before publishing it commercially.',
      ]),
    ]),
    S('Accounts and settings', [
      UL([
        'Use business accounts, not personal accounts, and turn on multi-factor authentication.',
        'Where the setting exists, turn off the option that lets the provider train its models on our information.',
        'Do not install unapproved plug-ins, extensions or agents, especially any that can read email or files.',
      ]),
    ]),
    S('Approving a new AI tool', [
      OL([
        'Describe the tool, what it is for and what information it would see.',
        'Check the provider: where information is stored, whether it is used for training, how long it is kept, the security certificates held and the contract terms. Our AI supplier checks help with this.',
        `${d.ownerName} decides, and the decision is recorded in the AI tool register.`,
        'Approved tools are reviewed at least once a year.',
      ]),
    ]),
  ];

  if (asked) {
    sections.push(
      S(
        'Telling clients',
        [
          P(
            'If a client contract or tender requires us to say when AI is used on their work, we do so. We answer client questions about our use of AI honestly, using this policy and our AI tool register as the source.'
          ),
        ],
        'you sell to businesses or the public sector, or clients ask for assurance'
      )
    );
  }

  if (ai === 'build') {
    const eu = has(a, 'region', 'eu');
    sections.push(
      S(
        'AI in the products and services we sell',
        [
          UL([
            'Before release, each AI feature has a written purpose, a named owner, and a risk and impact assessment covering errors, bias, misuse and leakage of information.',
            'Each feature is tested on realistic data before release and again after significant changes.',
            'We decide where a person can review, override or switch off the AI, and we build that in.',
            'Data used to train or test AI is used lawfully, is documented, and does not include information we have no right to use.',
            'Customers are told in plain language when they are dealing with AI and what its limits are.',
            'We monitor performance and complaints after release, and serious problems are handled as incidents.',
            `Where AI processes personal data in a way likely to be high risk, we complete a data protection impact assessment first. Where AI makes decisions with legal or similarly significant effects on people, we take advice on the rules on automated decisions under ${laws(a)}.`,
            ...(eu
              ? ['Because we operate in the EU, we check whether the EU AI Act applies to each AI system we place on the EU market or whose output is used there, and we record the result.']
              : []),
          ]),
        ],
        'you build or add AI into what you sell'
      )
    );
  }

  sections.push(
    S('If something goes wrong', [
      P(
        `If information is entered into an AI tool by mistake, or AI output causes harm or a complaint, tell ${d.ownerName} straight away. It is handled as an incident under our Incident and Data Breach Response Plan.`
      ),
    ]),
    S('Roles and review', [
      P(
        `${d.ownerName} (${d.ownerRole}) owns this policy and the AI tool register.`
      ),
    ]),
    reviewWhen(a, d, 'ai')
  );

  return {
    title: 'AI Use Policy',
    meta: metaRows(d),
    todo: [
      'Fill in every highlighted [placeholder], and add each approved tool to the register table.',
      'Check the rules match how your team works. If people already use tools that are not on the register, decide whether to approve them or stop using them.',
      'Ask a director to approve it, then tell all staff and keep a record that they have read it.',
    ],
    sections,
  };
}

export function buildIRP(a, d) {
  const special = a.special === 'yes';
  const usesAI = a.ai !== 'none';
  const suppliers = a.suppliers === 'yes';
  const eu = has(a, 'region', 'eu');
  const public_ = has(a, 'sells', 'public');
  const personal = holdsPersonal(a);

  const examples = [
    'A lost or stolen laptop, phone or storage device.',
    'An email containing personal or confidential information sent to the wrong person.',
    'A phishing email that someone clicked or replied to, or an account that may have been taken over.',
    'Malware or ransomware on a device or system.',
    'Someone accessing information they should not be able to see.',
    'A supplier telling us they have been breached.',
    ...(usesAI ? ['Confidential or personal information entered into an AI tool by mistake.'] : []),
    'A system failure that stops us working or makes information unavailable.',
  ];

  const uk = has(a, 'region', 'uk');
  const ng = has(a, 'region', 'nigeria');
  const notify = [
    ...(uk
      ? [
          `The ICO: if a breach of personal data is likely to result in a risk to people's rights and freedoms, we report it to the Information Commissioner's Office without undue delay and within 72 hours of becoming aware of it. Reports are made at ico.org.uk, or by calling the ICO helpline.`,
        ]
      : []),
    ...(ng
      ? [
          `The NDPC: if a breach of personal data is likely to result in a risk to people's rights and freedoms, we notify the Nigeria Data Protection Commission within 72 hours of becoming aware of it. We follow the current reporting process published at ndpc.gov.ng.`,
        ]
      : []),
    ...(eu
      ? [
          `The EU data protection authority: if a breach of personal data is likely to result in a risk to people's rights and freedoms, we report it to the supervisory authority without undue delay and within 72 hours of becoming aware of it. If we operate in several EU countries we check which authority is our lead authority. We follow the process on that authority's website.`,
        ]
      : []),
    ...(!uk && !ng && !eu ? ['The data protection regulator: we report notifiable breaches within the deadline set by the law that applies to us.'] : []),
    'The people affected: if the breach is likely to result in a high risk to them, we tell them without undue delay, in clear language. We explain what happened, the likely consequences, what we have done and what they can do to protect themselves.',
    'If we decide not to report, we record the reasons.',
    'Our clients: where we handle personal data on behalf of a client, we tell them without undue delay and follow our contract with them. Contracts can set shorter deadlines, so we check each one.',
    ...(public_ ? ['Public sector contracts often require notice of a security incident within a set time. We check the contract straight away.'] : []),
    'Our insurer: if we have cyber insurance, we contact the insurer early, because policies often set conditions on notice. Insurer and policy number: [insurer and policy number].',
    'The police: serious cyber crime and fraud are reported to the police through the national reporting service.',
    ...(eu && uk ? ['Because we operate in the EU, we may also have to notify an EU data protection authority. We take advice promptly.'] : []),
  ];

  const sections = [
    S('Purpose and scope', [
      P(
        `This plan sets out what ${d.biz} does when something goes wrong with information or systems. It applies to everyone who works for us. Its aim is to limit harm, meet our legal duties and learn from what happened.`
      ),
    ]),
    whoFor(a, d, 'irp'),
    S('What counts as an incident', [
      P('An incident is anything that threatens the security of our information or systems, or that might have. This includes near misses. Examples:'),
      UL(examples),
    ]),
    S('Roles', [
      T(
        ['Role', 'Who', 'What they do'],
        [
          ['Incident lead', `${d.ownerName}`, 'Leads the response, makes decisions and keeps the record'],
          ['Deputy', '[Name]', 'Covers when the lead is not available'],
          ['Director', `${d.approver}`, 'Approves notifications to the regulator, clients and affected people'],
          ...(suppliers ? [['IT support', '[Supplier name and contact]', 'Helps with technical containment and recovery']] : []),
        ]
      ),
      P('Contact details for these people are kept in [location, for example a printed sheet and a shared contact list that does not depend on our systems].'),
    ]),
    S(
      'Response steps',
      [
        H('1. Report straight away'),
        UL([
          `Tell ${d.ownerName} by [phone number or messaging channel] as soon as you notice a problem. Do not wait to be sure.`,
          'Say what happened, when, and what information or systems are involved.',
          'Do not delete anything or try to fix it alone. Evidence matters.',
        ]),
        H('2. Contain'),
        UL([
          'Disconnect affected devices from the network, but do not switch them off unless told to.',
          'Change passwords and remove access for any affected account.',
          'Recall or block messages where possible, and ask recipients of wrongly sent information to delete it.',
        ]),
        H('3. Assess'),
        UL([
          'What information is involved, and does it include personal data?',
          'How many people could be affected, and who are they?',
          'Is any of it sensitive, such as health information or data about children?',
          'Could it cause harm, such as identity theft, financial loss, distress or discrimination?',
          'Was the information protected, for example by encryption, and is the problem still happening?',
        ]),
        H('4. Decide who must be told'),
        UL(notify),
        H('5. Recover'),
        UL([
          'Restore from backups where needed and check the restored systems before using them.',
          'Watch closely for repeat activity.',
          `${d.ownerName} confirms when normal working can resume.`,
        ]),
        H('6. Learn'),
        UL([
          'Hold a review within 14 days: what happened, why, and what worked and did not.',
          'Update policies, training and our risk register, and record each action with an owner and a date.',
        ]),
      ]
    ),
  ];

  if (personal) {
    sections.push(
      S('Timeline', [
        P(`These are our own targets. For a notifiable personal data breach, the reporting deadline under the law is 72 hours from becoming aware of it, and it is reported to ${regulators(a)}.`),
        T(
          ['When', 'What'],
          [
            ['Straight away', 'Report to the incident lead and start containing'],
            ['Within 24 hours', 'Assess the incident and decide whether the regulator must be told'],
            ['Within 72 hours', 'Report to the regulator if required, and tell affected people if the risk is high'],
            ['Within 14 days', 'Complete the review and agree actions'],
          ]
        ),
      ])
    );
  }

  if (special) {
    sections.push(
      S(
        'Sensitive information',
        [
          P(
            'An incident involving sensitive information, such as health information or data about children, is treated as high priority. We assume the risk to people is higher and tell the directors straight away.'
          ),
        ],
        'you handle sensitive data'
      )
    );
  }

  if (usesAI) {
    sections.push(
      S(
        'AI incidents',
        [
          P(
            'Entering confidential or personal information into an AI tool by mistake, or AI output that causes harm or a complaint, is an incident. Report it in the same way. We check what the tool provider keeps and whether the information can be deleted.'
          ),
        ],
        'you use AI'
      )
    );
  }

  sections.push(
    S('Keeping records', [
      P('We record every incident, including small ones and near misses, in an incident log kept by the incident lead.'),
      T(
        ['Field', 'Record'],
        [
          ['Date and time found', '[Date and time]'],
          ['Reported by', '[Name]'],
          ['What happened', '[Description]'],
          ['Information and systems involved', '[Details]'],
          ['Personal data involved?', '[Yes or no, and how many people]'],
          ['Action taken', '[Details]'],
          ['Regulator told?', '[Yes or no, which regulator, date and reference]'],
          ['Individuals told?', '[Yes or no, date]'],
          ['Lessons and actions', '[Details, owner and date]'],
          ['Closed', '[Date]'],
        ]
      ),
    ]),
    S('Practice and review', [
      P(
        `We practise this plan at least once a year with a short scenario exercise. Please check the current reporting guidance from ${regulators(a)} when you review it.`
      ),
    ]),
    reviewWhen(a, d, 'irp')
  );

  return {
    title: 'Incident and Data Breach Response Plan',
    meta: metaRows(d),
    todo: [
      'Fill in every highlighted [placeholder], especially the contact details and who covers for the incident lead.',
      `Check the current reporting guidance and contact details from ${regulators(a)} before you adopt this plan.`,
      'Check your client and public sector contracts for earlier notification deadlines than 72 hours.',
      'Ask a director to approve it, then make sure everyone knows how to report a problem. Keep a copy somewhere that does not depend on your own systems.',
    ],
    sections,
  };
}

export const BUILDERS = { isp: buildISP, ai: buildAI, irp: buildIRP };

// ----- rendering -----

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const hl = (s, word) => {
  const e = esc(s);
  return e.replace(/\[[^\]]+\]/g, (m) =>
    word ? `<span style="background:#FFF2A8">${m}</span>` : `<mark class="ph">${m}</mark>`
  );
};

export function renderBlocks(blocks, word) {
  return blocks
    .map((b) => {
      if (b.t === 'h') return `<h3>${esc(b.text)}</h3>`;
      if (b.t === 'p') return `<p>${hl(b.text, word)}</p>`;
      if (b.t === 'ul') return `<ul>${b.items.map((i) => `<li>${hl(i, word)}</li>`).join('')}</ul>`;
      if (b.t === 'ol') return `<ol>${b.items.map((i) => `<li>${hl(i, word)}</li>`).join('')}</ol>`;
      if (b.t === 'table') {
        return `<table><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows
          .map((r) => `<tr>${r.map((c) => `<td>${hl(c, word)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`;
      }
      return '';
    })
    .join('');
}

export function renderDoc(doc, word) {
  const meta = `<table class="meta"><tbody>${doc.meta
    .map(([k, v]) => `<tr><th>${esc(k)}</th><td>${hl(v, word)}</td></tr>`)
    .join('')}</tbody></table>`;
  const body = doc.sections
    .map((s, i) => {
      const why = !word && s.why ? `<p class="why-note">Included because ${esc(s.why)}</p>` : '';
      return `<h2>${i + 1}. ${esc(s.title)}</h2>${why}${renderBlocks(s.blocks, word)}`;
    })
    .join('');
  return `<h1>${esc(doc.title)}</h1>${meta}${body}`;
}

export function wordFile(doc) {
  const todo = `<table style="border:1px solid #999;background:#F2F2F2;margin-bottom:18pt"><tr><td style="padding:8pt"><p><b>Before you use this document (delete this box)</b></p><ul>${doc.todo
    .map((t) => `<li>${hl(t, true)}</li>`)
    .join('')}</ul><p>Guidance to help you get started, not legal advice.</p></td></tr></table>`;
  return (
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
    '<head><meta charset="utf-8"><title>' +
    esc(doc.title) +
    '</title><style>' +
    'body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4}' +
    'h1{font-size:20pt;margin-bottom:8pt}h2{font-size:13pt;margin-top:16pt;margin-bottom:4pt}' +
    'table{border-collapse:collapse;margin:6pt 0}th,td{border:1px solid #999;padding:4pt 6pt;text-align:left;vertical-align:top;font-size:10pt}' +
    'th{background:#EAF0F6}table.meta th{white-space:nowrap;width:110pt}table.meta td{width:300pt}' +
    '</style></head><body>' +
    todo +
    renderDoc(doc, true) +
    '</body></html>'
  );
}

const textOfBlocks = (blocks) =>
  blocks
    .map((b) => {
      if (b.t === 'h') return b.text.toUpperCase();
      if (b.t === 'p') return b.text;
      if (b.t === 'ul') return b.items.map((i) => '- ' + i).join('\n');
      if (b.t === 'ol') return b.items.map((i, n) => n + 1 + '. ' + i).join('\n');
      if (b.t === 'table') return [b.head.join(' | '), ...b.rows.map((r) => r.join(' | '))].join('\n');
      return '';
    })
    .join('\n\n');

export function docText(doc) {
  const lines = [doc.title.toUpperCase(), '', ...doc.meta.map(([k, v]) => k + ': ' + v), ''];
  doc.sections.forEach((s, i) => {
    lines.push(i + 1 + '. ' + s.title.toUpperCase(), '', textOfBlocks(s.blocks), '');
  });
  return lines.join('\n');
}

export function placeholderCount(doc) {
  const m = docText(doc).match(/\[[^\]]+\]/g);
  return m ? m.length : 0;
}


// ----- review reminder (.ics) -----

export const reviewTriggers = (doc) => {
  const sec = doc.sections.find((x) => x.title.startsWith('Review this when'));
  const ul = sec && sec.blocks.find((b) => b.t === 'ul');
  return ul ? ul.items : [];
};

const icsEsc = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = (line) => {
  const out = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ' ' + rest.slice(74);
  }
  out.push(rest);
  return out.join('\r\n');
};
const ymd = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');

// iso = date the document is approved (YYYY-MM-DD); months = review cycle.
export function reviewICS(doc, biz, iso, months) {
  const start = new Date(iso + 'T12:00:00');
  if (isNaN(start)) return '';
  const due = new Date(start);
  due.setMonth(due.getMonth() + Number(months));
  const next = new Date(due);
  next.setDate(next.getDate() + 1);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const desc =
    'Time to review: ' + doc.title + ' (' + biz + ').\n\nReview sooner if any of these happen:\n' +
    reviewTriggers(doc).map((t) => '- ' + t).join('\n') +
    '\n\nGuidance from the plan tool. Not legal advice.';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ILANA//Review reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:' + stamp + '-' + doc.title.replace(/[^a-z0-9]/gi, '').toLowerCase() + '@ilana',
    'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + ymd(due),
    'DTEND;VALUE=DATE:' + ymd(next),
    'RRULE:FREQ=MONTHLY;INTERVAL=' + Number(months),
    'SUMMARY:' + icsEsc('Review: ' + doc.title),
    'DESCRIPTION:' + icsEsc(desc),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:' + icsEsc('Review due in two weeks: ' + doc.title),
    'TRIGGER:-P14D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
