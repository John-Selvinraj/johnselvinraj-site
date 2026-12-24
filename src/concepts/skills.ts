/** Everything on the skills page: the problems clients bring, and the tools that solve them. */
import { KIT_LOGOS } from './kitLogos';
import { LOGOS } from './zoom/logos';

const ART: Record<string, string> = { ...LOGOS, ...KIT_LOGOS };

export interface Tool {
  name: string;
  logo: string;
  /** One line of proof, shown in the full kit. Left out where there is no single result to point at. */
  proof?: string;
  /** How big the logo sits on its disc, 1 being the usual size. */
  fit?: number;
}
export const TOOLS = {
  ads: { name: 'Google Ads', logo: 'ads', proof: 'Scaled from $5K to $80K a month at 100ms' },
  shopping: { name: 'Google Shopping', logo: 'google', proof: '87 Kwik Kopy centers in one account' },
  linkedin: { name: 'LinkedIn Ads', logo: 'linkedin', proof: 'Webinars and brand awareness for 100ms', fit: 0.9 },
  meta: { name: 'Meta Ads', logo: 'meta', proof: '4.4x return for The Good Leaf', fit: 1.1 },
  hubspot: { name: 'HubSpot', logo: 'hubspot', proof: 'Setups, migrations, scoring and 2.3 million contacts' },
  salesforce: { name: 'Salesforce', logo: 'salesforce', proof: 'Back in step with HubSpot at InMobi', fit: 1.25 },
  clearbit: { name: 'Clearbit', logo: 'clearbit', proof: 'Helped 100ms go from 3% to 7% conversion', fit: 0.86 },
  databox: { name: 'Databox', logo: 'databox', proof: 'Live campaign results for Scoop Solar' },
  python: { name: 'Python', logo: 'python', proof: 'Cleaned 2.3 million contacts for Kwik Kopy' },
  braze: { name: 'Braze', logo: 'braze', proof: '68% more retention at LambdaTest', fit: 1.25 },
  customerio: { name: 'Customer.io', logo: 'customerio', proof: 'Abandoned cart messages for The Good Leaf', fit: 1.1 },
  zapier: { name: 'Zapier', logo: 'zapier', proof: "Linked Lockall's referrals to its phone system" },
  alli: { name: 'Alli AI', logo: 'alli', proof: '377% more organic traffic for Alli AI itself', fit: 1.15 },
  yext: { name: 'Yext', logo: 'yext', proof: 'Store details for 87 Kwik Kopy centers', fit: 1.1 },
  shopify: { name: 'Shopify', logo: 'shopify', proof: '303% higher conversion for The Good Leaf' },
  webflow: { name: 'Webflow', logo: 'webflow', proof: '17 pages in one week for Anandhamaya', fit: 1.1 },
  astro: { name: 'Astro', logo: 'astro', proof: 'Built the website you are on' },
  cloudflare: { name: 'Cloudflare', logo: 'cloudflare', proof: 'Hosts the website you are on', fit: 1.2 },
  claude: { name: 'Claude Code', logo: 'claude', proof: 'Websites, scripts and automations' },
  chatgpt: { name: 'ChatGPT', logo: 'chatgpt', proof: 'Research and first drafts' },
  clay: { name: 'Clay', logo: 'clay', proof: 'Finding and enriching the right accounts', fit: 1.15 },
  hero: { name: 'Hero Marketer', logo: 'hero', proof: 'The AI ads agent I built', fit: 1.2 },
  reddit: { name: 'Reddit Ads', logo: 'reddit', fit: 1.12 },
  chatgptads: { name: 'ChatGPT Ads', logo: 'chatgpt' },
  g2: { name: 'G2', logo: 'g2' },
  capterra: { name: 'Capterra', logo: 'capterra' },
  searchconsole: { name: 'Search Console', logo: 'gsc' },
  semrush: { name: 'Semrush', logo: 'semrush' },
  ahrefs: { name: 'Ahrefs', logo: 'ahrefs' },
  screamingfrog: { name: 'Screaming Frog', logo: 'screamingfrog', fit: 1.1 },
  clearscope: { name: 'Clearscope', logo: 'clearscope' },
  planner: { name: 'Keyword Planner', logo: 'ads' },
  analytics: { name: 'Google Analytics', logo: 'ganalytics' },
  tagmanager: { name: 'Tag Manager', logo: 'gtm' },
  looker: { name: 'Looker Studio', logo: 'looker' },
  mixpanel: { name: 'Mixpanel', logo: 'mixpanel' },
  amplitude: { name: 'Amplitude', logo: 'amplitude', fit: 1.12 },
  segment: { name: 'Segment', logo: 'segment' },
  hotjar: { name: 'Hotjar', logo: 'hotjar' },
  clarity: { name: 'Microsoft Clarity', logo: 'clarity' },
  supermetrics: { name: 'Supermetrics', logo: 'supermetrics', fit: 1.08 },
  sql: { name: 'SQL', logo: 'sql' },
  zoho: { name: 'Zoho', logo: 'zoho', fit: 1.3 },
  freshsales: { name: 'Freshsales', logo: 'freshworks' },
  attio: { name: 'Attio', logo: 'attio' },
  apollo: { name: 'Apollo', logo: 'apollo' },
  zoominfo: { name: 'ZoomInfo', logo: 'zoominfo' },
  salesnav: { name: 'Sales Navigator', logo: 'linkedin', fit: 0.9 },
  lemlist: { name: 'Lemlist', logo: 'lemlist' },
  hunter: { name: 'Hunter', logo: 'hunter' },
  calendly: { name: 'Calendly', logo: 'calendly' },
  intercom: { name: 'Intercom', logo: 'intercom' },
  zoom: { name: 'Zoom Webinars', logo: 'zoom' },
  sprout: { name: 'Sprout Social', logo: 'sprout' },
  canva: { name: 'Canva', logo: 'canva', fit: 1.15 },
  descript: { name: 'Descript', logo: 'descript' },
  loom: { name: 'Loom', logo: 'loom' },
  clickup: { name: 'ClickUp', logo: 'clickup' },
  wordpress: { name: 'WordPress', logo: 'wordpress', fit: 1.12 },
  unbounce: { name: 'Unbounce', logo: 'unbounce', fit: 1.12 },
  vwo: { name: 'VWO', logo: 'vwo', fit: 1.25 },
  optimizely: { name: 'Optimizely', logo: 'optimizely' },
  github: { name: 'GitHub', logo: 'github', fit: 1.08 },
  supabase: { name: 'Supabase', logo: 'supabase' },
  html: { name: 'HTML and CSS', logo: 'html' },
  javascript: { name: 'JavaScript', logo: 'js' },
  gemini: { name: 'Gemini', logo: 'gemini', fit: 1.1 },
  n8n: { name: 'n8n', logo: 'n8n', fit: 1.25 },
} satisfies Record<string, Tool>;
export type ToolKey = keyof typeof TOOLS;

export interface Problem {
  id: string;
  /** The case study it comes from. Left out for the last one, which is about how John works now. */
  slug?: string;
  problem: string;
  text: string;
  /** The result, split so the number can count up. */
  result: { before?: string; number: number; after?: string; label: string };
  /** Top of the stack first: the tool, what it did in 32 characters or so to fit one line on a phone, and its name here if different. */
  stack: [ToolKey, string, string?][];
}
export const PROBLEMS: Problem[] = [
  {
    id: 'expensive-leads', slug: '100ms', problem: 'Leads cost too much',
    text: '100ms was entering the US, with new buyers, new channels and much longer deals.',
    result: { number: 71, after: '%', label: 'lower cost per lead' },
    stack: [['ads', 'Reached buyers comparing rivals'], ['clearbit', 'Turned more visitors into leads'], ['hubspot', 'Tracked leads to closed deals']],
  },
  {
    id: 'messy-crm', slug: 'inmobi', problem: 'Nobody trusts the CRM',
    text: 'InMobi had 132 workflows updating lead status, and it still came out wrong.',
    result: { number: 100, after: '%', label: 'accurate lead status' },
    stack: [['hubspot', 'Two workflows track every lead'], ['salesforce', 'Back in step with HubSpot']],
  },
  {
    id: 'no-funding', slug: 'alli-ai', problem: 'Growth has to fund itself',
    text: 'Alli AI was bootstrapped, with three salespeople waiting for demos.',
    result: { number: 156, after: '%', label: 'ARR growth' },
    stack: [['ads', 'Went from zero to $25K a month'], ['alli', 'Grew organic traffic by 377%'], ['hubspot', 'Cut sales time from 11 days to 7']],
  },
  {
    id: 'manual-work', slug: 'scoop-solar', problem: 'Everything is done by hand',
    text: "Scoop Solar's event emails worked, but running them left little time for strategy.",
    result: { number: 45, after: '%', label: 'less manual work' },
    stack: [['hubspot', 'Took over the repeat steps'], ['databox', 'Showed results as they came in']],
  },
  {
    id: 'cold-leads', slug: 'vaultree', problem: 'Event leads go cold',
    text: 'Vaultree met great prospects at security events, then had no system for following up.',
    result: { number: 25, after: '%', label: 'more event leads converted' },
    stack: [['hubspot', 'Showed sales who to call first'], ['linkedin', 'Added more than 2,000 followers', 'LinkedIn']],
  },
  {
    id: 'quiet-customers', slug: 'kwik-kopy-australia', problem: 'Old customers went quiet',
    text: 'Over 90 Kwik Kopy centers kept separate lists, which hid who had stopped buying.',
    result: { number: 2.3, after: 'M', label: 'contacts cleaned up' },
    stack: [['python', 'Gave each customer one record'], ['hubspot', 'Winbacks add $29K a quarter']],
  },
  {
    id: 'losing-users', slug: 'lambdatest', problem: 'Users sign up, then leave',
    text: 'LambdaTest had no trouble attracting users. Keeping them was the hard part.',
    result: { number: 68, after: '%', label: 'more retention' },
    stack: [['braze', 'Messages from signup to winback']],
  },
  {
    id: 'no-team', problem: 'No budget for a team',
    text: 'With AI in the kit, one person can plan, build and launch what used to need several.',
    result: { number: 1, label: 'marketer runs it all' },
    stack: [['claude', 'Ships websites and automations'], ['chatgpt', 'Speeds up research and drafts'], ['clay', 'Finds the right accounts'], ['hero', 'The AI ads agent I built']],
  },
];

/** The full kit by job. Colors are flat bands, so neighbours need to stand apart. "tools" show their result, "also" only their name. */
export const KIT: { job: string; color: string; tools: ToolKey[]; also: ToolKey[] }[] = [
  { job: 'Paid ads', color: '#2350F0', tools: ['ads', 'shopping', 'linkedin', 'meta'], also: ['reddit', 'chatgptads', 'g2', 'capterra'] },
  { job: 'SEO and AI search', color: '#C2410C', tools: ['alli', 'yext'], also: ['searchconsole', 'semrush', 'ahrefs', 'screamingfrog', 'clearscope', 'planner'] },
  { job: 'Analytics and data', color: '#077A6F', tools: ['databox', 'python'], also: ['analytics', 'tagmanager', 'looker', 'mixpanel', 'amplitude', 'segment', 'hotjar', 'clarity', 'supermetrics', 'sql'] },
  { job: 'CRM and sales', color: '#C92351', tools: ['hubspot', 'salesforce', 'clearbit'], also: ['zoho', 'freshsales', 'attio', 'apollo', 'zoominfo', 'salesnav', 'lemlist', 'hunter', 'calendly'] },
  { job: 'Lifecycle and content', color: '#5A3DE8', tools: ['braze', 'customerio'], also: ['intercom', 'zoom', 'sprout', 'canva', 'descript', 'loom', 'clickup'] },
  { job: 'Websites and testing', color: '#A8267F', tools: ['shopify', 'webflow', 'astro', 'cloudflare'], also: ['wordpress', 'unbounce', 'vwo', 'optimizely', 'github', 'supabase', 'html', 'javascript'] },
  { job: 'AI and automation', color: '#FFD34D', tools: ['claude', 'chatgpt', 'clay', 'hero', 'zapier'], also: ['gemini', 'n8n'] },
];

/** Tools without a result that still join the pile on small screens, because most people know them at a glance. */
export const FAMILIAR: ToolKey[] = ['analytics', 'tagmanager', 'reddit', 'g2', 'semrush', 'ahrefs', 'wordpress', 'canva', 'github', 'gemini', 'n8n', 'zoho'];

/** One hidden sheet with each logo once; the page draws from it as often as it likes. */
export const sheet = [...new Set(Object.values(TOOLS).map((t) => t.logo))].map((logo) => {
  const [, attrs, inner] = ART[logo].match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/)!;
  // Alli AI's file is the full wordmark; its symbol is the first third.
  const box = logo === 'alli' ? '0 0 62 52' : attrs.match(/viewBox="([^"]+)"/)![1];
  return `<symbol id="logo-${logo}" viewBox="${box}"${/fill="none"/.test(attrs) ? ' fill="none"' : ''}>${inner}</symbol>`;
}).join('');
