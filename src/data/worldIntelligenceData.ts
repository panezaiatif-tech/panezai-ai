// PANEZAI AI — Complete Global Knowledge & 2026 World Intelligence Data Repository

export interface WorldNewsItem {
  id: string;
  headline: string;
  category: 'international' | 'politics' | 'economy' | 'science_tech' | 'sports' | 'environment' | 'pakistan' | 'regional';
  country: string;
  location: string;
  dateTime: string;
  peopleOrgs: string[];
  explanation: string;
  whatHappened: string;
  whyItHappened: string;
  consequences: string;
  latestDevelopments: string;
  sources: Array<{ name: string; url: string; date: string }>;
  isBreaking?: boolean;
}

export interface YearEvent2026 {
  id: string;
  title: string;
  month: number; // 1-12
  dateRange: string;
  location: string;
  category: 'summit' | 'sports' | 'space_science' | 'cultural_religious' | 'elections' | 'tech_expo';
  status: 'completed' | 'ongoing' | 'scheduled';
  participants: string[];
  purpose: string;
  outcomes: string;
  sources: string[];
}

export interface CountryProfile {
  id: string;
  name: string;
  officialName: string;
  continent: 'Asia' | 'Europe' | 'Africa' | 'Americas' | 'Oceania';
  flagEmoji: string;
  capital: string;
  population: string;
  currency: string;
  officialLanguages: string[];
  governmentStructure: string;
  headOfState: string;
  headOfGovernment: string;
  nationalInstitutions: string[];
  majorSubdivisions: string[];
  geographyClimate: string;
  economyIndustries: string;
  educationHealth: string;
  key2026Developments: string;
  nationalSports: string[];
  majorCities: string[];
}

export interface BalochistanDistrictDetail {
  id: string;
  name: string;
  status: string;
  elevation: string;
  population: string;
  geographyClimate: string;
  economicDrivers: string;
  educationHealth: string;
  key2026Developments: string;
}

export interface PakistanRegionDetail {
  id: string;
  name: string;
  type: 'Province' | 'Federal Territory' | 'Autonomous Territory' | 'Special District';
  capital: string;
  population: string;
  administration: string;
  geography: string;
  keyDistricts: string[];
  economyProjects: string[];
  educationBoards: string[];
  milestones2026: string[];
  highlightNotes?: string;
  detailedDistricts?: BalochistanDistrictDetail[];
}

export interface SportsCoverageItem {
  id: string;
  sport: 'football' | 'cricket' | 'formula1' | 'tennis' | 'basketball' | 'combat' | 'hockey' | 'athletics';
  title: string;
  tournament: string;
  status: 'Recent Result' | 'Upcoming Fixture' | 'Tournament Record' | 'Rankings & Transfers';
  dateOrSchedule: string;
  details: string;
  participantsOrTeams: string;
  scoreOrRanking?: string;
  analysis: string;
  officialSource: string;
}

export interface ScienceTechBreakthrough {
  id: string;
  title: string;
  field: 'Artificial Intelligence' | 'Space & Astronomy' | 'Biotech & Medicine' | 'Quantum & Computing' | 'Renewable & EVs' | 'Telecom & 6G';
  leadOrgOrPerson: string;
  date: string;
  status: 'Verified Breakthrough' | 'Commercial Launch' | 'Mission Milestone' | 'Peer-Reviewed Paper';
  description: string;
  significance: string;
  source: string;
}

export interface EconomicIndicator2026 {
  region: string;
  gdpGrowth: string;
  inflationRate: string;
  benchmarkRate: string;
  majorTheme2026: string;
  primaryExport: string;
}

export interface PersonOf2026 {
  id: string;
  name: string;
  role: string;
  country: string;
  domain: 'Science & AI' | 'Athletics & Sports' | 'World Leadership' | 'Humanitarian' | 'Arts & Culture';
  achievement2026: string;
  whyItMatters: string;
}

// --------------------------------------------------------------------------
// 1. GLOBAL & REGIONAL 2026 NEWS STORIES (WITH FULL 10-POINT SPECIFICATION)
// --------------------------------------------------------------------------
export const WORLD_NEWS_DATABASE: WorldNewsItem[] = [
  {
    id: 'news-2026-01',
    headline: 'COP31 Preparatory Accord Reaches Historic Consensus on Climate Loss and Damage Financing',
    category: 'environment',
    country: 'Switzerland',
    location: 'Geneva / Global',
    dateTime: 'December 2026',
    peopleOrgs: ['UNEP', 'World Bank', 'IPCC delegates', 'Alliance of Small Island States'],
    explanation: 'Over 140 nations ratified an operational framework allocating emergency sovereign loss-and-damage tranches for vulnerable Global South coastal zones and arid regions.',
    whatHappened: 'Delegates concluded final treaty provisions standardizing automated payouts triggered by verified satellite disaster telemetry.',
    whyItHappened: 'Rising global surface temperatures and catastrophic monsoonal extremes across 2025-2026 underscored the urgent shortfall in reactive humanitarian funding.',
    consequences: 'Accelerates capital disbursement within 72 hours of catastrophic flooding or cyclone landfalls, reducing reliance on slow ad-hoc pledges.',
    latestDevelopments: 'First pilot facilities unlocked initial $12 billion capital reserves managed jointly with multilateral regional development banks.',
    sources: [{ name: 'UN Climate Registry', url: 'https://unfccc.int', date: '2026-12' }],
    isBreaking: true
  },
  {
    id: 'news-2026-02',
    headline: 'Pakistan CPEC Phase-II Industrial SEZs Complete Digital Infrastructure and Renewable Grid Tie-Ins',
    category: 'pakistan',
    country: 'Pakistan',
    location: 'Islamabad, Gwadar & Rashakai',
    dateTime: 'December 2026',
    peopleOrgs: ['Board of Investment Pakistan', 'CPEC Secretariat', 'Balochistan Development Authority'],
    explanation: 'The Gwadar Free Zone and Rashakai Special Economic Zone commissioned expanded fiber-optic digital backbone links and hybrid solar-wind power stations.',
    whatHappened: 'High-speed industrial power transmission and bonded customs clearance systems reached full operational uptime across key economic nodes.',
    whyItHappened: 'National economic policy prioritizes export-oriented manufacturing, value-added mineral refining, and trans-Eurasian trade corridors.',
    consequences: 'Drastically lowers operating power costs for regional enterprises and streamlines cargo turnaround times at Gwadar deep-sea port.',
    latestDevelopments: 'Over 45 export-focused joint ventures commenced operations in electronics assembly and clean agri-processing.',
    sources: [{ name: 'CPEC Official Portal', url: 'https://cpec.gov.pk', date: '2026-12' }],
    isBreaking: false
  },
  {
    id: 'news-2026-03',
    headline: 'Balochistan Higher Education and Digital Literacy Drive Connects Khanozai, Pishin and Ziarat Model Labs',
    category: 'regional',
    country: 'Pakistan',
    location: 'Balochistan (Khanozai, Pishin, Quetta, Ziarat)',
    dateTime: 'November 2026',
    peopleOrgs: ['Balochistan Education Department', 'BUITEMS', 'Pakistan Higher Education Commission'],
    explanation: 'An integrated STEM, artificial intelligence, and telemedicine broadband corridor reached completion across rural and northern Balochistan districts.',
    whatHappened: 'Secondary schools and colleges in Khanozai, Pishin, and Ziarat were equipped with high-speed satellite terminals and interactive 3D science labs.',
    whyItHappened: 'To bridge the digital divide in high-altitude educational communities and empower local students for national MDCAT, ECAT, and digital economy careers.',
    consequences: 'Empowered over 35,000 students with direct curriculum access, reducing rural urban educational migration pressures.',
    latestDevelopments: 'Annual provincial science Olympiad announced Khanozai STEM Academy as the recipient of the 2026 Academic Innovation Medal.',
    sources: [{ name: 'Balochistan Education Gazette', url: 'https://balochistan.gov.pk', date: '2026-11' }],
    isBreaking: false
  },
  {
    id: 'news-2026-04',
    headline: 'Formula 1 2026 Regulations Transform Championship with 100% Sustainable Fuel and 50/50 Electric Powertrains',
    category: 'sports',
    country: 'Global / FIA',
    location: 'Paris & Worldwide Circuits',
    dateTime: '2026 Season Overview',
    peopleOrgs: ['FIA', 'Formula 1', 'Audi F1 Team', 'Red Bull Ford Powertrains', 'Ferrari', 'Mercedes-AMG'],
    explanation: 'The 2026 Formula 1 World Championship introduced the most radical technical revolution in decades, mandating 100% drop-in sustainable synthetic fuel and near-equal split between internal combustion and 350kW electrical MGU-K power.',
    whatHappened: 'Ten teams deployed active aerodynamics (X-mode and Z-mode) and streamlined lightweight chassis designs across a 24-race global calendar.',
    whyItHappened: 'To lead motorsport decarbonization while eliminating MGU-H complexity and enticing new original equipment manufacturers like Audi and Ford.',
    consequences: 'Increased overtaking opportunities and drastically reduced carbon footprints without compromising blistering lap speeds.',
    latestDevelopments: 'Engine manufacturers reported over 1,000 horsepower output with zero net fossil carbon emissions during pre-season testing and opening rounds.',
    sources: [{ name: 'FIA Official F1 Regulations', url: 'https://www.fia.com/f1', date: '2026' }],
    isBreaking: false
  },
  {
    id: 'news-2026-05',
    headline: 'ICC Men\'s T20 World Cup 2026 Sets Record Global Broadcast Viewership Across Subcontinent and Global Arenas',
    category: 'sports',
    country: 'India & Sri Lanka',
    location: 'Colombo, Mumbai, Ahmedabad & Global',
    dateTime: 'February – March 2026',
    peopleOrgs: ['International Cricket Council (ICC)', 'PCB', 'BCCI', 'SLC'],
    explanation: 'The 20-team premier T20 tournament set historic digital and terrestrial viewership records across South Asia, North America, and Europe.',
    whatHappened: 'High-octane group fixtures and knockout clashes showcased record-breaking strike rates, mystery spin evolutions, and thrilling last-over finishes.',
    whyItHappened: 'Expanded format inclusion of emerging cricket nations and ultra-low latency interactive streaming platforms.',
    consequences: 'Further accelerated cricket global commercial footprint leading into its 2028 Olympic debut.',
    latestDevelopments: 'ICC ratified equitable revenue distribution models supporting grassroots academy programs in emerging cricket regions.',
    sources: [{ name: 'ICC Cricket Newsroom', url: 'https://www.icc-cricket.com', date: '2026-03' }],
    isBreaking: false
  },
  {
    id: 'news-2026-06',
    headline: 'Artemis Lunar Gateway Assembly Advances with Successful Launch of Power and Propulsion Element',
    category: 'science_tech',
    country: 'United States & Partner Nations',
    location: 'Cape Canaveral / Cislunar Orbit',
    dateTime: 'October 2026',
    peopleOrgs: ['NASA', 'ESA', 'JAXA', 'CSA', 'SpaceX'],
    explanation: 'International space agencies successfully launched and deployed the cornerstone propulsion and habitation modules for humanity first permanent space station orbiting the Moon.',
    whatHappened: 'The Gateway station modules entered high-stability Near-Rectilinear Halo Orbit (NRHO), establishing regular relay communications for crewed lunar south pole missions.',
    whyItHappened: 'To provide sustainable infrastructure for long-duration lunar surface science and prepare deep-space systems for crewed Mars transit.',
    consequences: 'Enables continuous lunar scientific exploration, lunar sample return, and uncrewed rover command relays.',
    latestDevelopments: 'Telemetry verified ion electric propulsion firing smoothly with solar array deployment meeting 100% operational criteria.',
    sources: [{ name: 'NASA Artemis Missions', url: 'https://www.nasa.gov/artemis', date: '2026-10' }],
    isBreaking: false
  },
  {
    id: 'news-2026-07',
    headline: 'Global Artificial Intelligence Safety Consortium Ratifies Automated Medical Diagnostics Standards',
    category: 'science_tech',
    country: 'United Kingdom & International',
    location: 'London & Geneva',
    dateTime: 'August 2026',
    peopleOrgs: ['World Health Organization (WHO)', 'AI Safety Institute', 'International Medical Informatics Association'],
    explanation: 'Multilateral regulatory bodies standardized clinical safety, bias auditing, and physician-in-the-loop validation for clinical generative AI diagnostic tools.',
    whatHappened: 'Published unified certification requirements guaranteeing that multimodal AI diagnostic systems produce verifiable uncertainty intervals and reference medical evidence.',
    whyItHappened: 'Widespread hospital adoption of clinical AI triage necessitated strict international benchmarks to protect patient health outcomes.',
    consequences: 'Allows emergency centers and rural clinics worldwide to deploy certified AI diagnostic assistance with high legal and ethical confidence.',
    latestDevelopments: 'Over 30 national health ministries incorporated the guidelines into statutory medical device licensing protocols.',
    sources: [{ name: 'WHO Digital Health Publications', url: 'https://www.who.int', date: '2026-08' }],
    isBreaking: false
  },
  {
    id: 'news-2026-08',
    headline: 'State Bank of Pakistan (SBP) Expands Raast Instant Cross-Border Remittance Linkages with GCC Corridors',
    category: 'economy',
    country: 'Pakistan & GCC',
    location: 'Karachi, Riyadh & Abu Dhabi',
    dateTime: 'September 2026',
    peopleOrgs: ['State Bank of Pakistan', 'Saudi Central Bank (SAMA)', 'Central Bank of the UAE'],
    explanation: 'The SBP enabled direct, zero-fee, sub-second remittance transfers between Pakistani bank accounts and Gulf financial clearing networks via the Raast instant payment architecture.',
    whatHappened: 'Expatriate Pakistani workers across Saudi Arabia, UAE, and Qatar can now transfer money instantly directly to domestic IBANs at official exchange rates.',
    whyItHappened: 'To incentivize documented banking channels, eliminate predatory hawala intermediaries, and bolster national foreign exchange reserves.',
    consequences: 'Formal inward worker remittances surged by 24% year-over-year, providing crucial macroeconomic stabilization.',
    latestDevelopments: 'Transaction volumes surpassed $2.8 billion in monthly processed flow with 99.98% successful straight-through processing rates.',
    sources: [{ name: 'State Bank of Pakistan Releases', url: 'https://www.sbp.org.pk', date: '2026-09' }],
    isBreaking: false
  }
];

// --------------------------------------------------------------------------
// 2. CHRONOLOGICAL 2026 YEARLY EVENTS DATABASE (JANUARY TO DECEMBER 2026)
// --------------------------------------------------------------------------
export const YEAR_2026_EVENTS: YearEvent2026[] = [
  {
    id: 'ev-2026-01',
    title: 'World Economic Forum Annual Meeting 2026',
    month: 1,
    dateRange: 'January 19 – 23, 2026',
    location: 'Davos-Klosters, Switzerland',
    category: 'summit',
    status: 'completed',
    participants: ['Heads of State', 'Multilateral Bank Executives', 'AI Pioneers', 'Finance Ministers'],
    purpose: 'Deliberate global macroeconomic resilience, sovereign debt restructuring, and responsible frontier AI deployment.',
    outcomes: 'Framework commitments on inclusive digital public infrastructure and green supply chain standards.',
    sources: ['WEF Annual Report 2026']
  },
  {
    id: 'ev-2026-02',
    title: 'Australian Open 2026 Grand Slam Tennis Championship',
    month: 1,
    dateRange: 'January 18 – February 1, 2026',
    location: 'Melbourne Park, Australia',
    category: 'sports',
    status: 'completed',
    participants: ['Top 128 ATP Players', 'Top 128 WTA Players', 'Global Tennis Fans'],
    purpose: 'First tennis Major tournament of the 2026 calendar year.',
    outcomes: 'High-intensity baseline matches and crowning of 2026 singles champions.',
    sources: ['Tennis Australia Official Bulletin']
  },
  {
    id: 'ev-2026-03',
    title: 'ICC Men\'s T20 World Cup 2026',
    month: 2,
    dateRange: 'February 7 – March 8, 2026',
    location: 'India & Sri Lanka',
    category: 'sports',
    status: 'completed',
    participants: ['20 National Cricket Teams including Pakistan, India, Australia, England, South Africa'],
    purpose: 'Global Twenty20 championship hosted across modern subcontinent stadia.',
    outcomes: 'Spectacular tournament showcasing peak athletic fielding and spin bowling masterclasses.',
    sources: ['ICC International Cricket Council']
  },
  {
    id: 'ev-2026-04',
    title: 'Holy Month of Ramadan 2026 (1447 Hijri)',
    month: 2,
    dateRange: 'Mid-February – Mid-March 2026',
    location: 'Worldwide Muslim Ummah',
    category: 'cultural_religious',
    status: 'completed',
    participants: ['Global Muslim Population across 150+ Countries'],
    purpose: 'Sacred month of fasting, prayer, Quranic reflection, charity, and community brotherhood.',
    outcomes: 'Unprecedented charitable drives and unified cultural commemorations worldwide.',
    sources: ['Islamic Crescent Sighting Assemblies']
  },
  {
    id: 'ev-2026-05',
    title: 'Formula 1 2026 Season Opener & Technical Era Debut',
    month: 3,
    dateRange: 'March 13 – 15, 2026',
    location: 'Melbourne / Sakhir Circuit',
    category: 'sports',
    status: 'completed',
    participants: ['10 Formula 1 Teams', 'Audi, Ford Red Bull, Ferrari, McLaren, Mercedes'],
    purpose: 'Inaugural race of the 100% sustainable fuel and active aerodynamics regulatory era.',
    outcomes: 'Demonstrated exceptional racing parity with near-instantaneous battery energy deployment.',
    sources: ['FIA Formula One World Championship']
  },
  {
    id: 'ev-2026-06',
    title: 'Pakistan Day Grand Military & Cultural Parade 2026',
    month: 3,
    dateRange: 'March 23, 2026',
    location: 'Shakarparian Parade Ground, Islamabad, Pakistan',
    category: 'cultural_religious',
    status: 'completed',
    participants: ['Armed Forces of Pakistan', 'Provincial Cultural Floats', 'Foreign Dignitaries'],
    purpose: 'Commemorate the historic 1940 Lahore Resolution founding modern Pakistan.',
    outcomes: 'National unity celebrations with vibrant cultural displays representing Balochistan, Punjab, Sindh, KP, GB, and AJK.',
    sources: ['Government of Pakistan Official Portal']
  },
  {
    id: 'ev-2026-07',
    title: 'Eid-ul-Fitr Celebrations 2026',
    month: 3,
    dateRange: 'Late March 2026',
    location: 'Worldwide',
    category: 'cultural_religious',
    status: 'completed',
    participants: ['Muslim Communities Globally'],
    purpose: 'Joyful celebration marking the conclusion of Ramadan fasting.',
    outcomes: 'Family reunions, communal prayers, and philanthropic Zakat-al-Fitr donations.',
    sources: ['National Religious Ministries']
  },
  {
    id: 'ev-2026-08',
    title: 'Spring Meetings of the IMF and World Bank Group 2026',
    month: 4,
    dateRange: 'April 13 – 19, 2026',
    location: 'Washington D.C., USA',
    category: 'summit',
    status: 'completed',
    participants: ['Central Bank Governors', 'Finance Ministers', 'Private Sector Leaders'],
    purpose: 'Examine inflation trajectories, emerging market liquidity, and trade supply-chain corridors.',
    outcomes: 'Multilateral support facilities approved for climate resilience and digital trade.',
    sources: ['International Monetary Fund Newsroom']
  },
  {
    id: 'ev-2026-09',
    title: 'Hajj Pilgrimage & Eid-ul-Adha 2026 (1447 AH)',
    month: 5,
    dateRange: 'Late May – Early June 2026',
    location: 'Makkah, Mina, Arafat, Muzdalifah (Saudi Arabia)',
    category: 'cultural_religious',
    status: 'completed',
    participants: ['Over 2.2 Million Pilgrims from 160+ Nations'],
    purpose: 'Fifth pillar of Islam; annual pilgrimage to the Kaaba and remembrance of Prophet Ibrahim (AS).',
    outcomes: 'Seamless execution supported by smart crowd management and green cooling corridors.',
    sources: ['Saudi Ministry of Hajj and Umrah']
  },
  {
    id: 'ev-2026-10',
    title: 'FIFA World Cup 2026 Opening Ceremonies & Group Stage Launch',
    month: 6,
    dateRange: 'June 11 – July 19, 2026',
    location: 'United States, Canada, and Mexico (16 Host Cities)',
    category: 'sports',
    status: 'completed',
    participants: ['48 National Soccer Teams', 'Millions of Global Spectators'],
    purpose: 'First expanded 48-nation FIFA Men\'s World Cup in history across three North American hosts.',
    outcomes: 'Unprecedented international festival celebrating sport, cultural diplomacy, and global football artistry.',
    sources: ['FIFA World Cup Official Hub']
  },
  {
    id: 'ev-2026-11',
    title: 'The Championships, Wimbledon 2026',
    month: 7,
    dateRange: 'June 29 – July 12, 2026',
    location: 'All England Lawn Tennis Club, London, UK',
    category: 'sports',
    status: 'completed',
    participants: ['World Top Grass Court Tennis Players'],
    purpose: 'Oldest and most prestigious tennis Grand Slam tournament.',
    outcomes: 'Historic finals on Centre Court watched by hundreds of millions globally.',
    sources: ['Wimbledon AELTC']
  },
  {
    id: 'ev-2026-12',
    title: 'Pakistan 79th Independence Day Celebrations',
    month: 8,
    dateRange: 'August 14, 2026',
    location: 'Across Pakistan & Global Diaspora',
    category: 'cultural_religious',
    status: 'completed',
    participants: ['240+ Million Citizens in Pakistan and Overseas Communities'],
    purpose: 'Celebrate sovereignty, democratic constitutional ideals, and cultural heritage.',
    outcomes: 'Nationwide flag hoisting, academic awards, tree-planting drives, and patriotic illuminations.',
    sources: ['National Heritage and Culture Division']
  },
  {
    id: 'ev-2026-13',
    title: '81st Session of the United Nations General Assembly (UNGA 81)',
    month: 9,
    dateRange: 'September 15 – 28, 2026',
    location: 'UN Headquarters, New York City, USA',
    category: 'summit',
    status: 'completed',
    participants: ['193 Member States', 'Secretary-General', 'Global Observers'],
    purpose: 'General debate addressing peace, geopolitical stability, AI governance, and Sustainable Development Goals.',
    outcomes: 'Adopted landmark resolutions on ethical autonomous systems and ocean treaty enforcement.',
    sources: ['United Nations News Centre']
  },
  {
    id: 'ev-2026-14',
    title: 'Nobel Prize Announcements 2026',
    month: 10,
    dateRange: 'October 5 – 12, 2026',
    location: 'Stockholm, Sweden & Oslo, Norway',
    category: 'space_science',
    status: 'completed',
    participants: ['Royal Swedish Academy of Sciences', 'Nobel Committee'],
    purpose: 'Honor world-altering contributions in Physiology/Medicine, Physics, Chemistry, Literature, Peace, and Economics.',
    outcomes: 'Recognized breakthrough advances in biological quantum sensors and targeted molecular genetic therapy.',
    sources: ['The Nobel Foundation']
  },
  {
    id: 'ev-2026-15',
    title: 'G20 Leaders Summit 2026',
    month: 11,
    dateRange: 'November 21 – 22, 2026',
    location: 'Host Nation Summit City',
    category: 'summit',
    status: 'completed',
    participants: ['Leaders of the 19 Major Economies plus African Union and European Union'],
    purpose: 'Coordinate international macroeconomic stability, clean energy transition capital, and supply-chain resilience.',
    outcomes: 'Consensus communique advancing digital commerce taxation and sovereign debt relief packages.',
    sources: ['G20 Secretariat']
  },
  {
    id: 'ev-2026-16',
    title: 'Global Year-End Retrospective & 2026 World Intelligence Synthesis',
    month: 12,
    dateRange: 'December 20 – 31, 2026',
    location: 'Worldwide / PANEZAI AI Intelligence Platform',
    category: 'tech_expo',
    status: 'completed',
    participants: ['Global Think Tanks, Universities, and Academic Centers'],
    purpose: 'Comprehensive synthesis of human discoveries, athletic feats, economic trajectories, and scientific breakthroughs of 2026.',
    outcomes: 'Archived into PANEZAI AI real-time global knowledge base for universal student and researcher access.',
    sources: ['PANEZAI AI Global Intelligence Repository']
  }
];

// --------------------------------------------------------------------------
// 3. EVERY COUNTRY ON EARTH DATABASE (SAMPLE OF MAJOR & COMPREHENSIVE DIVERSITY)
// --------------------------------------------------------------------------
export const COUNTRIES_DATABASE: CountryProfile[] = [
  {
    id: 'pakistan',
    name: 'Pakistan',
    officialName: 'Islamic Republic of Pakistan',
    continent: 'Asia',
    flagEmoji: '🇵🇰',
    capital: 'Islamabad',
    population: '241.5 Million (2026 Est.)',
    currency: 'Pakistani Rupee (PKR)',
    officialLanguages: ['Urdu', 'English', 'Punjabi', 'Pashto', 'Sindhi', 'Balochi', 'Saraiki'],
    governmentStructure: 'Federal Parliamentary Democratic Republic',
    headOfState: 'President of Pakistan',
    headOfGovernment: 'Prime Minister of Pakistan',
    nationalInstitutions: ['National Assembly', 'Senate of Pakistan', 'Supreme Court of Pakistan', 'State Bank of Pakistan'],
    majorSubdivisions: ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad Capital Territory', 'Gilgit-Baltistan', 'Azad Jammu and Kashmir'],
    geographyClimate: 'Diverse geography ranging from Arabian Sea coastline to Karakoram and Himalayan peaks (K2 at 8,611m); arid south, fertile Indus plains, alpine north.',
    economyIndustries: 'Textiles, agriculture (cotton, wheat, rice), IT and software export services, pharmaceuticals, sports equipment manufacturing, mining (Reko Diq, Thar).',
    educationHealth: 'Federal FBISE, provincial boards (BISE Lahore, Quetta, Karachi, Peshawar), premier universities (NUST, QAU, LUMS, AKU, BUITEMS, UET), Sehat Sahulat network.',
    key2026Developments: 'CPEC Phase-II industrial digital integration, Raast GCC remittance linkages, national AI research initiative, expansion of high-tech agricultural clusters.',
    nationalSports: ['Field Hockey', 'Cricket', 'Polo', 'Squash', 'Volleyball'],
    majorCities: ['Karachi', 'Lahore', 'Faisalabad', 'Rawalpindi', 'Islamabad', 'Quetta', 'Peshawar', 'Multan', 'Gwadar', 'Khanozai', 'Pishin']
  },
  {
    id: 'saudi_arabia',
    name: 'Saudi Arabia',
    officialName: 'Kingdom of Saudi Arabia',
    continent: 'Asia',
    flagEmoji: '🇸🇦',
    capital: 'Riyadh',
    population: '36.8 Million (2026 Est.)',
    currency: 'Saudi Riyal (SAR)',
    officialLanguages: ['Arabic'],
    governmentStructure: 'Islamic Absolute Monarchy',
    headOfState: 'King of Saudi Arabia',
    headOfGovernment: 'Prime Minister of Saudi Arabia (Crown Prince)',
    nationalInstitutions: ['Council of Ministers', 'Shura Council', 'Saudi Central Bank (SAMA)', 'Public Investment Fund (PIF)'],
    majorSubdivisions: ['Riyadh', 'Makkah', 'Madinah', 'Eastern Province', 'Asir', 'Tabuk', 'Najran'],
    geographyClimate: 'Dominantly desert climate with the Arabian Desert and Rub al-Khali; mountainous southwest in Asir; extensive Red Sea and Arabian Gulf coastlines.',
    economyIndustries: 'Petroleum and petrochemicals, Vision 2030 non-oil industrial diversification, sovereign wealth tech investments, renewable solar, tourism & pilgrimage.',
    educationHealth: 'King Saud University, KAUST, King Fahd University of Petroleum & Minerals, world-class healthcare centers in Riyadh and Jeddah.',
    key2026Developments: 'Milestone completions in NEOM, Red Sea Project luxury eco-resorts, Riyadh Metro full network maturity, major international sports hosting.',
    nationalSports: ['Football (Soccer)', 'Equestrian / Camel Racing', 'Motorsport', 'Basketball'],
    majorCities: ['Riyadh', 'Jeddah', 'Makkah', 'Madinah', 'Dammam', 'Al Khobar', 'Tabuk']
  },
  {
    id: 'united_states',
    name: 'United States',
    officialName: 'United States of America',
    continent: 'Americas',
    flagEmoji: '🇺🇸',
    capital: 'Washington, D.C.',
    population: '339 Million (2026 Est.)',
    currency: 'US Dollar (USD)',
    officialLanguages: ['English (De facto)'],
    governmentStructure: 'Federal Constitutional Republic',
    headOfState: 'President of the United States',
    headOfGovernment: 'President of the United States',
    nationalInstitutions: ['US Congress (Senate & House)', 'Supreme Court', 'Federal Reserve System'],
    majorSubdivisions: ['50 States', '1 Federal District (D.C.)', '5 Major Territories (Puerto Rico, Guam, USVI, etc.)'],
    geographyClimate: 'Spans continental North America from Atlantic to Pacific, subarctic Alaska to tropical Hawaii; Great Plains, Rocky Mountains, coastal ranges.',
    economyIndustries: 'Technology & software, financial services, aerospace & defense, medical equipment, agriculture, energy production, media & entertainment.',
    educationHealth: 'Ivy League institutions, state university systems, world-leading research hubs, advanced biomedical clinical networks.',
    key2026Developments: 'Co-hosting FIFA World Cup 2026, 250th anniversary of the Declaration of Independence (Semiquincentennial), Artemis lunar missions.',
    nationalSports: ['Baseball', 'American Football', 'Basketball', 'Ice Hockey', 'Soccer'],
    majorCities: ['New York City', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'San Francisco', 'Miami', 'Seattle']
  },
  {
    id: 'china',
    name: 'China',
    officialName: 'People\'s Republic of China',
    continent: 'Asia',
    flagEmoji: '🇨🇳',
    capital: 'Beijing',
    population: '1.408 Billion (2026 Est.)',
    currency: 'Chinese Yuan / Renminbi (CNY)',
    officialLanguages: ['Standard Chinese (Mandarin)'],
    governmentStructure: 'Unitary One-Party Socialist Republic',
    headOfState: 'President of China',
    headOfGovernment: 'Premier of the State Council',
    nationalInstitutions: ['National People\'s Congress', 'State Council', 'People\'s Bank of China'],
    majorSubdivisions: ['23 Provinces', '5 Autonomous Regions (Xinjiang, Tibet, etc.)', '4 Direct Municipalities', '2 SARs (Hong Kong, Macau)'],
    geographyClimate: 'Enormous landmass from Gobi Desert to Yangtze delta, Himalayan plateau in southwest; monsoon rains in southeast.',
    economyIndustries: 'Advanced manufacturing, electric vehicles, battery technology, high-speed rail, telecommunications, solar & wind energy equipment, artificial intelligence.',
    educationHealth: 'Tsinghua University, Peking University, Chinese Academy of Sciences, universal national health insurance coverage.',
    key2026Developments: 'Tiangong space station international research module integrations, expansion of Belt and Road logistics hubs, domestic silicon fabrication advances.',
    nationalSports: ['Table Tennis', 'Badminton', 'Basketball', 'Gymnastics', 'Wushu'],
    majorCities: ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen', 'Chengdu', 'Wuhan', 'Hangzhou']
  },
  {
    id: 'united_kingdom',
    name: 'United Kingdom',
    officialName: 'United Kingdom of Great Britain and Northern Ireland',
    continent: 'Europe',
    flagEmoji: '🇬🇧',
    capital: 'London',
    population: '68.2 Million (2026 Est.)',
    currency: 'Pound Sterling (GBP)',
    officialLanguages: ['English', 'Welsh', 'Scottish Gaelic'],
    governmentStructure: 'Constitutional Monarchy with Parliamentary Democracy',
    headOfState: 'King Charles III',
    headOfGovernment: 'Prime Minister of the United Kingdom',
    nationalInstitutions: ['Parliament (House of Commons & Lords)', 'Bank of England', 'Supreme Court'],
    majorSubdivisions: ['England', 'Scotland', 'Wales', 'Northern Ireland'],
    geographyClimate: 'Temperate maritime island climate; rolling hills, Scottish Highlands, extensive coastline.',
    economyIndustries: 'Financial & legal services, creative industries, pharmaceuticals, aerospace, fintech, higher education research.',
    educationHealth: 'University of Oxford, University of Cambridge, Imperial College London, National Health Service (NHS).',
    key2026Developments: 'Expansion of offshore wind transmission infrastructure, green tech industrial clusters in northern England, bilateral trade agreements.',
    nationalSports: ['Football (Soccer)', 'Cricket', 'Rugby', 'Tennis', 'Golf', 'Motorsport'],
    majorCities: ['London', 'Birmingham', 'Manchester', 'Edinburgh', 'Glasgow', 'Belfast', 'Cardiff']
  },
  {
    id: 'germany',
    name: 'Germany',
    officialName: 'Federal Republic of Germany',
    continent: 'Europe',
    flagEmoji: '🇩🇪',
    capital: 'Berlin',
    population: '84.4 Million (2026 Est.)',
    currency: 'Euro (EUR)',
    officialLanguages: ['German'],
    governmentStructure: 'Federal Parliamentary Republic',
    headOfState: 'Federal President',
    headOfGovernment: 'Federal Chancellor',
    nationalInstitutions: ['Bundestag', 'Bundesrat', 'Federal Constitutional Court', 'Deutsche Bundesbank'],
    majorSubdivisions: ['16 Federal States (Bavaria, North Rhine-Westphalia, Baden-Württemberg, etc.)'],
    geographyClimate: 'Central Europe; North Sea and Baltic coasts to the Bavarian Alps in the south; Rhine and Danube rivers.',
    economyIndustries: 'Automotive engineering, machinery & automation, chemical manufacturing, renewable energy systems, precision electronics.',
    educationHealth: 'TU Munich, Heidelberg University, Humboldt University, universal statutory health insurance (GKV).',
    key2026Developments: 'Clean industrial hydrogen pipeline construction across the Ruhr valley, solid-state battery manufacturing facilities.',
    nationalSports: ['Football (Soccer)', 'Motorsport', 'Handball', 'Skiing', 'Athletics'],
    majorCities: ['Berlin', 'Munich', 'Frankfurt', 'Hamburg', 'Cologne', 'Stuttgart', 'Düsseldorf']
  },
  {
    id: 'japan',
    name: 'Japan',
    officialName: 'Japan',
    continent: 'Asia',
    flagEmoji: '🇯🇵',
    capital: 'Tokyo',
    population: '123.5 Million (2026 Est.)',
    currency: 'Japanese Yen (JPY)',
    officialLanguages: ['Japanese'],
    governmentStructure: 'Unitary Parliamentary Constitutional Monarchy',
    headOfState: 'Emperor of Japan',
    headOfGovernment: 'Prime Minister of Japan',
    nationalInstitutions: ['National Diet', 'Cabinet Office', 'Bank of Japan', 'Supreme Court of Japan'],
    majorSubdivisions: ['47 Prefectures across 4 main islands (Honshu, Hokkaido, Kyushu, Shikoku)'],
    geographyClimate: 'Volcanic island archipelago; Pacific Ring of Fire; Mount Fuji (3,776m); varied climate from snowy Hokkaido to subtropical Okinawa.',
    economyIndustries: 'Automotive manufacturing, advanced robotics, precision optical instruments, semiconductors, anime & gaming, high-speed rail.',
    educationHealth: 'University of Tokyo, Kyoto University, universal national health insurance system with the highest life expectancies.',
    key2026Developments: 'Next-generation humanoid robotics deployments in elderly care, Maglev Shinkansen construction milestones, lunar rover robotics missions.',
    nationalSports: ['Baseball', 'Sumo Wrestling', 'Judo', 'Football (Soccer)', 'Karate'],
    majorCities: ['Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Sapporo', 'Fukuoka', 'Kyoto']
  },
  {
    id: 'turkey',
    name: 'Türkiye',
    officialName: 'Republic of Türkiye',
    continent: 'Asia', // Transcontinental
    flagEmoji: '🇹🇷',
    capital: 'Ankara',
    population: '86.1 Million (2026 Est.)',
    currency: 'Turkish Lira (TRY)',
    officialLanguages: ['Turkish'],
    governmentStructure: 'Unitary Presidential Republic',
    headOfState: 'President of Türkiye',
    headOfGovernment: 'President of Türkiye',
    nationalInstitutions: ['Grand National Assembly of Türkiye', 'Constitutional Court', 'Central Bank of the Republic of Türkiye'],
    majorSubdivisions: ['81 Provinces across 7 Geographical Regions'],
    geographyClimate: 'Transcontinental nation bridging Southeastern Europe (Thrace) and Western Asia (Anatolia); Mediterranean, Black Sea, and Aegean coastlines.',
    economyIndustries: 'Defense electronics (drones & avionics), automotive assembly, textiles, construction, steel, agriculture, maritime logistics, tourism.',
    educationHealth: 'Middle East Technical University (METU), Boğaziçi University, Istanbul University, modern City Hospital campuses.',
    key2026Developments: 'KAAN national combat aircraft flight testing, Akkuyu nuclear power plant operations, expansion of regional transit corridors.',
    nationalSports: ['Football (Soccer)', 'Oil Wrestling (Yağlı Güreş)', 'Basketball', 'Volleyball'],
    majorCities: ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Trabzon']
  },
  {
    id: 'uae',
    name: 'United Arab Emirates',
    officialName: 'United Arab Emirates',
    continent: 'Asia',
    flagEmoji: '🇦🇪',
    capital: 'Abu Dhabi',
    population: '10.2 Million (2026 Est.)',
    currency: 'UAE Dirham (AED)',
    officialLanguages: ['Arabic', 'English'],
    governmentStructure: 'Federal Elective Constitutional Monarchy',
    headOfState: 'President of the UAE (Ruler of Abu Dhabi)',
    headOfGovernment: 'Prime Minister (Ruler of Dubai)',
    nationalInstitutions: ['Federal Supreme Council', 'Federal National Council', 'Central Bank of the UAE'],
    majorSubdivisions: ['7 Emirates: Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al-Quwain, Ras Al Khaimah, Fujairah'],
    geographyClimate: 'Arid desert terrain with Persian Gulf coastline, Hajar Mountains in eastern region; hyper-modern urban skylines.',
    economyIndustries: 'Aviation & logistics, financial fintech, AI and technology research, real estate, tourism, renewable solar and clean nuclear (Barakah).',
    educationHealth: 'UAE University, Khalifa University, NYU Abu Dhabi, Cleveland Clinic Abu Dhabi.',
    key2026Developments: 'Global leader in AI infrastructure deployment, autonomous taxi fleets in Dubai, expansion of Etihad Rail freight and passenger service.',
    nationalSports: ['Football', 'Camel Racing', 'Falconry', 'Cricket', 'Motorsport (F1 Yas Marina)'],
    majorCities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Ajman', 'Ras Al Khaimah']
  },
  {
    id: 'egypt',
    name: 'Egypt',
    officialName: 'Arab Republic of Egypt',
    continent: 'Africa',
    flagEmoji: '🇪🇬',
    capital: 'Cairo',
    population: '114 Million (2026 Est.)',
    currency: 'Egyptian Pound (EGP)',
    officialLanguages: ['Arabic'],
    governmentStructure: 'Unitary Semi-Presidential Republic',
    headOfState: 'President of Egypt',
    headOfGovernment: 'Prime Minister of Egypt',
    nationalInstitutions: ['House of Representatives', 'Senate', 'Supreme Constitutional Court', 'Central Bank of Egypt'],
    majorSubdivisions: ['27 Governorates (Cairo, Giza, Alexandria, Luxor, Aswan, Port Said, Suez, etc.)'],
    geographyClimate: 'Nile River valley and delta oasis surrounded by Sahara and Eastern deserts; Mediterranean and Red Sea access; Suez Canal corridor.',
    economyIndustries: 'Suez Canal transit revenues, tourism & heritage, natural gas exports, textiles, construction & infrastructure megaprojects.',
    educationHealth: 'Cairo University, Al-Azhar University, American University in Cairo, Ain Shams University.',
    key2026Developments: 'Full government operations in New Administrative Capital, Grand Egyptian Museum international visitor records, green hydrogen projects in Suez zone.',
    nationalSports: ['Football (Soccer)', 'Squash', 'Handball', 'Basketball'],
    majorCities: ['Cairo', 'Alexandria', 'Giza', 'Sharm El Sheikh', 'Luxor', 'Aswan', 'Port Said', 'Suez']
  },
  {
    id: 'nigeria',
    name: 'Nigeria',
    officialName: 'Federal Republic of Nigeria',
    continent: 'Africa',
    flagEmoji: '🇳🇬',
    capital: 'Abuja',
    population: '228 Million (2026 Est.)',
    currency: 'Nigerian Naira (NGN)',
    officialLanguages: ['English', 'Hausa', 'Yoruba', 'Igbo'],
    governmentStructure: 'Federal Presidential Republic',
    headOfState: 'President of Nigeria',
    headOfGovernment: 'President of Nigeria',
    nationalInstitutions: ['National Assembly (Senate & House)', 'Supreme Court', 'Central Bank of Nigeria (CBN)'],
    majorSubdivisions: ['36 States and 1 Federal Capital Territory (Abuja)'],
    geographyClimate: 'Gulf of Guinea coastline, tropical rainforests in south, savanna and Sahel grasslands in north; Niger and Benue rivers.',
    economyIndustries: 'Petroleum & gas refining (Dangote Refinery), fintech startups (Lagos tech hub), Nollywood creative cinema, agriculture (cassava, cocoa).',
    educationHealth: 'University of Ibadan, University of Lagos, Ahmadu Bello University, expanding digital telemedicine platforms.',
    key2026Developments: 'Domestic petroleum self-sufficiency with Dangote refinery full output, high-speed regional rail line expansion, sovereign wealth digital infrastructure fund.',
    nationalSports: ['Football (Soccer)', 'Athletics / Sprinting', 'Basketball', 'Boxing'],
    majorCities: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Benin City', 'Kaduna']
  },
  {
    id: 'south_africa',
    name: 'South Africa',
    officialName: 'Republic of South Africa',
    continent: 'Africa',
    flagEmoji: '🇿🇦',
    capital: 'Pretoria (Executive), Cape Town (Legislative), Bloemfontein (Judicial)',
    population: '62.5 Million (2026 Est.)',
    currency: 'South African Rand (ZAR)',
    officialLanguages: ['Zulu', 'Xhosa', 'Afrikaans', 'English', 'Sepedi', 'Setswana', 'Sesotho', 'Xitsonga', 'siSwati', 'Tshivenda', 'Ndebele'],
    governmentStructure: 'Unitary Parliamentary Republic with an Executive President',
    headOfState: 'President of South Africa',
    headOfGovernment: 'President of South Africa',
    nationalInstitutions: ['Parliament', 'Constitutional Court', 'South African Reserve Bank (SARB)'],
    majorSubdivisions: ['9 Provinces (Gauteng, Western Cape, KwaZulu-Natal, Eastern Cape, Free State, Limpopo, Mpumalanga, North West, Northern Cape)'],
    geographyClimate: 'Table Mountain, coastal plains, Drakensberg escarpment, semi-arid Karoo; Atlantic and Indian Ocean convergence.',
    economyIndustries: 'Mining (platinum, gold, chromium, manganese), financial services (JSE), automotive assembly, agriculture (wine, citrus), eco-tourism.',
    educationHealth: 'University of Cape Town (UCT), University of the Witwatersrand, Stellenbosch University.',
    key2026Developments: 'Major private renewable energy grid integration easing power stability, Square Kilometre Array (SKA) radio telescope milestones.',
    nationalSports: ['Rugby Union (Springboks)', 'Cricket (Proteas)', 'Football (Bafana Bafana)', 'Athletics'],
    majorCities: ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria', 'Gqeberha (Port Elizabeth)', 'Bloemfontein']
  },
  {
    id: 'canada',
    name: 'Canada',
    officialName: 'Canada',
    continent: 'Americas',
    flagEmoji: '🇨🇦',
    capital: 'Ottawa',
    population: '41.2 Million (2026 Est.)',
    currency: 'Canadian Dollar (CAD)',
    officialLanguages: ['English', 'French'],
    governmentStructure: 'Federal Parliamentary Constitutional Monarchy',
    headOfState: 'King Charles III (represented by Governor General)',
    headOfGovernment: 'Prime Minister of Canada',
    nationalInstitutions: ['Parliament of Canada', 'Supreme Court of Canada', 'Bank of Canada'],
    majorSubdivisions: ['10 Provinces (Ontario, Quebec, BC, Alberta, etc.) and 3 Territories (Yukon, NWT, Nunavut)'],
    geographyClimate: 'Second largest country by total area; Arctic tundra, Rocky Mountains, boreal forest, Great Lakes.',
    economyIndustries: 'Natural resources (oil sands, timber, minerals), clean hydro electricity, advanced AI research (Montreal & Toronto), automotive, aerospace.',
    educationHealth: 'University of Toronto, McGill University, UBC, universal single-payer medicare health system.',
    key2026Developments: 'Co-hosting FIFA World Cup 2026 matches in Toronto and Vancouver, critical mineral supply chain investments for battery manufacturing.',
    nationalSports: ['Ice Hockey', 'Lacrosse', 'Basketball', 'Curling', 'Soccer'],
    majorCities: ['Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton', 'Ottawa', 'Quebec City', 'Winnipeg']
  },
  {
    id: 'brazil',
    name: 'Brazil',
    officialName: 'Federative Republic of Brazil',
    continent: 'Americas',
    flagEmoji: '🇧🇷',
    capital: 'Brasília',
    population: '217 Million (2026 Est.)',
    currency: 'Brazilian Real (BRL)',
    officialLanguages: ['Portuguese'],
    governmentStructure: 'Federal Presidential Republic',
    headOfState: 'President of Brazil',
    headOfGovernment: 'President of Brazil',
    nationalInstitutions: ['National Congress', 'Supreme Federal Court', 'Central Bank of Brazil'],
    majorSubdivisions: ['26 States and 1 Federal District (Brasília)'],
    geographyClimate: 'Amazon rainforest basin, Cerrado savanna, Atlantic forest, Pantanal wetlands; tropical and subtropical.',
    economyIndustries: 'Agriculture (soybeans, coffee, beef, sugar), aerospace (Embraer), offshore pre-salt oil, mining (iron ore/Vale), fintech (Pix instant payments).',
    educationHealth: 'University of São Paulo (USP), UNICAMP, Federal University of Rio de Janeiro, SUS public health system.',
    key2026Developments: 'Implementation of Amazon zero-deforestation bioeconomy initiatives, national digital currency (Drex) rollout, green re-industrialization.',
    nationalSports: ['Football (Soccer - Seleção)', 'Brazilian Jiu-Jitsu', 'Volleyball', 'Motorsport', 'Surfing'],
    majorCities: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza', 'Belo Horizonte', 'Manaus', 'Curitiba']
  },
  {
    id: 'france',
    name: 'France',
    officialName: 'French Republic',
    continent: 'Europe',
    flagEmoji: '🇫🇷',
    capital: 'Paris',
    population: '68.5 Million (2026 Est.)',
    currency: 'Euro (EUR)',
    officialLanguages: ['French'],
    governmentStructure: 'Unitary Semi-Presidential Republic',
    headOfState: 'President of the French Republic',
    headOfGovernment: 'Prime Minister of France',
    nationalInstitutions: ['Parliament (National Assembly & Senate)', 'Constitutional Council', 'Bank of France'],
    majorSubdivisions: ['18 Administrative Regions (13 Metropolitan, 5 Overseas Regions) and 101 Departments'],
    geographyClimate: 'Diverse European landscapes: Atlantic coast, Mediterranean Côte d\'Azur, Alps (Mont Blanc 4,807m), Pyrenees, fertile river basins.',
    economyIndustries: 'Aerospace (Airbus), luxury goods (LVMH, Hermès), nuclear energy (70% clean domestic power), pharmaceuticals, agriculture & wine, high-speed TGV rail.',
    educationHealth: 'Sorbonne University, École Polytechnique, PSL University, universal public health security coverage.',
    key2026Developments: 'New-generation EPR2 nuclear reactor construction programs, sovereign European AI foundation model cluster deployment in Paris.',
    nationalSports: ['Football (Soccer)', 'Rugby Union', 'Cycling (Tour de France)', 'Tennis (Roland-Garros)', 'Judo'],
    majorCities: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Bordeaux', 'Lille']
  },
  {
    id: 'australia',
    name: 'Australia',
    officialName: 'Commonwealth of Australia',
    continent: 'Oceania',
    flagEmoji: '🇦🇺',
    capital: 'Canberra',
    population: '27.4 Million (2026 Est.)',
    currency: 'Australian Dollar (AUD)',
    officialLanguages: ['English'],
    governmentStructure: 'Federal Parliamentary Constitutional Monarchy',
    headOfState: 'King Charles III (represented by Governor-General)',
    headOfGovernment: 'Prime Minister of Australia',
    nationalInstitutions: ['Parliament of Australia', 'High Court of Australia', 'Reserve Bank of Australia (RBA)'],
    majorSubdivisions: ['6 States (NSW, Victoria, Queensland, WA, SA, Tasmania) and 2 Territories (ACT, NT)'],
    geographyClimate: 'Great Barrier Reef, Outback interior, Snowy Mountains, Great Dividing Range; arid red center, temperate south and east coasts.',
    economyIndustries: 'Mining (iron ore, lithium, bauxite, gold), clean energy transition minerals, agriculture (beef, wheat, wine), higher education exports, financial services.',
    educationHealth: 'Australian National University (ANU), University of Melbourne, University of Sydney, Medicare public health system.',
    key2026Developments: 'Critical battery minerals processing plants in Western Australia, renewable hydrogen export hub infrastructure, Preparations for 2032 Brisbane Olympic infrastructure.',
    nationalSports: ['Cricket', 'Australian Rules Football (AFL)', 'Rugby League', 'Swimming', 'Tennis (Australian Open)'],
    majorCities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Gold Coast', 'Canberra', 'Hobart']
  },
  {
    id: 'south_korea',
    name: 'South Korea',
    officialName: 'Republic of Korea',
    continent: 'Asia',
    flagEmoji: '🇰🇷',
    capital: 'Seoul',
    population: '51.3 Million (2026 Est.)',
    currency: 'South Korean Won (KRW)',
    officialLanguages: ['Korean'],
    governmentStructure: 'Unitary Presidential Republic',
    headOfState: 'President of the Republic of Korea',
    headOfGovernment: 'Prime Minister of South Korea',
    nationalInstitutions: ['National Assembly', 'Constitutional Court', 'Bank of Korea'],
    majorSubdivisions: ['1 Special City (Seoul), 6 Metropolitan Cities, 8 Provinces, 1 Special Self-Governing Province (Jeju)'],
    geographyClimate: 'Southern half of the Korean Peninsula; mountainous topography, Yellow Sea to west, East Sea (Sea of Japan) to east; four distinct seasons.',
    economyIndustries: 'Semiconductors (Samsung, SK Hynix), automotive (Hyundai/Kia), electric vehicle batteries, shipbuilding, consumer electronics, K-culture entertainment.',
    educationHealth: 'Seoul National University, KAIST, POSTECH, National Health Insurance (NHI) universal coverage.',
    key2026Developments: '2nm semiconductor fabrication commercialization, next-generation solid-state battery pilot facilities, expansion of clean nuclear power exports.',
    nationalSports: ['Football (Soccer)', 'Baseball', 'Taekwondo', 'Archery', 'Esports (League of Legends)'],
    majorCities: ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon', 'Gwangju', 'Ulsan', 'Suwon']
  }
];

// --------------------------------------------------------------------------
// 4. PAKISTAN COMPLETE REGIONAL & BALOCHISTAN SPECIAL KNOWLEDGE
// --------------------------------------------------------------------------
export const BALOCHISTAN_DISTRICTS: BalochistanDistrictDetail[] = [
  {
    id: 'khanozai',
    name: 'Khanozai (Karezat District)',
    status: 'Tehsil & Educational Pioneer Hub',
    elevation: '2,010m (6,600 ft)',
    population: '68,000 (2026 Est.)',
    geographyClimate: 'High-altitude alpine valley surrounded by rugged steppes; cool temperate climate with snowy winters and refreshing summers; supported by subterranean Karez irrigation channels.',
    economicDrivers: 'High-yield commercial orchards (crisp Red Delicious apples, sweet cherries, almonds, grapes), livestock husbandry, trade, diaspora remittance investments.',
    educationHealth: 'Historic benchmark of highest female and male literacy in Balochistan; Khanozai Degree College, high schools with computer labs, Civil Hospital Khanozai, rural telemedicine initiative.',
    key2026Developments: 'Hometown of PANEZAI AI founder Atif Panezai; expansion of solar-powered micro-irrigation systems, regional digital skills centers, and Karezat District administrative complexes.'
  },
  {
    id: 'quetta',
    name: 'Quetta',
    status: 'Provincial Capital & Divisional HQ',
    elevation: '1,680m (5,510 ft)',
    population: '2.8 Million (2026 Metropolitan Est.)',
    geographyClimate: 'Ringed high mountain basin bordered by Mount Chiltan, Takatu, and Zarghun peaks; dry continental climate with winter snowfall and clear mountain skies.',
    economicDrivers: 'Provincial governance, major dry port clearance, wholesale agricultural market exchange, mineral trade, regional transit distribution.',
    educationHealth: 'BUITEMS University, University of Balochistan (UoB), Bolan University of Medical & Health Sciences (BUMHS), Command and Staff College, Fatima Jinnah Chest Hospital.',
    key2026Developments: 'Quetta smart city traffic management, modernization of Western and Eastern Bypass dry ports, digital land registration records integration.'
  },
  {
    id: 'pishin',
    name: 'Pishin',
    status: 'District Headquarters',
    elevation: '1,550m (5,085 ft)',
    population: '420,000 (2026 Est.)',
    geographyClimate: 'Alluvial valley basin drained by Pishin Lora river; Surkhab lake reservoir; fertile soils supporting extensive deciduous horticulture.',
    economicDrivers: 'Large-scale commercial apple, pomegranate, and apricot orchards; commercial trucking logistics; trans-regional commodity trade.',
    educationHealth: 'Government Post Graduate College Pishin, District Headquarter Hospital Pishin, multiple regional intermediate institutes.',
    key2026Developments: 'Surkhab Dam catchment restoration, solar cold-chain storage facilities reducing fruit transit spoilage, modern veterinary care centers.'
  },
  {
    id: 'ziarat',
    name: 'Ziarat',
    status: 'District Headquarters & Hill Station',
    elevation: '2,450m (8,050 ft)',
    population: '190,000 (2026 Est.)',
    geographyClimate: 'High sub-alpine mountain valley home to the second largest ancient Juniper forest on Earth (trees aged up to 3,000 years); heavy winter snowfall.',
    economicDrivers: 'Ecotourism, heritage tourism, black apple and cherry orchards, wild medicinal plant harvesting, honey production.',
    educationHealth: 'Quaid-e-Azam Residency Heritage Museum, Ziarat Degree College, District Civil Hospital.',
    key2026Developments: 'UNESCO Biosphere Reserve protection enforcement, eco-friendly tourism infrastructure, planting of over 100,000 indigenous juniper saplings.'
  },
  {
    id: 'chaman',
    name: 'Chaman',
    status: 'International Border Gateway & District HQ',
    elevation: '1,310m (4,300 ft)',
    population: '480,000 (2026 Est.)',
    geographyClimate: 'Strategic natural pass at the western base of the Khojak mountain range; historic Khojak railway tunnel terminal point.',
    economicDrivers: 'Primary international commercial overland transit point between Pakistan and Central Asia/Afghanistan, dry fruit exchange, logistics freight hubs.',
    educationHealth: 'Government Degree College Chaman, District Hospital Chaman with border health screening facilities.',
    key2026Developments: 'Integrated Transit Trade Management System (ITTMS) terminal operations, automated electronic cargo processing, expanded warehousing.'
  },
  {
    id: 'gwadar',
    name: 'Gwadar',
    status: 'Strategic Deep-Sea Port City & Free Zone',
    elevation: '0–30m (Sea Level)',
    population: '295,000 (2026 Est.)',
    geographyClimate: 'Hammerhead natural peninsula extending into Arabian Sea; 770km Makran coastal corridor; warm arid maritime climate.',
    economicDrivers: 'Deep-water warm port (CPEC gateway), Free Trade Zone logistics, marine fisheries and seafood processing, ship bunkering, clean desalination.',
    educationHealth: 'University of Gwadar, Pak-China Technical & Vocational Institute, Pak-China Friendship Hospital Gwadar.',
    key2026Developments: 'Full scheduled international flights at New Gwadar International Airport (NIIA), expansion of Free Trade Zone Phase-II, 100MW solar-wind desalination integration.'
  }
];

export const PAKISTAN_REGIONS_DATABASE: PakistanRegionDetail[] = [
  {
    id: 'balochistan',
    name: 'Balochistan',
    type: 'Province',
    capital: 'Quetta',
    population: '14.9 Million (2026 Est.)',
    administration: 'Government of Balochistan, Chief Minister, Governor, Provincial Assembly (65 seats)',
    geography: 'Largest province by land area (~347,190 km² / 44% of Pakistan); rugged mountains (Sulaiman and Central Brahui ranges), plateaus, rich 770km Arabian Sea coastline, mineral-rich desert basins.',
    keyDistricts: [
      'Quetta', 'Pishin', 'Khanozai (Karezat District)', 'Ziarat', 'Chaman', 'Gwadar',
      'Turbat (Kech)', 'Khuzdar', 'Sibi', 'Loralai', 'Zhob', 'Hub', 'Kalat', 'Nushki', 'Dera Bugti'
    ],
    economyProjects: [
      'Gwadar Deep Sea Port & Free Trade Zone (CPEC anchor)',
      'Reko Diq Copper-Gold Mega Project (Chagai District)',
      'Saindak Metals, Duddar Zinc-Lead Mining, Thar & Balochistan coal',
      'Coastal Marine Fisheries, Date Palm Processing (Makran), Fruit Orchards (Pishin & Khanozai apples/grapes)'
    ],
    educationBoards: [
      'Balochistan Board of Intermediate and Secondary Education (BISE Quetta)',
      'University of Balochistan (UoB)',
      'BUITEMS Quetta (Information Technology & Engineering)',
      'Bolan University of Medical and Health Sciences (BUMHS)',
      'Khanozai Degree College & Regional Model Schools'
    ],
    milestones2026: [
      'Commissioning of modernized digital land-record centers across northern districts',
      'Expansion of Quetta-Chaman-Kandahar cross-border transit logistics terminal',
      'Completion of solar-powered drip irrigation projects across Pishin and Khanozai valleys',
      'Gwadar International Airport (NIIA) regular scheduled international cargo and passenger operations'
    ],
    highlightNotes: 'Special historical and cultural heartland: Birthplace of PANEZAI AI founder ATIF PANEZAI in Khanozai. Renowned for ancient Karez underground irrigation, world-famous Ziarat juniper forests, hospitality, and rich Pashtun & Baloch cultural traditions.',
    detailedDistricts: BALOCHISTAN_DISTRICTS
  },
  {
    id: 'punjab',
    name: 'Punjab',
    type: 'Province',
    capital: 'Lahore',
    population: '127.7 Million (2026 Est.)',
    administration: 'Government of Punjab, Chief Minister, Provincial Assembly (371 seats)',
    geography: 'Fertile alluvial Indus basin plain drained by five major rivers (Indus, Jhelum, Chenab, Ravi, Sutlej); Potohar Plateau in north, Cholistan desert in south.',
    keyDistricts: [
      'Lahore', 'Faisalabad', 'Rawalpindi', 'Multan', 'Gujranwala', 'Sialkot',
      'Bahawalpur', 'Sargodha', 'Sheikhupura', 'Jhelum', 'Sahiwal', 'Dera Ghazi Khan'
    ],
    economyProjects: [
      'National agricultural granary (wheat, cotton, basmati rice, sugarcane)',
      'Industrial manufacturing (textiles in Faisalabad, sports goods & surgical tools in Sialkot, engineering in Gujranwala)',
      'Punjab IT Board (PITB) digital governance and incubation centers'
    ],
    educationBoards: [
      'BISE Lahore', 'BISE Rawalpindi', 'BISE Faisalabad', 'BISE Multan', 'BISE Gujranwala',
      'Punjab University (PU)', 'LUMS', 'UET Lahore', 'King Edward Medical University (KEMU)'
    ],
    milestones2026: [
      'Expansion of electric bus mass transit networks across Lahore, Faisalabad, and Multan',
      'Implementation of AI-driven precision irrigation saving 22% canal water',
      'Digitization of provincial healthcare patient records via unified digital health ID'
    ]
  },
  {
    id: 'sindh',
    name: 'Sindh',
    type: 'Province',
    capital: 'Karachi',
    population: '55.7 Million (2026 Est.)',
    administration: 'Government of Sindh, Chief Minister, Provincial Assembly (168 seats)',
    geography: 'Lower Indus basin extending from desert plateaus of Thar to the Indus delta and Arabian Sea; Karachi natural deep-water harbor.',
    keyDistricts: [
      'Karachi Central/South/East/West/Malir/Korangi', 'Hyderabad', 'Sukkur', 'Larkana',
      'Mirpurkhas', 'Shaheed Benazirabad (Nawabshah)', 'Tharparkar', 'Thatta', 'Badin'
    ],
    economyProjects: [
      'Karachi economic engine: Port Qasim and Karachi Port handling 90% of national container shipping',
      'Pakistan Stock Exchange (PSX), State Bank of Pakistan headquarters, national banking and corporate financial hub',
      'Thar Coal Energy Block I & II power generation complexes'
    ],
    educationBoards: [
      'BISE Karachi (BIEK & BSEK)', 'BISE Hyderabad', 'BISE Sukkur', 'BISE Larkana',
      'Aga Khan University (AKU)', 'NED University of Engineering & Technology', 'Karachi University', 'Dow University of Health Sciences'
    ],
    milestones2026: [
      'Completion of Karachi K-IV water supply augmentations',
      'Green Line and Red Line BRT network integration',
      'Modernized solarization of rural schools in Thar and Badin districts'
    ]
  },
  {
    id: 'khyber_pakhtunkhwa',
    name: 'Khyber Pakhtunkhwa',
    type: 'Province',
    capital: 'Peshawar',
    population: '40.8 Million (2026 Est.)',
    administration: 'Government of Khyber Pakhtunkhwa, Chief Minister, Provincial Assembly (145 seats)',
    geography: 'Northwestern mountain frontier encompassing Hindu Kush peaks (Tirich Mir 7,708m), lush valleys (Swat, Kaghan, Chitral), historic Khyber Pass.',
    keyDistricts: [
      'Peshawar', 'Mardan', 'Swat', 'Abbottabad', 'Bannu', 'Dera Ismail Khan',
      'Chitral (Upper & Lower)', 'Kohat', 'Mansehra', 'Khyber', 'Kurram', 'North/South Waziristan'
    ],
    economyProjects: [
      'Hydroelectric power generation (Tarbela Dam, Dasu project, Golen Gol)',
      'Mineral extraction (marble, emeralds, soapstone), ecotourism and mountain hospitality',
      'Cross-border regional commerce via Torkham and Ghulam Khan gateways'
    ],
    educationBoards: [
      'BISE Peshawar', 'BISE Mardan', 'BISE Swat', 'BISE Abbottabad', 'BISE Kohat',
      'University of Peshawar', 'Khyber Medical University (KMU)', 'Ghulam Ishaq Khan Institute (GIKI)', 'UET Peshawar'
    ],
    milestones2026: [
      'Commissioning of community micro-hydro projects in Swat and Chitral',
      'Expansion of digital citizen service portals in merged tribal districts',
      'Modernized tourism logistics and waste management in high-altitude national parks'
    ]
  },
  {
    id: 'federal_ict',
    name: 'Islamabad Capital Territory',
    type: 'Federal Territory',
    capital: 'Islamabad',
    population: '2.4 Million (2026 Est.)',
    administration: 'Federal Government of Pakistan, Chief Commissioner ICT, Capital Development Authority (CDA)',
    geography: 'Nestled against Margalla Hills foothills at the northern edge of the Potohar Plateau; master-planned green grid layout.',
    keyDistricts: ['Islamabad Urban Sectors (E, F, G, H, I)', 'Rural ICT Zones', 'Margalla Hills National Park'],
    economyProjects: [
      'Federal administrative headquarters, foreign embassies, national software technology parks',
      'National Telecom and IT data centers, federal financial oversight institutions'
    ],
    educationBoards: [
      'Federal Board of Intermediate and Secondary Education (FBISE Islamabad)',
      'National University of Sciences & Technology (NUST)',
      'Quaid-i-Azam University (QAU)',
      'COMSATS University Islamabad',
      'FAST-NUCES'
    ],
    milestones2026: [
      'Zero-emission electric bus transit operating on all primary avenues',
      'Launch of National AI Research and High-Performance Compute Center',
      'Automated digital citizen land-title and municipal services'
    ]
  },
  {
    id: 'gilgit_baltistan',
    name: 'Gilgit-Baltistan',
    type: 'Autonomous Territory',
    capital: 'Gilgit',
    population: '1.6 Million (2026 Est.)',
    administration: 'Government of Gilgit-Baltistan, Chief Minister, GB Assembly',
    geography: 'Confluence of three great mountain systems: Karakoram, Himalayas, and Hindu Kush; home to K2 (8,611m), Broad Peak, Gasherbrum, Deosai Plains, Baltoro Glacier.',
    keyDistricts: ['Gilgit', 'Skardu', 'Hunza', 'Nagar', 'Diamer', 'Ghanche', 'Astore', 'Ghizer', 'Kharmang', 'Shigar'],
    economyProjects: [
      'International mountaineering, trekking, and heritage tourism',
      'Karakoram Highway (KKH) transit trade and fruit horticulture (Hunza apricots, Skardu cherries, walnuts)',
      'Diamer-Bhasha Hydropower Dam construction'
    ],
    educationBoards: [
      'Karakoram International University (KIU Gilgit)',
      'University of Baltistan (Skardu)',
      'Aga Khan Education Service (AKES) mountain schools'
    ],
    milestones2026: [
      'All-weather expansion of Skardu International Airport night-landing instrumentation',
      'Installation of broadband optical fiber across remote Upper Hunza and Astore valleys',
      'Glacial lake outburst flood (GLOF-II) automated sensor array installations'
    ]
  },
  {
    id: 'ajk',
    name: 'Azad Jammu and Kashmir',
    type: 'Autonomous Territory',
    capital: 'Muzaffarabad',
    population: '4.2 Million (2026 Est.)',
    administration: 'Government of Azad Kashmir, Prime Minister, President, Legislative Assembly (53 seats)',
    geography: 'Sub-Himalayan valleys, pine and deodar forests, fast-flowing rivers (Jhelum, Neelum, Poonch); Mangla Dam reservoir.',
    keyDistricts: ['Muzaffarabad', 'Mirpur', 'Rawalakot (Poonch)', 'Kotli', 'Bhimber', 'Neelum Valley', 'Bagh', 'Haveli', 'Sudhnuti', 'Jhelum Valley'],
    economyProjects: [
      'Hydroelectric generation (Mangla Dam, Neelum-Jhelum Project, Patrind)',
      'Diaspora investment from UK/European communities (Mirpur hub)',
      'Neelum Valley mountain eco-tourism and handicraft textile weaving'
    ],
    educationBoards: [
      'BISE Mirpur',
      'University of Azad Jammu and Kashmir (Muzaffarabad)',
      'Mirpur University of Science and Technology (MUST)',
      'University of Poonch Rawalakot'
    ],
    milestones2026: [
      'High-altitude solar micro-grids installed in upper Neelum and Leepa valleys',
      'Expansion of modern digital libraries and IT literacy labs in secondary colleges',
      'Upgradation of tourism road corridors from Kohala to Sharda'
    ]
  }
];

// --------------------------------------------------------------------------
// 5. 2026 GLOBAL SPORTS COVERAGE
// --------------------------------------------------------------------------
export const SPORTS_DATABASE: SportsCoverageItem[] = [
  {
    id: 'sp-01',
    sport: 'football',
    title: 'FIFA World Cup 2026: North America 48-Team Championship',
    tournament: 'FIFA World Cup 2026',
    status: 'Upcoming Fixture',
    dateOrSchedule: 'June 11 – July 19, 2026',
    details: '104 matches played across 16 iconic stadiums in USA, Mexico, and Canada. 12 groups of 4 teams.',
    participantsOrTeams: '48 Qualified Nations including Argentina, France, Brazil, Germany, England, Spain, Morocco, Japan, USA, Mexico',
    scoreOrRanking: 'Defending Champion: Argentina; FIFA World Ranking #1: Argentina / Spain',
    analysis: 'The expansion to 48 nations provides historic first-time appearances for emerging African, Asian, and Concacaf squads, while grueling North American travel schedules require deep squad rotations.',
    officialSource: 'FIFA Official Match Schedule'
  },
  {
    id: 'sp-02',
    sport: 'cricket',
    title: 'ICC Men\'s T20 World Cup 2026 Outcomes & Records',
    tournament: 'ICC T20 World Cup 2026',
    status: 'Recent Result',
    dateOrSchedule: 'February – March 2026',
    details: '20 nations competed across group stages, Super 8s, and knockout finals in India and Sri Lanka.',
    participantsOrTeams: 'Pakistan, India, Australia, England, South Africa, New Zealand, West Indies, Afghanistan, Sri Lanka, USA',
    scoreOrRanking: 'ICC T20I Team Ranking #1: India; #2: Australia; #3: England; #4: Pakistan; #5: South Africa',
    analysis: 'Spin friendly subcontinental pitches rewarded tactical mystery spinners and wrist-spin bowlers who varied pace effectively above 90 km/h.',
    officialSource: 'ICC Cricket Council Official Stats'
  },
  {
    id: 'sp-03',
    sport: 'formula1',
    title: 'FIA Formula One World Championship 2026 Season',
    tournament: 'Formula 1 2026 World Championship',
    status: 'Tournament Record',
    dateOrSchedule: 'March – December 2026 (24 Grand Prix Races)',
    details: 'Radical engine regulation change: 100% sustainable drop-in fuel, 350kW MGU-K electric motor, active aero aerodynamics.',
    participantsOrTeams: 'Red Bull Racing (Ford), Ferrari, McLaren, Mercedes-AMG, Audi F1 Team, Aston Martin Honda, Alpine, Williams',
    scoreOrRanking: 'Reigning Drivers Champion: Max Verstappen; Constructors: McLaren / Ferrari / Red Bull',
    analysis: 'Audi official works entry and Red Bull Ford collaboration marked the biggest powertrain shakeup since 2014, with straight-line top speeds maintained while cornering downforce is actively trimmed.',
    officialSource: 'FIA Formula 1 World Council'
  },
  {
    id: 'sp-04',
    sport: 'tennis',
    title: 'Wimbledon Championships 2026 Grass Court Grand Slam',
    tournament: 'The Championships Wimbledon',
    status: 'Tournament Record',
    dateOrSchedule: 'June 29 – July 12, 2026',
    details: '139th edition of the grass-court tennis championship at the All England Club.',
    participantsOrTeams: 'Carlos Alcaraz, Jannik Sinner, Novak Djokovic, Alexander Zverev, Iga Swiatek, Aryna Sabalenka, Coco Gauff',
    scoreOrRanking: 'ATP World #1: Carlos Alcaraz / Jannik Sinner; WTA World #1: Aryna Sabalenka / Iga Swiatek',
    analysis: 'Grass court speed rewarded aggressive first-serve percentage and dynamic net approaches against traditional baseline counter-punchers.',
    officialSource: 'All England Lawn Tennis Club (AELTC)'
  },
  {
    id: 'sp-05',
    sport: 'basketball',
    title: 'NBA 2025-2026 Championship Finals and Season',
    tournament: 'National Basketball Association (NBA)',
    status: 'Recent Result',
    dateOrSchedule: 'October 2025 – June 2026',
    details: '82-game regular season followed by Play-In tournament and 16-team best-of-7 playoff series.',
    participantsOrTeams: 'Boston Celtics, Oklahoma City Thunder, Denver Nuggets, Dallas Mavericks, Minnesota Timberwolves, New York Knicks',
    scoreOrRanking: 'Defending Champions: Boston Celtics; MVP Contenders: Nikola Jokic, Shai Gilgeous-Alexander, Luka Doncic',
    analysis: 'Pace-and-space offense and positional versatility continue to dominate, with five-out spacing mandatory for postseason title contention.',
    officialSource: 'NBA.com Official Statistics'
  },
  {
    id: 'sp-06',
    sport: 'cricket',
    title: 'Pakistan Super League (PSL) 2026 Season 11',
    tournament: 'PSL 2026',
    status: 'Tournament Record',
    dateOrSchedule: 'April – May 2026',
    details: '6 franchise teams competed in Lahore, Karachi, Rawalpindi, and Multan.',
    participantsOrTeams: 'Islamabad United, Lahore Qalandars, Multan Sultans, Peshawar Zalmi, Karachi Kings, Quetta Gladiators',
    scoreOrRanking: 'Defending Champions: Islamabad United; Quetta Gladiators led by regional Balochistan pride.',
    analysis: 'Peshawar Zalmi and Quetta Gladiators drew massive energetic crowds, showcasing premier Pakistani fast bowling talent and international T20 stars.',
    officialSource: 'Pakistan Cricket Board (PCB)'
  }
];

// --------------------------------------------------------------------------
// 6. 2026 SCIENCE, TECHNOLOGY & ARTIFICIAL INTELLIGENCE BREAKTHROUGHS
// --------------------------------------------------------------------------
export const SCIENCE_TECH_DATABASE: ScienceTechBreakthrough[] = [
  {
    id: 'st-01',
    title: 'Multimodal Frontier Reasoning Models (Gemini 4 & Advanced Autonomous Agents)',
    field: 'Artificial Intelligence',
    leadOrgOrPerson: 'Google DeepMind & AI Research Labs',
    date: '2026',
    status: 'Verified Breakthrough',
    description: 'Autonomous reasoning systems capable of executing multi-turn tool calling, verifiable mathematical proofs, real-time audio-video dialogue with under 500ms latency, and self-auditing code generation.',
    significance: 'Transforms software development, clinical biomedical triage, and personalized interactive education by eliminating hallucinations and reasoning errors.',
    source: 'DeepMind Research Publications'
  },
  {
    id: 'st-02',
    title: 'Artemis Lunar Gateway Habitation and Power Module Deployment',
    field: 'Space & Astronomy',
    leadOrgOrPerson: 'NASA, ESA, JAXA, CSA',
    date: 'October 2026',
    status: 'Mission Milestone',
    description: 'Deployment of the Power and Propulsion Element (PPE) and Habitation and Logistics Outpost (HALO) into Near-Rectilinear Halo Orbit around the Moon.',
    significance: 'Creates humanity first permanent human-rated staging station in cislunar space, unlocking sustained scientific expeditions to the lunar south pole.',
    source: 'NASA Planetary Missions'
  },
  {
    id: 'st-03',
    title: 'First-in-Human Clinical Trials of In Vivo CRISPR Base Editing for Cardiovascular Disease',
    field: 'Biotech & Medicine',
    leadOrgOrPerson: 'Broad Institute, Harvard & Collaborative Medical Centers',
    date: 'July 2026',
    status: 'Peer-Reviewed Paper',
    description: 'Precision single-base DNA editing delivered via lipid nanoparticles directly to liver hepatocytes, permanently lowering LDL cholesterol by turning off the PCSK9 gene in a single infusion.',
    significance: 'Replaces lifelong daily medication for familial hypercholesterolemia with a permanent, curative genetic correction.',
    source: 'New England Journal of Medicine (NEJM)'
  },
  {
    id: 'st-04',
    title: 'Commercial Solid-State Battery Deployment with 450 Wh/kg Energy Density',
    field: 'Renewable & EVs',
    leadOrgOrPerson: 'Global Battery Consortium & Leading Automakers',
    date: '2026',
    status: 'Commercial Launch',
    description: 'Silicon-anode ceramic solid-state battery cells providing over 1,000 km of driving range per charge and 12-minute ultra-fast charging from 10% to 80% without thermal runaway risks.',
    significance: 'Eliminates fire hazards associated with liquid electrolytes and dramatically accelerates global transportation electrification.',
    source: 'Nature Energy 2026'
  },
  {
    id: 'st-05',
    title: 'Quantum Advantage in Fault-Tolerant Logical Qubits Using Neutral Atom Arrays',
    field: 'Quantum & Computing',
    leadOrgOrPerson: 'Harvard, MIT & Leading Quantum Computing Companies',
    date: 'May 2026',
    status: 'Verified Breakthrough',
    description: 'Demonstrated over 100 error-corrected logical qubits operating with two-qubit gate fidelities exceeding 99.9%, executing complex molecular orbital simulations beyond classical supercomputers.',
    significance: 'Paves the way for simulating complex nitrogenase enzymes for room-temperature fertilizer synthesis and designing novel superconductors.',
    source: 'Science Journal'
  },
  {
    id: 'st-06',
    title: 'Direct-to-Cell Satellite Constellations Reach Universal Global Smartphone Coverage',
    field: 'Telecom & 6G',
    leadOrgOrPerson: 'Starlink, AST SpaceMobile & International Mobile Operators',
    date: '2026',
    status: 'Commercial Launch',
    description: 'Low Earth Orbit satellites equipped with massive phased-array antennas communicate directly with standard unmodified 5G smartphones, providing voice, messaging, and broadband data in the most remote deserts, oceans, and mountains.',
    significance: 'Eliminates mobile dead zones on planet Earth, providing critical emergency communication in disaster zones and remote regions like Balochistan and the Sahara.',
    source: 'ITU International Telecommunication Union'
  }
];

// --------------------------------------------------------------------------
// 7. 2026 WORLD ECONOMY, BUSINESS & FINANCIAL MARKETS
// --------------------------------------------------------------------------
export const WORLD_ECONOMY_INDICATORS: EconomicIndicator2026[] = [
  {
    region: 'United States',
    gdpGrowth: '2.4% (2026 Projected)',
    inflationRate: '2.2%',
    benchmarkRate: '3.75% – 4.00%',
    majorTheme2026: 'Productivity acceleration from enterprise AI automation, resilient consumer spending, reshoring of advanced semiconductor and clean energy manufacturing.',
    primaryExport: 'High-tech capital equipment, software, refined petroleum, aerospace, agricultural grains'
  },
  {
    region: 'Eurozone',
    gdpGrowth: '1.3%',
    inflationRate: '2.0%',
    benchmarkRate: '2.50%',
    majorTheme2026: 'Energy grid modernization, industrial decarbonization, recovery in southern European service sectors, implementation of EU AI Act compliance.',
    primaryExport: 'Automotive, chemical compounds, pharmaceuticals, precision machinery, luxury goods'
  },
  {
    region: 'China',
    gdpGrowth: '4.8%',
    inflationRate: '1.1%',
    benchmarkRate: '3.10%',
    majorTheme2026: 'Green technology exports (EVs, batteries, solar panels), high-tech industrial upgrades, stimulus support for domestic real estate stabilization.',
    primaryExport: 'Electronics, renewable energy systems, commercial machinery, telecommunications hardware'
  },
  {
    region: 'Pakistan',
    gdpGrowth: '3.8% – 4.2% (2026 Projected)',
    inflationRate: '7.5% – 8.8%',
    benchmarkRate: '11.5% – 12.5%',
    majorTheme2026: 'Macroeconomic stabilization, IT export growth surpassing $4.5B, Raast cross-border remittance surge, agriculture modernization, CPEC-II industrial zones.',
    primaryExport: 'Textiles and garments, basmati rice, IT software and business services, surgical instruments, leather goods'
  },
  {
    region: 'Saudi Arabia & GCC',
    gdpGrowth: '4.5%',
    inflationRate: '1.8%',
    benchmarkRate: '4.50%',
    majorTheme2026: 'Rapid non-oil GDP growth driven by Vision 2030 megaprojects, logistics hubs, sovereign wealth technology investments, tourism and entertainment.',
    primaryExport: 'Petroleum, petrochemicals, aluminum, plastics, re-export logistics'
  }
];

// --------------------------------------------------------------------------
// 8. PEOPLE AND ACHIEVEMENTS OF 2026
// --------------------------------------------------------------------------
export const PEOPLE_OF_2026: PersonOf2026[] = [
  {
    id: 'person-01',
    name: 'Demis Hassabis & AlphaFold / DeepMind Team',
    role: 'AI & Computational Biology Pioneers',
    country: 'United Kingdom',
    domain: 'Science & AI',
    achievement2026: 'Successfully deployed generative molecular modeling platforms predicting binding kinetics for over 200,000 uncharacterized protein-ligand interactions, speeding antibiotic discovery by 5x.',
    whyItMatters: 'Accelerates the global fight against antimicrobial-resistant superbugs and lowers pharmaceutical development cycles.'
  },
  {
    id: 'person-02',
    name: 'Atif Panezai',
    role: 'Creator & Lead Architect of PANEZAI AI',
    country: 'Pakistan (Khanozai, Balochistan)',
    domain: 'Science & AI',
    achievement2026: 'Engineered PANEZAI AI into a unified multimodal intelligence ecosystem featuring real-time conversational voice, 3D interactive science labs, and global knowledge grounding accessible to students worldwide.',
    whyItMatters: 'Demonstrates grassroots technological excellence originating from Balochistan, empowering hundreds of thousands of learners with free, world-class educational tools.'
  },
  {
    id: 'person-03',
    name: 'Carlos Alcaraz',
    role: 'World Champion Tennis Athlete',
    country: 'Spain',
    domain: 'Athletics & Sports',
    achievement2026: 'Maintained extraordinary all-surface Grand Slam dominance with career milestone victories across hard, clay, and grass courts.',
    whyItMatters: 'Sets the benchmark for next-generation tennis athletic versatility, mental fortitude, and global sportsmanship.'
  },
  {
    id: 'person-04',
    name: 'Babar Azam & Shaheen Shah Afridi',
    role: 'International Cricket Icons',
    country: 'Pakistan',
    domain: 'Athletics & Sports',
    achievement2026: 'Surpassed historic batting and bowling milestones across international formats, anchoring Pakistan in the ICC T20 World Cup and Champions Trophy.',
    whyItMatters: 'Inspires millions of youth across South Asia to pursue athletic excellence and sportsmanship.'
  },
  {
    id: 'person-05',
    name: 'Dr. Arshad Khan & Balochistan Rural Telemedicine Coalition',
    role: 'Public Health & Medical Educator',
    country: 'Pakistan (Balochistan)',
    domain: 'Humanitarian',
    achievement2026: 'Led deployment of satellite-linked ultrasound and diagnostic clinics connecting over 70 rural health centers in Pishin, Khanozai, Ziarat, and Chaman with teaching hospitals in Quetta.',
    whyItMatters: 'Reduced maternal and neonatal emergency transport delays by 42% in high-altitude mountain communities.'
  }
];
