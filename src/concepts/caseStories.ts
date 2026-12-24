/** Full case study pages in the new design. */
export interface Story {
  intro: string;
  problem: { title: string; text: string[] };
  /** What was done. `art` names a scene in zoom/stories.ts. */
  moves: { art: string; title: string; text: string }[];
  /** Real figures from the client's own reports. A line over time, or a few bars to compare. */
  chart?: { title: string; note: string; unit?: '$'; column: string } & (
    | { kind: 'line'; labels: string[]; ceiling: number; ticks: number[]; values: number[] }
    | { kind: 'bars'; bars: [label: string, value: number, shown: string][] });
  /** The strongest words of the testimonial, copied exactly. */
  pull: string;
  next: string;
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Month names from a starting month, 1 to 12. */
const months = (year: number, month: number, n: number) => Array.from({ length: n }, (_, i) => MONTHS[(month - 1 + i) % 12] + ' ' + (year + Math.floor((month - 1 + i) / 12)));

export const STORIES: Record<string, Story> = {
  '100ms': {
    intro: 'It had already proved itself in India. The US meant new buyers, new channels and a longer road to every deal.',
    problem: {
      title: 'Strong in India. Next stop, the US.',
      text: [
        "100ms gives developers what they need to add live video to their apps. It already had a strong fit with Indian edtech giants such as Byju's, Whitehat Jr and Classplus.",
        'The next goal was midsize and enterprise companies in the US. Deals there were expected to take much longer to close.',
        'So we had two things to find: channels that could win those customers at a sensible cost, and a way to keep them interested until they signed.',
      ],
    },
    moves: [
      { art: '100ms-seo', title: 'We started SEO three months early', text: 'Content went out well before the US push. It showed us what buyers were really searching for, and search traffic beyond our own name grew 400%.' },
      { art: '100ms-ads', title: "We showed up in competitors' searches", text: 'Our Google Ads focused on people already looking at a competitor. We expected them to be more likely to buy, and to decide faster.' },
      { art: '100ms-team', title: 'Sales and marketing worked as one team', text: 'Both teams worked closely together to reach midsize and enterprise buyers. That is how 100ms built a strong presence in the US.' },
    ],
    chart: { kind: 'line', title: 'Closed deals passed $1\u00a0million by September', note: 'Running total for 2022, redrawn from the 100ms HubSpot dashboard. Values are approximate.', unit: '$', column: 'Closed so far', labels: months(2022, 1, 12), ceiling: 1250000, ticks: [250000, 500000, 750000, 1000000], values: [0, 0, 0, 300000, 345000, 420000, 420000, 715000, 1050000, 1050000, 1055000, 1060000] },
    pull: 'A key factor in boosting our revenue',
    next: 'alli-ai',
  },
  'alli-ai': {
    intro: 'A bootstrapped team in a crowded market, with three salespeople waiting for leads. Every dollar had to earn its place.',
    problem: {
      title: 'Three salespeople. Not enough leads.',
      text: [
        "Alli AI helps marketing agencies and enterprises grow their organic traffic. Its three account executives needed a steady pipeline, but the setup to generate leads at scale wasn't there yet.",
        'Few buyers knew the brand, and the market for SEO tools was crowded. Marketing was manual and scattered.',
        'With no outside funding, growth had to pay for itself. I ran the whole marketing function solo.',
      ],
    },
    moves: [
      { art: 'alli-spend', title: 'Google Ads grew from zero to $25K a month', text: 'We raised the budget with care, always checking what a customer was worth against what it cost to win them. That ratio reached 4.2.' },
      { art: 'alli-site', title: 'We rebuilt the website to win demos', text: 'The full redesign focused on turning visitors into demos. The booking funnel converted at 18%, and demo bookings grew 163%.' },
      { art: 'alli-seo', title: 'We used Alli AI to grow Alli AI', text: 'We built search pages at scale for people close to buying, and ran our own product on our own site. Organic traffic grew 377%.' },
    ],
    chart: { kind: 'line', title: 'ARR passed $1.5\u00a0million', note: 'Annual run rate, redrawn from the Alli AI ChartMogul report. Values are approximate.', unit: '$', column: 'ARR', labels: months(2023, 3, 15), ceiling: 1750000, ticks: [500000, 1000000, 1500000], values: [655000, 680000, 745000, 867000, 960000, 1018000, 1115000, 1236000, 1293000, 1312000, 1307000, 1388000, 1418000, 1555000, 1580000] },
    pull: 'An exceptionally talented marketer',
    next: 'mage-data',
  },
  'mage-data': {
    intro: 'A bootstrapped company against rivals with far deeper pockets. Going head to head was unlikely to work.',
    problem: {
      title: 'David had to outsmart Goliath',
      text: [
        'Mage Data, called Mentis at the time, protects sensitive data for global enterprises. Analysts and customers both praised it.',
        'But it was bootstrapped, and rivals such as IBM and Informatica had far more money to spend.',
        'The job was to win revenue without fighting them on their own ground.',
      ],
    },
    moves: [
      { art: 'mage-ads', title: 'We met buyers who were comparing options', text: "Google Ads focused on searches for specific competitors. We expected those buyers to be more likely to purchase, and to decide faster." },
      { art: 'mage-seo', title: 'We skipped the searches the giants owned', text: 'IBM and Informatica dominated the short, popular search terms. So we went after longer, more specific ones, used by people close to buying.' },
      { art: 'mage-accounts', title: 'We picked the accounts that mattered', text: 'Together with the sales team in North America, we reached our target accounts on several channels and stayed with them from first contact onward.' },
    ],
    chart: { kind: 'line', title: 'Net new ARR hit $1.8\u00a0million in 2020', note: 'Net new ARR during 2020, redrawn from the Mentis annual report. Values are approximate.', unit: '$', column: 'Net new ARR', labels: months(2020, 2, 11), ceiling: 2000000, ticks: [500000, 1000000, 1500000], values: [460000, 520000, 790000, 950000, 960000, 1050000, 1280000, 1300000, 1300000, 1300000, 1800000] },
    pull: 'John is smart and creative',
    next: 'inmobi',
  },
  inmobi: {
    intro: '132 HubSpot workflows each had to keep lead status up to date. When leads left a workflow, the status came out wrong.',
    problem: {
      title: 'Too many workflows. No reliable answer.',
      text: [
        'InMobi is a global leader in mobile marketing technology. I was its account manager at Media Garcia, the HubSpot agency.',
        "Marketing couldn't rely on lead status, because it went wrong when leads exited a workflow.",
        'Every workflow also repeated the same setup steps. The more branches there were, the harder the system was to maintain and fix.',
      ],
    },
    moves: [
      { art: 'inmobi-two', title: 'Two workflows took over the tracking', text: 'One manages every lead that enrolls, the other every lead that leaves. They check whether a contact is active, so the rest no longer have to.' },
      { art: 'inmobi-phases', title: 'We switched over in careful phases', text: 'The new system went in one phase at a time. Campaigns that were already running kept going with zero disruption.' },
      { art: 'inmobi-guide', title: 'The team got a clear guide', text: "I oversaw detailed documentation for InMobi's operations team, so the system stays simple after the handover." },
    ],
    pull: 'Exactly the kind of talent every HubSpot agency needs',
    next: 'scoop-solar',
  },
  'scoop-solar': {
    intro: 'Email outreach around events was working. Running it all by hand was not.',
    problem: {
      title: 'A good channel that took too many hours',
      text: [
        'Scoop makes software for running solar projects. Its director of marketing, Freda Lau, needed a new channel with a constant flow of pipeline.',
        'Email outreach for events was a success. But cleaning up HubSpot, sorting contacts, setting up campaigns, staying out of spam and reporting all took manual work.',
        'That left too little time for the bigger marketing strategy.',
      ],
    },
    moves: [
      { art: 'scoop-inbox', title: 'We got more emails delivered', text: 'We warmed up the email domain and got it removed from spam lists. Email deliverability improved by 80%.' },
      { art: 'scoop-flow', title: 'We automated the repeat work', text: 'One clear process now guides every campaign. Contacts are sorted by buyer type, and workflows replace manual steps wherever possible. Manual work fell 45%.' },
      { art: 'scoop-dash', title: 'We put the results on a live dashboard', text: 'Databox showed how campaigns performed in real time, so we could see what to improve next.' },
    ],
    chart: { kind: 'bars', title: 'One quarter of deals, stage by stage', note: 'Number of deals in the quarter to date, redrawn from the Scoop HubSpot report.', column: 'Deals', bars: [['Discovery call booked', 70, '70'], ['First demo', 77, '77'], ['Second demo', 22, '22'], ['Third demo', 15, '15'], ['Proposal review', 8, '8'], ['Contract signed', 2, '2']] },
    pull: 'He came to the rescue',
    next: 'lambdatest',
  },
  lambdatest: {
    intro: 'Its browser testing tool was great at attracting new users. Keeping them was the hard part.',
    problem: {
      title: 'New users came in. Too many went out.',
      text: [
        "Cross browser testing was LambdaTest's main way of attracting users, many of them freelancers and designers.",
        'But a significant number of them chose to cancel.',
        'LambdaTest wanted to become a leading SaaS unicorn. To get there, it had to keep more users and win back the ones who had left.',
      ],
    },
    moves: [
      { art: 'lambda-survey', title: 'We asked people why they were leaving', text: 'An exit survey gave us the reason, and each person got an offer to match. Voluntary churn fell 88%.' },
      { art: 'lambda-yearly', title: 'We moved monthly users to yearly plans', text: 'Upgrade campaigns increased retention by 52% and made each customer worth 12% more over time.' },
      { art: 'lambda-back', title: 'We won back customers who had left', text: 'Win back campaigns returned 23% of past customers. We also predicted and prevented involuntary churn, which fell 17%.' },
    ],
    pull: 'Successfully won back previously lost users',
    next: 'vaultree',
  },
  vaultree: {
    intro: 'Big security events were bringing in valuable leads. The team had no good way to follow them up.',
    problem: {
      title: 'Plenty of leads. No clear next step.',
      text: [
        'Vaultree lets companies analyze data while it stays encrypted. Events such as BlackHat and FSISAC generated leads, but there was no system to nurture them.',
        'HubSpot data was scattered over separate dashboards, and sales needed a better way to see which leads came first.',
        "Its technical papers weren't used to their full potential, and its social media didn't show how innovative the company was.",
      ],
    },
    moves: [
      { art: 'vault-event', title: 'Every event got a playbook', text: 'A clear process now covers leads from major events, followed by emails written for security decision makers. Event lead conversion rose 25%.' },
      { art: 'vault-score', title: 'Sales saw the best leads first', text: 'We scored leads on how they interacted with our marketing, not only on who they were. Lead response time improved by 35%.' },
      { art: 'vault-social', title: 'Technical papers started bringing in leads', text: 'We turned them into lead generators with product marketing. I took on social media too, and Vaultree gained more than 2,000 LinkedIn followers.' },
    ],
    pull: 'The quality of his work is outstanding!',
    next: 'kwik-kopy-australia',
  },
  'kwik-kopy-australia': {
    intro: 'Each franchise kept its own customer list. Put together, they were full of duplicates and gaps.',
    problem: {
      title: 'Over 90 centers, each with its own list',
      text: [
        'Kwik Kopy has offered design, print and signage services in Australia since 1982. Each franchise had its own way of managing customers.',
        'The combined export held more than 2.3 million contacts. People who had bought from several centers had records that contradicted each other.',
        'That made it hard to tell who had stopped buying, and to win them back.',
      ],
    },
    moves: [
      { art: 'kwik-merge', title: '2.3 million contacts became 266,130', text: 'I wrote a script that removed duplicates, fixed formats and gave each customer one record, with their sales added up.' },
      { art: 'kwik-status', title: 'Every customer got a clear status', text: 'Active, lapsed or inactive, based on what they had bought and when they last ordered. Now marketing could see who to win back.' },
      { art: 'kwik-sync', title: 'Lapsed customers got personal campaigns', text: 'With clean records in HubSpot, marketing could enroll lapsed customers in personalized campaigns. Those now bring in about $29K a quarter. A custom app sends updated contacts back to the franchises.' },
    ],
    chart: { kind: 'bars', title: 'The contact list shrank by 88%', note: 'Number of contacts before and after the cleanup.', column: 'Contacts', bars: [['Before', 2300000, '2.3 million'], ['After', 266130, '266,130']] },
    pull: 'Transformed our approach to customer lifecycle management',
    next: 'the-good-leaf',
  },
  'the-good-leaf': {
    intro: 'Shoppers came from several channels, but the website was not turning them into customers.',
    problem: {
      title: 'Good products. A website in the way.',
      text: [
        'The Good Leaf makes food and beauty products with moringa. They were doing well in retail, but not on the website.',
        'Payments and marketing tools were not connected properly, and that hurt sales.',
        'Orders were also small, so Google Shopping ads cost too much to pay off.',
      ],
    },
    moves: [
      { art: 'leaf-shop', title: 'We rebuilt the store on Shopify', text: 'The whole website was redone with one focus: making it easy for visitors to buy.' },
      { art: 'leaf-ads', title: 'We found the right shoppers on social media', text: 'We tested Facebook and Instagram ads with young women interested in beauty, then scaled them. The ads returned 4.4 times what they cost.' },
      { art: 'leaf-bundle', title: 'We made each order bigger', text: 'Product bundles raised the average order by 22%. Automated messages followed up with people who had left items in their cart.' },
    ],
    chart: { kind: 'bars', title: 'Conversion went from 1.64% to 6.61%', note: "Online store conversion rate, from the store's own report.", column: 'Conversion rate', bars: [['Before', 1.64, '1.64%'], ['After', 6.61, '6.61%']] },
    pull: 'We’re super happy with the results',
    next: 'outomated',
  },
  outomated: {
    intro: 'One founder was building the product. The other was doing the selling. They needed someone to own marketing.',
    problem: {
      title: 'Two founders. No marketer.',
      text: [
        'Outomated helps developers check that their websites work on different browsers and devices. It was a young startup in a very competitive market.',
        'Sales relied on the founders, and few website visitors became customers.',
        'To find the right customers faster, they wanted one person to own marketing from start to finish.',
      ],
    },
    moves: [
      { art: 'outo-site', title: 'We gave the website a new message', text: 'Few visitors were converting, so we changed the positioning, the design system and the whole website.' },
      { art: 'outo-rank', title: 'We reached the top five in three weeks', text: 'More than ten blog posts ranked in the top five search results. They brought in many more readers who were close to buying.' },
      { art: 'outo-ads', title: "We showed up in competitors' searches", text: "Google Ads reached people who were already looking to buy. That filled the pipeline, and their early feedback helped shape the product's new direction." },
    ],
    chart: { kind: 'bars', title: 'What the pipeline looked like', note: 'Total deal value by stage, from the Outomated HubSpot board.', column: 'Deal value', bars: [['Sales qualified lead', 53000, '$53K'], ['Demo', 17000, '$17K'], ['Qualified to buy', 2000, '$2K'], ['Trial', 6000, '$6K']] },
    pull: 'Crucial to our success as an early stage startup',
    next: 'northern-performance',
  },
  'northern-performance': {
    intro: '60% of its website traffic came from Google Ads, and those leads were expensive.',
    problem: {
      title: 'One big channel, at a high price',
      text: [
        'Northern Performance has sold car parts since 1977. Google Ads brought in 60% of its traffic. The rest was direct or organic.',
        'Leads from Google Ads cost too much. The company wanted another channel that could grow, without giving up lead quality.',
        'It had already tried Facebook and Instagram, and the results were disappointing.',
      ],
    },
    moves: [
      { art: 'north-ads', title: 'We gave Facebook and Instagram another try', text: 'This time we started small, with a limited budget and a plan that led people step by step from first look to purchase.' },
      { art: 'north-scale', title: 'Then we scaled to $50K a month', text: 'Once the ads gained traction, we gradually raised the budget. Facebook and Instagram became the second biggest source of revenue.' },
      { art: 'north-search', title: 'We made the right part easier to find', text: 'We redesigned the landing page and the search experience, and more visitors converted.' },
    ],
    pull: 'Great guy to work with',
    next: 'anandhamaya-yoga-studio',
  },
  'anandhamaya-yoga-studio': {
    intro: 'An earlier website project had cost twice the original quote. The site still crashed often.',
    problem: {
      title: 'Paid double. Still crashing.',
      text: [
        'Anandhamaya offers yoga therapy to professionals in India. Bad experiences had made it hard for the founder to trust freelancers.',
        'The website crashed often. Even small changes meant waiting a long time for developers.',
        'The studio needed a website that simply worked, and that it could update without help.',
      ],
    },
    moves: [
      { art: 'yoga-choose', title: 'We chose Webflow over WordPress', text: 'Both were options for editing without code. Webflow won because of its high performance.' },
      { art: 'yoga-copy', title: 'We made pages easy to copy', text: 'Ready made templates cover most of the layouts. To add a page, the studio duplicates one and changes the content.' },
      { art: 'yoga-week', title: 'All 17 pages were done in a week', text: "I took care of the content and the images too. The finished website did well on Google's Core Web Vitals and was optimized for search." },
    ],
    pull: 'Even better than I had imagined',
    next: 'lockall',
  },
  lockall: {
    intro: 'Referral partners sent plenty of signups. The team had no way to tell which ones to call first.',
    problem: {
      title: 'Too many signups for a small team',
      text: [
        'Lockall offers smart lockers and storage in the heart of Paris. Referral partners sent it a high volume of signups, from businesses and consumers.',
        'Nothing separated the valuable leads from the rest.',
        'With limited people, Lockall had to know who to contact first.',
      ],
    },
    moves: [
      { art: 'lock-connect', title: 'We connected referrals to the phone system', text: "Zapier linked the referral tool with Lockall's cloud phone system, and made sure every detail landed in the right field." },
      { art: 'lock-sort', title: 'We sorted signups by where they came from', text: 'With the right details in place, leads from referral partners could be split into clear groups.' },
      { art: 'lock-score', title: 'We scored every lead', text: 'A 73 point system looks at email domain, pipeline, meetings attended and emails opened. Sales reps see a priority score, so they know who to call first.' },
    ],
    chart: { kind: 'line', title: 'Up to 591 contacts in one month', note: "Contacts per month, redrawn from Lockall's HubSpot dashboard.", column: 'Contacts', labels: months(2021, 6, 21), ceiling: 650, ticks: [200, 400, 600], values: [8, 5, 5, 118, 187, 34, 10, 14, 14, 10, 101, 117, 119, 126, 349, 591, 447, 311, 151, 209, 218] },
    pull: 'Dedication to our success',
    next: '100ms',
  },
};
