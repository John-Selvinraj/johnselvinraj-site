/** Short, scannable versions of the case studies, shared by the homepage lap and the case studies page. */
export interface CaseCard {
  slug: string;
  client: string;
  /** What the company does, so visitors can spot one like theirs. */
  kind: string;
  /** How the company is funded, or how big it is. */
  backing?: string;
  /** The problem, in plain words. */
  title: string;
  /** The headline result, which is drawn on the artwork. */
  result: string;
  kpis: [string, string][];
  cta: string;
  goals: Goal[];
}
export const GOALS = {
  revenue: 'Grow revenue',
  pipeline: 'Fill the pipeline',
  cost: 'Lower cost per lead',
  hubspot: 'Fix HubSpot',
  retention: 'Win customers back',
  website: 'Get a better website',
} as const;
export type Goal = keyof typeof GOALS;

export const CASES: CaseCard[] = [
  { slug: '100ms', client: '100ms', kind: 'Live video for developers', backing: '$20 million Series A', title: '100ms wanted US customers', result: '348% ARR growth.', kpis: [['$1.6M', 'New US pipeline'], ['71%', 'Lower cost per lead'], ['19%', 'Shorter sales cycle']], cta: 'How ARR grew 348%', goals: ['revenue', 'pipeline', 'cost'] },
  { slug: 'alli-ai', client: 'Alli AI', kind: 'SEO automation', backing: 'Bootstrapped', title: 'Alli AI had to grow on its own revenue', result: '156% ARR growth in 15 months.', kpis: [['377%', 'More organic traffic'], ['163%', 'More demo bookings'], ['4.2', 'LTV to CAC ratio']], cta: 'How ARR grew 156%', goals: ['revenue', 'pipeline'] },
  { slug: 'mage-data', client: 'Mage Data', kind: 'Enterprise data security', backing: 'Bootstrapped', title: 'Mage Data was up against IBM', result: '$1.8 million in new ARR.', kpis: [['$3.3M', 'New pipeline'], ['33%', 'Lower cost per lead'], ['10%', 'Shorter sales cycle']], cta: 'How it added $1.8M in ARR', goals: ['revenue', 'pipeline', 'cost'] },
  { slug: 'inmobi', client: 'InMobi', kind: 'Mobile advertising', backing: "India's first unicorn", title: "InMobi couldn't trust its lead data", result: '85% less workflow complexity.', kpis: [['132', 'Workflows simplified'], ['100%', 'Accurate lead status'], ['40%', 'Less time on fixes']], cta: 'How two workflows did it', goals: ['hubspot'] },
  { slug: 'scoop-solar', client: 'Scoop Solar', kind: 'Solar project software', title: 'Scoop Solar was buried in manual work', result: '30% more pipeline.', kpis: [['80%', 'Better email delivery'], ['45%', 'Less manual work'], ['90%', 'Less launch work']], cta: 'How pipeline grew 30%', goals: ['pipeline', 'hubspot'] },
  { slug: 'lambdatest', client: 'LambdaTest', kind: 'Browser testing', backing: '$108 million raised', title: 'LambdaTest was losing users', result: '68% more retention.', kpis: [['88%', 'Less voluntary churn'], ['17%', 'Less involuntary churn'], ['23%', 'Old customers won back']], cta: 'How retention grew 68%', goals: ['retention'] },
  { slug: 'vaultree', client: 'Vaultree', kind: 'Data encryption', backing: '$16 million in VC funding', title: "Vaultree couldn't follow up its event leads", result: '40% more MQLs.', kpis: [['35%', 'Faster lead response'], ['25%', 'More event leads converted'], ['2000+', 'New LinkedIn followers']], cta: 'How MQLs grew 40%', goals: ['pipeline', 'hubspot'] },
  { slug: 'kwik-kopy-australia', client: 'Kwik Kopy', kind: 'Print franchise', backing: 'Part of a global group with 3,000+ centers', title: 'Kwik Kopy had 2.3 million messy contacts', result: '88% less duplicate data.', kpis: [['95%', 'Data accuracy'], ['100%', 'Of centers covered'], ['$29K', 'Winback revenue a quarter']], cta: 'How the data got clean', goals: ['hubspot', 'retention'] },
  { slug: 'outomated', client: 'Outomated', kind: 'Test automation startup', backing: 'Bootstrapped', title: 'Outomated relied on its founders for every sale', result: '$50K more pipeline.', kpis: [['$10K', 'New ARR']], cta: 'How pipeline grew by $50K', goals: ['revenue', 'pipeline'] },
  { slug: 'the-good-leaf', client: 'The Good Leaf', kind: 'Beauty store', title: 'The Good Leaf had visitors but few buyers', result: '303% higher conversion.', kpis: [['5x', 'Revenue, month on month'], ['22%', 'Higher order value'], ['4.4x', 'Return on ad spend']], cta: 'How conversion grew 303%', goals: ['revenue', 'website'] },
  { slug: 'northern-performance', client: 'Northern Performance', kind: 'Car parts', title: 'Northern Performance paid too much per lead', result: '81% lower cost per lead.', kpis: [['29%', 'Higher conversion rate'], ['12%', 'Higher order value'], ['3.7x', 'Return on ad spend']], cta: 'How cost per lead fell 81%', goals: ['cost'] },
  { slug: 'anandhamaya-yoga-studio', client: 'Anandhamaya', kind: 'Yoga studio', title: "Anandhamaya's website kept crashing", result: 'From idea to live website in 1 week.', kpis: [['17', 'Website pages']], cta: 'How it launched in a week', goals: ['website'] },
  { slug: 'lockall', client: 'Lockall', kind: 'Smart lockers', title: 'Lockall had more signups than it could sort', result: '90% less sales outreach time.', kpis: [['50%', 'Less manual work']], cta: 'How outreach time fell 90%', goals: ['hubspot'] },
];

/** Card widths for n cards: one lead, then rows of two or three with no gaps. */
export function sizes(n: number): ('lead' | 'half' | 'third')[] {
  const out: ('lead' | 'half' | 'third')[] = n ? ['lead'] : [];
  for (let left = n - 1, row = 0; left > 0; row++) {
    const k = left === 1 ? 1 : left === 2 || left === 4 || (row < 2 && left !== 3) ? 2 : 3;
    for (let i = 0; i < k; i++) out.push(k === 1 ? 'lead' : k === 2 ? 'half' : 'third');
    left -= k;
  }
  return out;
}
