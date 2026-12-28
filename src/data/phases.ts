import type { IconName } from './icons';

export type PhaseId = 'discover' | 'exploit' | 'validate' | 'fix';

/** Dashboard regions that data packets travel to and the guided tour points at. */
export type Slot = 'm1' | 'm2' | 'm3' | 'a' | 'b' | 'c' | 'd' | 'live';

export interface Metric { icon: IconName; label: string; value: number | string }
export interface TourStep { slot: Slot; title: string; body: string }

export interface Phase {
  id: PhaseId;
  label: string;
  icon: IconName;
  /** Packet colours, brightest first. Kept in sync with the CSS tokens in tokens.scss. */
  packets: [string, string, string];
  /** Order in which packets visit the dashboard; tells the story of the phase. */
  route: Slot[];
  sidebar: string;
  title: string;
  metrics: [Metric, Metric, Metric];
  a: { title: string; yLabel: string; xLabel: string; ticks: string[]; legend?: { tone: string; label: string }[] };
  b: { title: string };
  c: { title: string; chips: string[] };
  d: { title: string; value: number };
  live: {
    eyebrow: string;
    title: string;
    body: string;
    /** Lit segments (of 60) when the card first settles. */
    lit: number;
    stats: { label: string; value: number }[];
  };
  tour: TourStep[];
}

export const PHASES: Phase[] = [
  {
    id: 'discover',
    label: 'Discover',
    icon: 'discover',
    packets: ['#1f5eff', '#02abff', '#7fd4ff'],
    route: ['m1', 'a', 'b', 'live', 'd', 'c'],
    sidebar: 'Home',
    title: 'Home',
    metrics: [
      { icon: 'find', label: 'Open findings', value: 700 },
      { icon: 'running', label: 'Still running', value: 1 },
      { icon: 'grade', label: 'Security grade', value: 'D' },
    ],
    a: {
      title: 'Vulnerabilities Aging',
      yLabel: 'Open Vulnerabilities',
      xLabel: 'Vulnerability Age',
      ticks: ['220', '165', '110', '55', '0'],
    },
    b: { title: 'Security Grade' },
    c: { title: 'Most Vulnerable Targets', chips: [] },
    d: { title: 'Recommended Security Actions', value: 100 },
    live: {
      eyebrow: 'Discover - Live Scan',
      title: 'Mapping your attack surface',
      body: 'The discovery agent behind this running scan is crawling your domains, APIs and cloud accounts, queuing every new asset for testing.',
      lit: 39,
      stats: [
        { label: 'Domains', value: 42 },
        { label: 'API endpoints', value: 186 },
        { label: 'Cloud assets', value: 27 },
      ],
    },
    tour: [
      {
        slot: 'm1',
        title: 'Discover finds what you expose',
        body: 'Astra scans your domains, APIs and cloud accounts, then lists every weakness it finds. This is the running total.',
      },
      {
        slot: 'a',
        title: 'See what has been open longest',
        body: 'Each square is a group of open vulnerabilities, sorted by age. Tall columns show where fixes are stalling.',
      },
      {
        slot: 'live',
        title: 'The scan keeps running',
        body: 'New domains, endpoints and cloud assets are queued for testing as soon as the agent finds them.',
      },
    ],
  },
  {
    id: 'exploit',
    label: 'Exploit',
    icon: 'exploit',
    packets: ['#f59d22', '#f4721b', '#fbc873'],
    route: ['m1', 'a', 'b', 'live', 'c', 'd'],
    sidebar: 'Pentest (PTaaS)',
    title: 'Pentest',
    metrics: [
      { icon: 'running', label: 'Active tests', value: 24 },
      { icon: 'target', label: 'Exploit attempts', value: 1284 },
      { icon: 'find', label: 'Proofs saved', value: 86 },
    ],
    a: {
      title: 'Exploitation Activity',
      yLabel: 'Exploit attempts',
      xLabel: 'Attack technique',
      ticks: ['80', '60', '40', '20', '0'],
      legend: [
        { tone: 'amber', label: 'Tried' },
        { tone: 'ember', label: 'Exploited' },
      ],
    },
    b: { title: 'Attack Path' },
    c: { title: 'Evidence Collection', chips: ['Requests 52', 'Payloads 22', 'Screenshots 12'] },
    d: { title: 'Vulnerability Tests Run', value: 64 },
    live: {
      eyebrow: 'Exploit - Active Test',
      title: 'Proving what can be broken',
      body: 'The exploit agent is chaining the weaknesses it found, the way an attacker would, and saving proof at every step.',
      lit: 38,
      stats: [
        { label: 'Tests run', value: 448 },
        { label: 'Exploited', value: 63 },
        { label: 'Attack paths', value: 9 },
      ],
    },
    tour: [
      {
        slot: 'm2',
        title: 'Exploit attacks what was found',
        body: 'Findings from Discover become live tests. Astra tries each one safely to see whether it can really be used against you.',
      },
      {
        slot: 'b',
        title: 'Weak spots become a path',
        body: 'Small issues are chained together, step by step, to show how far an attacker could get.',
      },
      {
        slot: 'c',
        title: 'Every hit leaves evidence',
        body: 'Requests, payloads and screenshots are saved with the finding, so your team can reproduce it.',
      },
    ],
  },
  {
    id: 'validate',
    label: 'Validate',
    icon: 'validate',
    packets: ['#21be6d', '#0ad541', '#e5484d'],
    route: ['m1', 'a', 'live', 'b', 'c', 'd'],
    sidebar: 'Vulnerabilities',
    title: 'Vulnerabilities',
    metrics: [
      { icon: 'shield', label: 'Confirmed', value: 548 },
      { icon: 'find', label: 'False positives', value: 152 },
      { icon: 'grade', label: 'Need attention', value: 37 },
    ],
    a: {
      title: 'Finding Verification',
      yLabel: 'Findings',
      xLabel: '1 square = 1 finding',
      ticks: [],
      legend: [
        { tone: 'green', label: 'Real' },
        { tone: 'red', label: 'Urgent' },
        { tone: 'grey', label: 'Dismissed' },
      ],
    },
    b: { title: 'Verified' },
    c: { title: 'False-Positive Checks', chips: ['Replayed 700', 'Expert reviewed 185', 'Dismissed 152'] },
    d: { title: 'Verification Progress', value: 100 },
    live: {
      eyebrow: 'Validate - Verifying',
      title: 'Separating real from noise',
      body: 'Every finding is replayed and checked by security experts. Real issues are confirmed, false positives are dismissed.',
      lit: 52,
      stats: [
        { label: 'Checked', value: 700 },
        { label: 'Confirmed', value: 548 },
        { label: 'Dismissed', value: 152 },
      ],
    },
    tour: [
      {
        slot: 'a',
        title: 'Validate checks every finding',
        body: 'Each square is one of the 700 findings. Green is real, red is real and urgent, grey has been ruled out.',
      },
      {
        slot: 'm2',
        title: 'False positives are removed',
        body: 'Findings that cannot be reproduced are dismissed here, before they reach your developers.',
      },
      {
        slot: 'live',
        title: 'Machines first, then experts',
        body: 'Automated replays do the volume. Security experts review the findings that need judgement.',
      },
    ],
  },
  {
    id: 'fix',
    label: 'Fix',
    icon: 'fix',
    packets: ['#1f5eff', '#7ea8ff', '#ffffff'],
    route: ['m1', 'a', 'b', 'd', 'live', 'c'],
    sidebar: 'Vulnerabilities',
    title: 'Remediation',
    metrics: [
      { icon: 'shield', label: 'Resolved', value: 431 },
      { icon: 'running', label: 'In progress', value: 117 },
      { icon: 'grade', label: 'Security grade', value: 'B' },
    ],
    a: {
      title: 'Vulnerability Status',
      yLabel: 'Confirmed findings',
      xLabel: '1 square = 1 finding',
      ticks: [],
      legend: [
        { tone: 'blue', label: 'Resolved' },
        { tone: 'pale', label: 'In progress' },
      ],
    },
    b: { title: 'Security Grade' },
    c: { title: 'Remediation Suggestions', chips: ['Patch 214', 'Config change 96', 'Code fix 238'] },
    d: { title: 'Findings Resolved', value: 79 },
    live: {
      eyebrow: 'Fix - Remediation',
      title: 'Closing the gaps for good',
      body: 'Each confirmed finding ships with a recommended fix. Astra retests it after your team deploys and marks it resolved.',
      lit: 47,
      stats: [
        { label: 'Fixes sent', value: 548 },
        { label: 'Retested', value: 431 },
        { label: 'Resolved', value: 431 },
      ],
    },
    tour: [
      {
        slot: 'm1',
        title: 'Fix closes the loop',
        body: 'Confirmed findings arrive with a recommended fix. Once your team deploys it, Astra retests and marks it resolved.',
      },
      {
        slot: 'a',
        title: 'Watch open issues turn resolved',
        body: 'Each square is a confirmed finding. Pale blue is still being worked on, solid blue has passed a retest.',
      },
      {
        slot: 'd',
        title: 'Progress your team can report',
        body: 'See how much of the work is done, and what is left before your security grade improves again.',
      },
    ],
  },
];
