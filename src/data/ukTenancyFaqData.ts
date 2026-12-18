export type FaqCategory =
  | 'Tenancy & Notice'
  | 'Deposits & Rent'
  | 'Referencing & Pets'
  | 'Bills & UK Nations';

export interface UkTenancyFaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: ('All' | FaqCategory)[] = [
  'All',
  'Tenancy & Notice',
  'Deposits & Rent',
  'Referencing & Pets',
  'Bills & UK Nations',
];

export const UK_TENANCY_FAQS: UkTenancyFaqItem[] = [
  {
    id: 'faq-1',
    category: 'Tenancy & Notice',
    question: 'Is there any 6-month or 12-month minimum tenancy term on mols.network?',
    answer:
      'No. In line with England’s Renters’ Rights Act, fixed-term 6-month or 12-month minimum tenancy lock-ins are abolished. Every advertised residential property on mols.network is offered as an Assured Periodic Tenancy (APT) from day one with no minimum term, and every listing is capped at £7,500 pcm (£90,000 per year) to remain within statutory assured tenancy protections.',
  },
  {
    id: 'faq-2',
    category: 'Tenancy & Notice',
    question: 'How much notice does a tenant have to give to leave an Assured Periodic Tenancy?',
    answer:
      'A tenant can end an Assured Periodic Tenancy at any point from day one by serving at least 2 months’ written notice aligned to end on the last day of a rental period, unless both landlord and tenant agree in writing to a shorter notice period.',
  },
  {
    id: 'faq-3',
    category: 'Tenancy & Notice',
    question: 'Can a landlord or letting agent include a minimum stay clause in a UK contract?',
    answer:
      'No. Attempting to let a residential property in England on a fixed-term AST or enforcing a backdoor minimum stay lock-in breaches the Housing Act 1988 (as amended by the Renters’ Rights Act) and exposes landlords or letting agents to local council civil penalties.',
  },
  {
    id: 'faq-4',
    category: 'Tenancy & Notice',
    question: 'How can a landlord end a tenancy now that Section 21 “no-fault” evictions are abolished?',
    answer:
      'Landlords can no longer serve Section 21 no-fault notices in England. Possession may only be sought using legally defined Section 8 grounds (such as serious rent arrears or breach of tenancy, or selling / moving in after an initial 12-month protected period with statutory notice).',
  },
  {
    id: 'faq-5',
    category: 'Deposits & Rent',
    question: 'How much security deposit can a landlord or agent legally charge in the UK?',
    answer:
      'Under the Tenant Fees Act 2019 in England, security deposits are strictly capped at 5 weeks’ rent where total annual rent is under £50,000, or 6 weeks’ rent where annual rent is £50,000 or more. All deposits must be protected in a government-approved Tenancy Deposit Protection scheme (TDS, DPS, or MyDeposits) within 30 calendar days with Prescribed Information issued.',
  },
  {
    id: 'faq-6',
    category: 'Deposits & Rent',
    question: 'How much holding deposit can an agent take to reserve a rental home?',
    answer:
      'Holding deposits are legally capped at a maximum of 1 week’s rent under the Tenant Fees Act 2019. Agents normally have 15 calendar days (unless extended by written agreement) to complete referencing and agree the tenancy, or refund the holding deposit within 7 days if the landlord withdraws.',
  },
  {
    id: 'faq-7',
    category: 'Deposits & Rent',
    question: 'Can a landlord ask for 6 or 12 months’ rent upfront in England?',
    answer:
      'No. Under the Renters’ Rights Act in England, landlords and letting agents cannot require, request, or accept more than 1 month’s rent in advance prior to entering into a residential tenancy.',
  },
  {
    id: 'faq-8',
    category: 'Deposits & Rent',
    question: 'Are rental bidding wars or offers above the advertised monthly rent allowed?',
    answer:
      'No. Every listing must publish a clear, specific asking rent (capped at £7,500 pcm on mols.network), and landlords and letting agents are prohibited from encouraging, inviting, or accepting offers above the advertised monthly rent.',
  },
  {
    id: 'faq-9',
    category: 'Deposits & Rent',
    question: 'How often and by how much can my landlord increase the rent?',
    answer:
      'Rent can only be increased once every 12 months using a statutory Section 13 notice with at least 2 months’ written notice. Tenants retain the legal right to challenge above-market rent increases free of charge at the First-tier Tribunal before the new rent takes effect.',
  },
  {
    id: 'faq-10',
    category: 'Deposits & Rent',
    question: 'Are tenant admin fees, referencing fees, or check-in inventory fees legal?',
    answer:
      'No. The Tenant Fees Act 2019 bans tenant administration fees, credit-check or referencing fees, inventory check-in fees, and tenancy renewal charges in England. Only rent, capped holding/security deposits, utilities/Council Tax, and specific permitted default or variation fees are lawful.',
  },
  {
    id: 'faq-11',
    category: 'Referencing & Pets',
    question: 'What documents are required for UK tenant referencing and Right to Rent checks?',
    answer:
      'Every adult occupier (18+) must complete statutory Right to Rent checks using an original passport or Home Office share code prior to move-in. Referencing usually verifies employment income (typically around 30x monthly rent annually), credit history, and prior landlord references; overseas applicants without UK credit history should ask the agent early about employer confirmations or a UK-based guarantor.',
  },
  {
    id: 'faq-12',
    category: 'Referencing & Pets',
    question: 'Can I keep a pet in a rented flat or house under the Renters’ Rights Act?',
    answer:
      'Yes—tenants in England have a statutory right to request permission to keep a pet in writing. Landlords must respond within 28 days and cannot unreasonably refuse consent unless justified (for example, by a superior leasehold prohibition on the building).',
  },
  {
    id: 'faq-13',
    category: 'Referencing & Pets',
    question: 'Who is responsible for boiler repairs, leaks, damp, and mould in a rental property?',
    answer:
      'Under Section 11 of the Landlord and Tenant Act 1985, the landlord is responsible for maintaining the structure, exterior, roof, guttering, heating boiler, radiators, plumbing, and sanitary fittings. Awaab’s Law also imposes strict statutory timeframes for landlords to investigate and fix serious damp, mould, and Category 1 health hazards.',
  },
  {
    id: 'faq-14',
    category: 'Referencing & Pets',
    question: 'When must my tenancy deposit be returned after moving out?',
    answer:
      'Once both tenant and landlord agree on any deductions, the deposit must be returned within 10 days. If there is a disagreement over cleaning or damage beyond fair wear and tear, the disputed amount stays protected in TDS, DPS, or MyDeposits and can be resolved via free Alternative Dispute Resolution using the check-in and check-out inventories.',
  },
  {
    id: 'faq-15',
    category: 'Bills & UK Nations',
    question: 'Who pays Council Tax, water, electricity, gas, and broadband in a UK let?',
    answer:
      'Unless a listing explicitly states that utilities are included, tenants are responsible for registering and paying Council Tax, water, gas, electricity, and broadband from day one of the tenancy. Sole occupiers can claim a 25% Single Person Council Tax discount and full-time students may qualify for exemption.',
  },
  {
    id: 'faq-16',
    category: 'Bills & UK Nations',
    question: 'Does the Renters’ Rights Act apply across England, Scotland, Wales, and Northern Ireland?',
    answer:
      'The Renters’ Rights Act applies to private residential tenancies in England. Scotland (open-ended Private Residential Tenancies), Wales (Renting Homes (Wales) Act 2016 occupation contracts), and Northern Ireland (Private Tenancies Act) operate separate statutory tenancy rules.',
  },
];

export function buildFaqPageJsonLd(pageUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    name: 'UK Tenancy & Renters’ Rights Act FAQ — mols.network',
    url: pageUrl,
    mainEntity: UK_TENANCY_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
