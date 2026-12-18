export type GuideCategory =
  | 'Schools & Area'
  | 'Deposits & Money'
  | 'Movers & Connections'
  | 'Landlord Requirements'
  | 'Renters’ Advice';

export interface GuideSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface GuideReference {
  label: string;
  domain: string;
  url: string;
  note: string;
}

export interface EditorialGuide {
  id: string;
  category: GuideCategory;
  title: string;
  deck: string;
  readTime: string;
  updatedLabel: string;
  imageUrl: string;
  imageAlt: string;
  figureCaption: string;
  keyFacts: { label: string; value: string }[];
  sections: GuideSection[];
  checklistTitle: string;
  checklist: string[];
  references?: GuideReference[];
  relatedActionLabel?: string;
  relatedActionTarget?: 'public' | 'map' | 'regulations' | 'landlords' | 'rules';
}

export const ARTICLE_REFERENCES: GuideReference[] = [
  {
    label: '00.house',
    domain: '00.house',
    url: 'https://00.house/',
    note: 'UK residential property search and lettings discovery.',
  },
  {
    label: 'Malkanat.com',
    domain: 'malkanat.com',
    url: 'https://malkanat.com/',
    note: 'Property sourcing, landlord advisory, and residential insights.',
  },
  {
    label: 'schoola.uk',
    domain: 'schoola.uk',
    url: 'https://schoola.uk/',
    note: 'UK school network, catchments, and local education reference.',
  },
  {
    label: 'mols.network',
    domain: 'mols.network',
    url: 'https://mols.network/',
    note: 'Multiple Open Listing Service — compliant UK collaborative lettings network.',
  },
];

export interface VisualQaItem {
  id: string;
  topic: string;
  question: string;
  shortAnswer: string;
  imageUrl: string;
  imageAlt: string;
  guideId: string;
}

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    id: 'school-network',
    category: 'Schools & Area',
    title: 'School Networks, Catchments & Family Moves Across UK Postcodes',
    deck: 'How Ofsted ratings, straight-line catchment tie-breakers, and Tube or Metrolink school-run links shape where renting families shortlist first.',
    readTime: '5 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/photo_house3_aafa2cac.jpeg',
    imageAlt: 'London brick family residence with landscaped courtyard garden and lawn',
    figureCaption: 'Fig. 1 — Family townhouse courtyard ideal for long-term school-zone lettings.',
    keyFacts: [
      { label: 'Primary Admissions Window', value: 'Mid-January (England)' },
      { label: 'Secondary Window', value: '31 October (England)' },
      { label: 'Map Radius Check', value: '1.6 km Schools Layer' },
    ],
    sections: [
      {
        heading: '01. Understanding Catchment Distances vs Open Admissions',
        body: [
          'In high-demand boroughs such as Kensington & Chelsea, Islington, Wandsworth, and South Manchester, oversubscribed state primary and secondary schools often allocate places after siblings and looked-after children using straight-line home-to-school gate distance.',
          'Because fixed-term lock-ins have been replaced by Assured Periodic Tenancies under the Renters’ Rights Act, families should check whether their council admissions authority requires a current utility bill, Council Tax registration, and evidence of physical occupation on the application cut-off date rather than a multi-year lease.',
        ],
        bullets: [
          'Check last three years of local authority "last distance offered" tables alongside schoola.uk catchment notes before committing to a street.',
          'Verify whether siblings at partner infant/junior schools qualify under linked-school priority rules.',
          'Use the live map Schools & Nurseries pin filter on mols.network to inspect nurseries, primaries, and secondaries around any UK postcode.',
        ],
      },
      {
        heading: '02. Mapping Safe Commutes & Independent School Coach Routes',
        body: [
          'For older pupils attending grammar, faith, or independent schools across London and Greater Manchester, proximity to a single direct bus, Overground, Underground, or Metrolink line matters more than walking distance.',
          'Toggle "Bus & Metro Lines" alongside "Schools & Nurseries" on the UK Map view to see live route stops and station walking times before booking accompanied viewings.',
        ],
      },
    ],
    checklistTitle: 'Family & School Search Checklist',
    checklist: [
      'Confirm Ofsted inspection date and admissions criteria (distance vs faith/banding).',
      'Test peak morning bus/Tube/Metrolink journey times directly from the property postcode.',
      'Ask the listing agent about local resident parking permits for school drop-offs.',
      'Verify in-year transfer availability with the council admissions team if moving mid-term.',
    ],
    relatedActionLabel: 'Explore Schools on Live UK Map',
    relatedActionTarget: 'map',
  },
  {
    id: 'landlord-requirements',
    category: 'Landlord Requirements',
    title: 'UK Landlord Compliance & Legal Requirements Checklist (2026)',
    deck: 'Every statutory safety certificate, licensing check, written statement, and client-money safeguard landlords must complete before marketing or handing over keys.',
    readTime: '6 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/kensngton_house_e94e1ad6.jpeg',
    imageAlt: 'Sunlit London drawing room with steel-framed garden doors and built-in bookcases',
    figureCaption: 'Fig. 2 — Compliant London residence prepared to current safety and EPC standards.',
    keyFacts: [
      { label: 'Gas Safety (CP12)', value: 'Every 12 months' },
      { label: 'Electrical (EICR)', value: 'Every 5 years' },
      { label: 'Deposit Registration', value: 'Within 30 days' },
    ],
    sections: [
      {
        heading: '01. Mandatory Safety Certificates Before Move-In',
        body: [
          'Before any tenant collects keys, the landlord or appointed lead letting agent must hold and serve valid copies of the annual Gas Safety Record (CP12 from a Gas Safe engineer), a five-year Electrical Installation Condition Report (EICR rated Satisfactory), and an Energy Performance Certificate (EPC Band E or above unless exempt).',
          'Working smoke alarms are required on every storey used as living accommodation, and a carbon monoxide alarm is mandatory in any room with a fixed combustion appliance (including gas boilers, excluding gas cookers).',
        ],
        bullets: [
          'Gas Safety Record (CP12): Renewed annually and copy provided within 28 days or prior to move-in.',
          'EICR: Tested by a qualified inspector every 5 years; C1/C2 faults remediated within 28 days.',
          'Awaab’s Law & Decent Homes Standard: Strict statutory deadlines apply to investigating and fixing damp, mould, and Category 1 hazards.',
        ],
      },
      {
        heading: '02. Right to Rent, Written Tenancy Information & Deposit Protection',
        body: [
          'Every adult occupier (18+) must complete statutory Right to Rent checks using original passport documents or a Home Office share code before tenancy start.',
          'Deposits must be placed in a government-approved scheme (TDS, DPS, or MyDeposits) within 30 calendar days, accompanied by signed Prescribed Information. Under the Renters’ Rights Act, landlords must also supply the required statutory written tenancy statement reflecting Assured Periodic terms with no minimum stay clause.',
        ],
      },
      {
        heading: '03. Selective Licensing, HMOs & Agent Redress',
        body: [
          'Many London boroughs and Manchester wards enforce Additional or Selective Licensing even for single-family lets. Instructed letting agents must belong to an approved Redress Scheme (The Property Ombudsman or Property Redress Scheme) and hold Client Money Protection (CMP).',
        ],
      },
    ],
    checklistTitle: 'Pre-Letting Landlord Sign-Off',
    checklist: [
      'Annual Gas Safety Certificate (CP12) & 5-year EICR in date',
      'EPC Band E or better (check local MEES updates)',
      'Smoke alarms on every floor + CO alarms by boilers/fires',
      'Local council Selective / Additional HMO licence verified',
      'Government-backed deposit protection + Prescribed Information ready',
      'Right to Rent verification & statutory written statement prepared',
    ],
    relatedActionLabel: 'Open For Landlords Portal',
    relatedActionTarget: 'landlords',
  },
  {
    id: 'deposits-and-inventory',
    category: 'Deposits & Money',
    title: 'Tenancy Deposits, Holding Caps & Protecting Your Check-Out Return',
    deck: 'How statutory 5-week deposit caps, holding deposit rules, and photographic inventories protect both landlords and tenants at the end of a let.',
    readTime: '4 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/home33_d6e43c89.jpeg',
    imageAlt: 'High-ceilinged period drawing room with crystal chandelier and bespoke upholstery',
    figureCaption: 'Fig. 3 — Documenting soft furnishings, brassware, and flooring at check-in avoids end-of-tenancy disputes.',
    keyFacts: [
      { label: 'Holding Deposit Cap', value: 'Max 1 week’s rent' },
      { label: 'Security Deposit (<£50k/yr)', value: 'Max 5 weeks’ rent' },
      { label: 'Security Deposit (≥£50k/yr)', value: 'Max 6 weeks’ rent' },
    ],
    sections: [
      {
        heading: '01. What You Can (and Cannot) Be Asked to Pay Upfront',
        body: [
          'Under the Tenant Fees Act 2019 in England, letting agents and landlords cannot charge tenant administration fees, referencing fees, inventory check-in fees, or tenancy renewal fees. Only rent, a refundable holding deposit (capped at 1 week’s rent), a security deposit (5 or 6 weeks’ rent), and permitted default/variation payments are lawful.',
          'Once a holding deposit is paid, the agent has 15 days (unless extended by mutual written agreement) to enter into the tenancy or refund the sum within 7 days if negotiations end cleanly.',
        ],
      },
      {
        heading: '02. Why the Check-In Inventory Is Your Best Evidence',
        body: [
          'Independent inventory clerks record high-resolution date-stamped photographs of walls, flooring, kitchen appliances, mattresses, and garden condition on day one. Tenants normally have 7 days to add written comments or missing-item notes.',
          'At check-out, scheme adjudicators compare the check-out report strictly against the check-in report, allowing for "fair wear and tear" based on tenancy length and household size.',
        ],
      },
    ],
    checklistTitle: 'Deposit Protection Action Plan',
    checklist: [
      'Confirm your deposit scheme certificate ID (TDS, DPS, or MyDeposits) within 30 days of payment.',
      'Take your own timestamped photos of every room, carpet edge, and appliance interior on move-in day.',
      'Submit inventory amendments in writing within 7 days of receiving keys.',
      'Request professional end-of-tenancy cleaning receipts only where matched to initial inventory standards.',
    ],
    relatedActionLabel: 'View Renters’ Rights Act Rules',
    relatedActionTarget: 'regulations',
  },
  {
    id: 'movers-and-handover',
    category: 'Movers & Connections',
    title: 'UK Movers, Parking Suspensions & Key Handover Day Playbook',
    deck: 'How to schedule removals firms, reserve London or Manchester loading bays, insure transit items, and run a calm 45-minute key handover.',
    readTime: '5 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/house__1b091853.jpeg',
    imageAlt: 'Georgian brick townhouse exterior with glass conservatory and garden columns',
    figureCaption: 'Fig. 4 — Checking street access, steps, and conservatory clearance ahead of van arrival prevents delays.',
    keyFacts: [
      { label: 'Parking Bay Notice', value: '7–14 days to council' },
      { label: 'Mover Accreditation', value: 'BAR / Which? Trusted' },
      { label: 'Key Overlap Buffer', value: 'Allow 2–3 days if possible' },
    ],
    sections: [
      {
        heading: '01. Booking Removals & Checking Building Access',
        body: [
          'Ask your removals team for an in-person or video survey two weeks prior—paying close attention to narrow Victorian staircases, lift dimensions in Canary Wharf or Manchester towers, and loading-bay height restrictions.',
          'If the street outside is Controlled Parking Zone (CPZ) or red-route adjacent, apply to the local borough council for a temporary Parking Bay Suspension at least 10 working days before moving day.',
        ],
        bullets: [
          'Check whether building management requires a refundable lift-protection deposit and timed service slot.',
          'Confirm "Goods in Transit" and "Public Liability" insurance certificates before paying a deposit.',
          'Pack an overnight essentials box (kettle, chargers, bulbs, toilet roll, spare bedding, key documents) separately in your own car or cab.',
        ],
      },
      {
        heading: '02. Key Handover & Stopcock Check',
        body: [
          'During handover, test every key set (front door, communal fob, letterbox, window locks, garden shed) while the agent or inventory clerk is present. Ask them to point out the internal water stopcock, electricity consumer unit (fuse box), gas shut-off valve, and boiler pressure gauge.',
        ],
      },
    ],
    checklistTitle: '14-Day Moving Countdown',
    checklist: [
      'Confirm removals booking & building loading-bay or lift slot.',
      'Apply for local council parking bay suspension if required.',
      'Arrange Royal Mail Redirection for 3–6 months.',
      'Test keys, window locks, stopcock, and fuse box during key collection.',
    ],
    relatedActionLabel: 'Browse Homes to Let',
    relatedActionTarget: 'public',
  },
  {
    id: 'home-connections',
    category: 'Movers & Connections',
    title: 'Connections Guide: Broadband, Gas, Electricity, Water & Council Tax',
    deck: 'Exactly what to photograph and register on day one so you never inherit a previous occupant’s energy tariff or wait weeks for full-fibre Wi-Fi.',
    readTime: '5 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/houses_f7cf2121.jpeg',
    imageAlt: 'Bespoke navy kitchen with marble island, brass pendant lamps, and glazed pantry',
    figureCaption: 'Fig. 5 — Kitchens and utility cupboards hold smart meters, stopcocks, and ONT fibre boxes to log on day one.',
    keyFacts: [
      { label: 'Broadband Lead Time', value: '10–14 working days' },
      { label: 'Opening Meter Reads', value: 'Photo within 24 hrs' },
      { label: 'Single Person Discount', value: '25% Council Tax off' },
    ],
    sections: [
      {
        heading: '01. Energy & Water Without Tariff Surprises',
        body: [
          'On move-in day, locate the gas and electricity meters (or smart In-Home Display) and take clear, well-lit photographs showing the serial numbers and reading digits. Send them to the existing supplier within 48 hours to open your account accurately on the day your tenancy begins.',
          'Register with the regional water company (e.g., Thames Water in London or United Utilities in Manchester), and confirm whether the property is billed on a water meter or rateable value.',
        ],
      },
      {
        heading: '02. Full-Fibre Broadband & Landlord Consent for Installations',
        body: [
          'Check Openreach, CityFibre, Community Fibre, or Virgin Media availability at least two weeks ahead using the exact flat/house postcode. If an ONT optical box is already fitted indoors, activation can be remote within days; if a new external hole needs drilling, seek written landlord consent beforehand.',
        ],
        bullets: [
          'Register for Council Tax online with your local borough on day one (apply for the 25% Single Person Discount or full-time student exemption if eligible).',
          'Update DVLA driving licence, vehicle V5C, NHS GP surgery, bank statements, and the Electoral Register.',
          'Confirm whether TV Licence is required for live broadcasts or BBC iPlayer.',
        ],
      },
    ],
    checklistTitle: 'Day-One Utility & Broadband Checklist',
    checklist: [
      'Photograph gas, electricity, and water meter readings + serial numbers',
      'Check broadband router/ONT port and activate pre-ordered fibre',
      'Set up Council Tax account with your local London/Manchester borough',
      'Confirm heating programmer / thermostat schedule and boiler pressure (1–1.5 bar)',
    ],
    relatedActionLabel: 'Browse Homes to Let',
    relatedActionTarget: 'public',
  },
  {
    id: 'first-time-renters',
    category: 'Renters’ Advice',
    title: 'First-Time UK Renter Advice: Viewings, Referencing & Avoiding Bidding',
    deck: 'Clear, practical steps for newcomers and first-time UK tenants—from spotting damp and checking water pressure to referencing without upfront surprises.',
    readTime: '5 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/houseee_bd4ad1fc.jpeg',
    imageAlt: 'Bright vaulted living room with coastal-blue fireplace, woven armchairs, and soft textiles',
    figureCaption: 'Fig. 6 — Inspect daylight, window seals, and radiator warmth during an afternoon viewing.',
    keyFacts: [
      { label: 'Rent Bidding Wars', value: 'Prohibited (England)' },
      { label: 'Notice Flexibility', value: '2 months (no min stay)' },
      { label: 'Referencing Affordability', value: 'Typically 30x monthly rent' },
    ],
    sections: [
      {
        heading: '01. What to Look For During a 20-Minute Viewing',
        body: [
          'Turn on the bathroom shower to test water pressure and hot-water delay, inspect corners behind curtains or under sinks for condensation or musty odours, and check mobile signal reception inside bedrooms.',
          'Ask the accompanying agent which bills are included (if any), what Council Tax band applies, and how repairs are reported once moved in.',
        ],
      },
      {
        heading: '02. Referencing, Overseas Relocations & Fair Offers',
        body: [
          'Under the Renters’ Rights Act, advertised rents are transparent and agents cannot invite or accept bids above the published monthly figure. Referencing typically verifies employment income (often ~30x monthly rent annually), previous landlord references, and credit history.',
          'If you are relocating from abroad without UK credit history, speak with your introducing or listing agent early about employer confirmation letters or UK-based guarantors.',
        ],
      },
    ],
    checklistTitle: 'Smart Viewing Questions to Ask',
    checklist: [
      'Which energy & water suppliers currently serve the home?',
      'Which items in the room stay (furnished vs staged items)?',
      'Is resident street parking or cycle storage available?',
      'Does the landlord manage repairs directly or via the listing agency?',
    ],
    relatedActionLabel: 'Read Renters’ Rights Act FAQ',
    relatedActionTarget: 'regulations',
  },
  {
    id: 'co-broking-for-renters',
    category: 'Renters’ Advice',
    title: 'How Non-Exclusive Agent Collaboration Helps Tenants & Landlords',
    deck: 'Why sharing vetted rental instructions across trusted local agencies gives tenants broader access while keeping one accountable listing agent.',
    readTime: '3 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/living_82756269.jpeg',
    imageAlt: 'Classic London reception room with twin arched doorways opening to a formal dining space',
    figureCaption: 'Fig. 7 — Shared network listings let an applicant’s local agent arrange accompanied viewings seamlessly.',
    keyFacts: [
      { label: 'Extra Tenant Fees', value: '£0 (Zero extra cost)' },
      { label: 'Landlord Mandate', value: 'Single Lead Agent' },
      { label: 'Split Transparency', value: 'Pre-agreed between agents' },
    ],
    sections: [
      {
        heading: '01. One Point of Contact Across Multiple Neighbourhoods',
        body: [
          'Searchers relocating across London or between London and Manchester often register with one trusted neighbourhood agent—yet the right property may be held by an independent agency three postcodes away.',
          'Through mols.network, partner agencies collaborate transparently on shared listings without touching the landlord’s private details or charging the tenant any additional fee.',
        ],
      },
    ],
    checklistTitle: 'What Collaboration Means for You',
    checklist: [
      'No extra commission or finder’s fee paid by the tenant.',
      'Accompanied viewings coordinated smoothly between both agencies.',
      'Timestamped introduction protection for the introducing agency.',
      'Landlord contact details stay protected with the primary agent.',
    ],
    relatedActionLabel: 'Read Six Collaboration Rules',
    relatedActionTarget: 'rules',
  },
  {
    id: 'winter-care-and-gardens',
    category: 'Landlord Requirements',
    title: 'Seasonal Home Care, Gardens, Heating & Awaab’s Law Standards',
    deck: 'Balancing landlord structural responsibilities and garden upkeep with simple tenant ventilation and winter-pipe precautions.',
    readTime: '4 min read',
    updatedLabel: 'Updated Dec 2026',
    imageUrl: '/assets/aistudio/living_room_christmas_cf48027b.jpeg',
    imageAlt: 'Bright period drawing room with tall sash windows, golden curtains, and seasonal winter tree',
    figureCaption: 'Fig. 8 — Keeping period sash windows draught-sealed and extractor fans clean helps maintain warmth.',
    keyFacts: [
      { label: 'Emergency Hazards', value: '24-hour investigation rule' },
      { label: 'Damp & Mould', value: 'Strict statutory timescales' },
      { label: 'Outdoor Maintenance', value: 'Agreed in tenancy terms' },
    ],
    sections: [
      {
        heading: '01. Heating, Damp Prevention & Landlord Repair Duties',
        body: [
          'Section 11 of the Landlord and Tenant Act 1985 requires landlords to keep the structure, exterior, boilers, radiators, and plumbing in repair. Awaab’s Law adds strict statutory timeframes for investigating and resolving serious damp, mould, and health hazards.',
          'On a day-to-day basis, tenants help prevent surface condensation by running kitchen and bathroom extractor fans during cooking or showers and keeping trickle vents open.',
        ],
      },
    ],
    checklistTitle: 'Seasonal Care Essentials',
    checklist: [
      'Bleed radiators at the start of winter and check boiler pressure.',
      'Report roof leaks, gutter overflows, or persistent damp spots immediately in writing.',
      'Check tenancy terms for shared vs private garden lawn/hedge upkeep.',
    ],
    relatedActionLabel: 'See Renters’ Act Protections',
    relatedActionTarget: 'regulations',
  },
];

export const VISUAL_QA_ITEMS: VisualQaItem[] = [
  {
    id: 'qa-1',
    topic: 'School Network & Catchments',
    question: 'How do I check catchment distances and nurseries before booking viewings?',
    shortAnswer:
      'Use our UK Map’s Schools & Nurseries layer alongside Bus & Metro Lines to measure gate proximity and direct commutes.',
    imageUrl: '/assets/aistudio/photo_house3_aafa2cac.jpeg',
    imageAlt: 'Courtyard garden and London brick townhouse residence',
    guideId: 'school-network',
  },
  {
    id: 'qa-2',
    topic: 'Minimum Term & Periodic Rules',
    question: 'Can a landlord still ask me to sign a 6-month or 12-month lock-in?',
    shortAnswer:
      'No. Under England’s Renters’ Rights Act, all new residential lets start as Assured Periodic Tenancies with 2 months’ notice flexibility.',
    imageUrl: '/assets/aistudio/townhouse_72c858ee.jpeg',
    imageAlt: 'Period London townhouse salon with arched timber bookcases and marble fireplace',
    guideId: 'first-time-renters',
  },
  {
    id: 'qa-3',
    topic: 'Deposits & Check-Out Fair Wear',
    question: 'How much deposit can an agent take, and how is it protected?',
    shortAnswer:
      'Capped at 5 weeks’ rent (under £50,000/yr) and protected in TDS, DPS, or MyDeposits within 30 days—with zero admin or check-in fees.',
    imageUrl: '/assets/aistudio/home33_d6e43c89.jpeg',
    imageAlt: 'Drawing room with chandelier and velvet upholstery',
    guideId: 'deposits-and-inventory',
  },
  {
    id: 'qa-4',
    topic: 'Connections & Day-One Bills',
    question: 'What utilities, broadband, and council accounts should I set up first?',
    shortAnswer:
      'Photograph gas, electricity, and water meters within 24 hours, register Council Tax online, and pre-order full-fibre broadband 10–14 days prior.',
    imageUrl: '/assets/aistudio/houses_f7cf2121.jpeg',
    imageAlt: 'Navy shaker kitchen with brass pendants and marble island',
    guideId: 'home-connections',
  },
  {
    id: 'qa-5',
    topic: 'Landlord Legal Requirements',
    question: 'Which certificates must a landlord hold before handover?',
    shortAnswer:
      'Valid annual Gas Safety (CP12), 5-year EICR, EPC rating, tested smoke/CO alarms, Right to Rent verification, and deposit Prescribed Information.',
    imageUrl: '/assets/aistudio/kensngton_house_e94e1ad6.jpeg',
    imageAlt: 'Crittall garden doors and period drawing room in Kensington',
    guideId: 'landlord-requirements',
  },
  {
    id: 'qa-6',
    topic: 'Outdoor Gardens & Pets Consent',
    question: 'Can tenants request pets or use shared courtyard gardens?',
    shortAnswer:
      'Tenants have a statutory right to request a pet (refusals must be reasonable), while garden upkeep terms are stated clearly at agreement stage.',
    imageUrl: '/assets/aistudio/garden_house_cf3a39b4.jpeg',
    imageAlt: 'White columned garden terrace with outdoor dining table and summerhouse',
    guideId: 'winter-care-and-gardens',
  },
];
