import again from '../assets/piles/again.svg?raw';
import broad from '../assets/piles/broad.svg?raw';
import deep from '../assets/piles/deep.svg?raw';
import real from '../assets/piles/real.svg?raw';

export type StageId = 'broad' | 'deep' | 'again' | 'real';

/** `art` is the pile exactly as drawn in Figma; `label` is what a screen reader hears for it. */
export const STAGES: { id: StageId; art: string; label: string }[] = [
  {
    id: 'broad',
    art: broad,
    label:
      'Go broad. Systematically test the attack surface. Login 308 scenarios, Checkout 344, Search 214, Files 222, API 554. 2,826 attack scenarios tested.',
  },
  {
    id: 'deep',
    art: deep,
    label:
      'Go deep. Pursue complex paths and unexpected attack chains. Weak endpoint, auth gap and misconfigured role lead to full account takeover. Break the chain before attackers do.',
  },
  {
    id: 'again',
    art: again,
    label: 'Go again. Test, fix, and validate again. Release 2.4: nothing new. Release 2.5: new way in. Release 2.6: fix holds.',
  },
  {
    id: 'real',
    art: real,
    label:
      'Know it’s real. Validate every finding and get fixes you can trust. Orders: false alarm, dropped. Accounts: verified, confirmed. Critical finding: validated, fix ready for your team.',
  },
];

export const HEADLINE = 'Hundreds of agents. Thousands of attack scenarios covered in hours.';
export const INTRO = 'Find in hours what could stay hidden for years. Built on insights from 8,000+ real-world pentests.';

/** Texts beside the piles: side of the page and distance from the top of the first pile. */
export const NOTES: { side: 'left' | 'right'; top: number }[] = [
  { side: 'right', top: 114 },
  { side: 'left', top: 346 },
  { side: 'right', top: 581 },
  { side: 'left', top: 838 },
];
