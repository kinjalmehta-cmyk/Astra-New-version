import type { IconName } from './icons';
import type { GlyphName } from './glyphs';

export type StageId = 'broad' | 'deep' | 'again' | 'real';

/** Text inside each layer (`title`, `lead`) and beside it (`aside`). */
export const STAGES: { id: StageId; title: string; lead: string; aside: string }[] = [
  {
    id: 'broad',
    title: 'Go broad',
    lead: 'Systematically test the attack surface.',
    aside: 'Astra maps everything an attacker could reach: web apps, APIs and cloud assets.',
  },
  {
    id: 'deep',
    title: 'Go deep',
    lead: 'Probe deeper. Expose paths and unexpected attack surfaces.',
    aside: 'Each entry point is followed further, until separate weak spots join into one attack path.',
  },
  {
    id: 'again',
    title: 'Go again',
    lead: 'Test, fix, and validate again.',
    aside: 'Every release is tested again, so new gaps surface early and fixes are proven to hold.',
  },
  {
    id: 'real',
    title: 'Know it’s real',
    lead: 'Validate every finding and get fixes you can trust.',
    aside: 'Each finding is checked before it reaches you. False alarms are dropped. Real ones arrive with a fix.',
  },
];

export const SURFACE: { icon: IconName; label: string; value: number }[] = [
  { icon: 'web', label: 'Web applications', value: 42 },
  { icon: 'api', label: 'API endpoints', value: 186 },
  { icon: 'cloud', label: 'Cloud assets', value: 27 },
];
export const ASSETS = [
  { host: 'app.example.com', kind: 'Web app', found: '38 pages' },
  { host: 'api.example.com/v2', kind: 'API', found: '186 endpoints' },
  { host: 'files.example.com', kind: 'Storage', found: '3 buckets' },
];

export const DEEP_CARDS: { icon: IconName; title: string; note: string; meta: string; level: number }[] = [
  { icon: 'web', title: 'Web applications', note: 'Old session accepted', meta: '42 tested', level: 1 },
  { icon: 'api', title: 'API endpoints', note: 'Owner check missing', meta: '186 tested', level: 0.8 },
  { icon: 'apps', title: 'Hidden attack paths', note: 'Support can edit admins', meta: '9 paths', level: 0.55 },
  { icon: 'target', title: 'Full attack scenarios', note: 'Account taken over', meta: '63 proven', level: 1 },
];
export const DEEP_STATEMENT = 'Break the chain before attackers do.';

export const RELEASES: { name: string; status: string; tone: 'blue' | 'red' | 'green' }[] = [
  { name: 'Release 2.4', status: 'Nothing new', tone: 'blue' },
  { name: 'Release 2.5', status: 'New way in', tone: 'red' },
  { name: 'Release 2.6', status: 'Fix holds', tone: 'green' },
];

export const VERDICTS: { icon: GlyphName; name: string; verdict: string; detail: string; status: string; tone: 'grey' | 'green' | 'blue' }[] = [
  { icon: 'orders', name: 'Orders', verdict: 'False alarm', detail: 'Repeat test found nothing', status: 'Dropped', tone: 'grey' },
  { icon: 'account', name: 'Accounts', verdict: 'Verified', detail: 'Shows another user’s data', status: 'Confirmed', tone: 'green' },
  { icon: 'verified', name: 'Critical finding', verdict: 'Validated', detail: 'Patch written and retested', status: 'Fix ready', tone: 'blue' },
];
