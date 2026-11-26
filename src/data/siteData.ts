export interface ProductPackage {
  slug: 'residential-package' | 'commercial-package' | 'industrial-package';
  title: string;
  shortTitle: string;
  seriesLabel: string;
  popular?: boolean;
  ratedCurrent: string;
  summary: string;
  heroDescription: string;
  image: string;
  imageAlt: string;
  stats: { value: string; label: string }[];
  features: { title: string; description: string }[];
  specs: { label: string; value: string }[];
  benefits: string[];
  ctaHeading: string;
  ctaDescription: string;
}

export interface DemoItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  metricLabel: string;
  metricValue: string;
  simMode: 'stabilization' | 'surge' | 'emf' | 'walkthrough' | 'installation' | 'results';
}

export interface KnowledgeSlide {
  id: number;
  module: string;
  title: string;
  subtitle: string;
  keyPoints: string[];
  technicalNote: string;
  diagramType: 'intro' | 'ac-wave' | 'capacitor' | 'power-factor' | 'est-filter' | 'compliance';
}

export interface BlogPost {
  slug: string;
  title: string;
  category: 'Product Reviews' | 'Product Education' | 'Energy Basics' | 'Residential' | 'Commercial';
  date: string;
  readTime: string;
  author: string;
  featured?: boolean;
  excerpt: string;
  image: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export const SITE_IMAGES = {
  hero: '/src/assets/images/hero_avdtech_unit_1795696296992.jpg',
  residential: '/src/assets/images/product_residential_1795696298299.jpg',
  commercial: '/src/assets/images/product_commercial_1795696300649.jpg',
  industrial: '/src/assets/images/product_industrial_1795696300910.jpg',
  techEst: '/src/assets/images/tech_est_waveform_1795696300387.jpg',
  blogFeatured: '/src/assets/images/blog_featured_power_1795696304146.jpg',
};

export const TRUST_STATS = [
  { value: '₱55.6M+', label: 'In Equipment Deployed' },
  { value: '2,000+', label: 'Facilities Worldwide' },
  { value: '99.9%', label: 'Uptime Guarantee' },
  { value: '24/7', label: 'Expert Support' },
];

export const PACKAGES: ProductPackage[] = [
  {
    slug: 'residential-package',
    title: 'Residential Package',
    shortTitle: 'Residential',
    seriesLabel: 'A+ Advance Technology · 25A+ / 50A+',
    popular: true,
    ratedCurrent: '25A+ / 50A+',
    summary:
      'Designed for homes and small businesses, the 25A+ or 50A+ unit stabilizes voltage, smooths power output, and protects appliances from harmful surges — cutting your electricity bill while extending the life of your devices.',
    heroDescription:
      'The AVDTECH Power Efficiency Enhancer built for modern households — silent, maintenance-free electrical stabilization that protects sensitive home appliances and lowers monthly electricity expenses.',
    image: SITE_IMAGES.residential,
    imageAlt: 'AVDTECH Residential Power Efficiency Enhancer wall-mounted inside a modern home',
    stats: [
      { value: '37%', label: 'Higher Efficiency' },
      { value: 'Up to 45%', label: 'Cost Reduction' },
      { value: '25A+ / 50A+', label: 'Rated Current' },
      { value: '24/7', label: 'Support' },
    ],
    features: [
      {
        title: 'Silent Home Operation',
        description:
          'Engineered for residential environments with silent, maintenance-free continuous performance and zero audible hum.',
      },
      {
        title: 'Whole-Home Voltage Stabilization',
        description:
          'Electricity Stabilization Technology (EST) smooths fluctuating line voltage before it reaches refrigerators, air conditioners, and smart TVs.',
      },
      {
        title: 'Thermal & Surge Safeguards',
        description:
          'Protected by a dedicated 10A fuse and 115 DC thermal heating fuse to isolate electrical spikes and prevent overheating.',
      },
      {
        title: 'Fast Plug-and-Play Integration',
        description:
          'Installs directly alongside your residential breaker panel with minimal downtime and zero structural rewiring.',
      },
    ],
    specs: [
      { label: 'Model', value: 'A+ 0126-23' },
      { label: 'Rated Current', value: '25A+ / 50A+' },
      { label: 'Fuse Protection', value: '10A Fuse' },
      { label: 'Thermal Safety', value: '115 DC Thermal Heating Fuse' },
      { label: 'Cost Reduction', value: 'Up to 45%' },
      { label: 'Voltage Range', value: '220V – 240V' },
      { label: 'Frequency', value: '60 Hz' },
      { label: 'Warranty', value: '2 Years' },
    ],
    benefits: [
      'Smoother, more stable power at home',
      'Longer lifespan for appliances',
      'Noticeably lower monthly electricity bills',
      'Protection against voltage surges',
      'Easy plug-and-play installation',
      'Backed by 24/7 AVDTECH support',
    ],
    ctaHeading: 'Power Up Your Home Efficiency?',
    ctaDescription:
      'Get a free, no-obligation consultation on the Residential Package. Our team handles installation, training, and 24/7 support.',
  },
  {
    slug: 'commercial-package',
    title: 'Commercial Package 1 & 2',
    shortTitle: 'Commercial',
    seriesLabel: 'A+ Advance Technology · 100A+ Commercial',
    ratedCurrent: '25A+ / 50A+ / 100A+',
    summary:
      'Built for shops, offices, and mid-size facilities, the 100A+ package delivers reliable power correction and surge protection for commercial equipment — reducing energy waste and lowering monthly operating costs.',
    heroDescription:
      'The AVDTECH Power Efficiency Enhancer built for businesses — smoother power, protected equipment, and lower electricity bills for stores, offices, and commercial operations.',
    image: SITE_IMAGES.commercial,
    imageAlt: 'AVDTECH Commercial 100A+ dual-module Power Efficiency Enhancer installation',
    stats: [
      { value: '37%', label: 'Higher Efficiency' },
      { value: 'Up to 45%', label: 'Cost Reduction' },
      { value: '25A+ / 100A+', label: 'Rated Current' },
      { value: '24/7', label: 'Support' },
    ],
    features: [
      {
        title: 'Commercial-Grade Capacity',
        description:
          'Designed for stores, offices, restaurants, and small-to-mid businesses running multiple appliances and equipment simultaneously.',
      },
      {
        title: 'Energy Optimization',
        description:
          'Smooths out power flow and reduces wasted energy across all your commercial equipment, lowering your monthly electricity bills.',
      },
      {
        title: 'Equipment Protection',
        description:
          'Guards refrigerators, aircons, freezers, POS systems, and other business-critical appliances from voltage surges and dips.',
      },
      {
        title: 'Easy Integration',
        description:
          'Quick, low-disruption installation that fits into your existing electrical setup with no major rewiring required.',
      },
    ],
    specs: [
      { label: 'Rated Current', value: '25A+ / 50A+ / 100A+' },
      { label: 'Efficiency Gain', value: 'Up to 37%' },
      { label: 'Cost Reduction', value: 'Up to 45%' },
      { label: 'Voltage Range', value: '220V – 240V' },
      { label: 'Frequency', value: '50 / 60 Hz' },
      { label: 'Warranty', value: '2 Years' },
    ],
    benefits: [
      'Smoother, more stable power for your business',
      'Longer lifespan for commercial appliances',
      'Noticeably lower monthly electricity costs',
      'Protection against voltage surges & fluctuations',
      'Reliable performance for continuous operations',
      'Backed by 24/7 AVDTECH commercial support',
    ],
    ctaHeading: 'Power Up Your Business Efficiency?',
    ctaDescription:
      'Get a free, no-obligation consultation on the Commercial Package. Our team handles installation, training, and 24/7 support.',
  },
  {
    slug: 'industrial-package',
    title: 'Industrial Package',
    shortTitle: 'Industrial',
    seriesLabel: 'A+ Advance Technology · 25A+, 50A+ & 100A+',
    ratedCurrent: '50A+ / 100A+ Multi-Bay',
    summary:
      'Engineered for factories and heavy-duty operations, the 25A+, 50A+ and 100A+ package provides industrial-grade power stabilization, EMF/EMR reduction, and large-scale surge protection to maximize efficiency across demanding environments.',
    heroDescription:
      'The AVDTECH Power Efficiency Enhancer built for factories and commercial facilities — 50A+ to 100A+ capacity, multi-site monitoring, and up to 45% lower operating costs on continuous heavy loads.',
    image: SITE_IMAGES.industrial,
    imageAlt: 'AVDTECH Industrial multi-bay power stabilization cabinet inside a manufacturing facility',
    stats: [
      { value: '37%', label: 'Higher Efficiency' },
      { value: 'Up to 45%', label: 'Cost Reduction' },
      { value: '50A+ / 100A+', label: 'Rated Current' },
      { value: '24/7', label: 'Support' },
    ],
    features: [
      {
        title: 'Heavy-Duty Capacity',
        description:
          'Engineered for factories, plants, and commercial facilities that run continuous, high-demand loads without interruption.',
      },
      {
        title: 'Remote Monitoring',
        description:
          'Monitor power consumption and efficiency across multiple sites in real time from a centralized management view.',
      },
      {
        title: 'Predictive Maintenance',
        description:
          'Detects irregularities early and alerts your team before small electrical issues become costly production downtime.',
      },
      {
        title: 'Scalable Deployment',
        description:
          'Roll out across multiple machines, lines, or facilities with modular bank expansion and unified engineering support.',
      },
    ],
    specs: [
      { label: 'Rated Current', value: '50A+ / 100A+ Modular' },
      { label: 'Efficiency Gain', value: 'Up to 37%' },
      { label: 'Cost Reduction', value: 'Up to 45%' },
      { label: 'Voltage Range', value: '220V – 240V (3-Phase Configurable)' },
      { label: 'Frequency', value: '50 / 60 Hz' },
      { label: 'Warranty', value: '2 Years' },
    ],
    benefits: [
      'Smoother, more stable power across the facility',
      'Reduced downtime and equipment failure',
      'Lower monthly operating and electricity costs',
      'Protection against voltage surges & dips',
      'Centralized multi-site monitoring',
      'Backed by 24/7 AVDTECH industrial support',
    ],
    ctaHeading: 'Power Up Your Facility Efficiency?',
    ctaDescription:
      'Get a free, no-obligation consultation on the Industrial Package. Our team handles installation, training, and 24/7 support.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    index: '01',
    title: 'Advanced Power Efficiency Technology',
    description:
      'AVDTECH International provides innovative solutions designed to optimize electrical performance and improve energy efficiency.',
  },
  {
    index: '02',
    title: 'Reliable Appliance Protection',
    description:
      'Our technology helps protect valuable appliances and equipment from electrical instability, voltage fluctuations, and power-related issues.',
  },
  {
    index: '03',
    title: 'Cost-Efficient Energy Solutions',
    description:
      'Industry leaders choose AVDTECH because our solutions can help reduce unnecessary power consumption and improve overall operational efficiency.',
  },
  {
    index: '04',
    title: 'Innovative and Future-Ready Technology',
    description:
      'AVDTECH International continues to focus on advanced technology designed for modern homes, businesses, and industrial applications.',
  },
  {
    index: '05',
    title: 'Eco-Friendly Energy Approach',
    description:
      'Our solutions support responsible energy use, helping organizations move toward more sustainable and environmentally conscious operations.',
  },
  {
    index: '06',
    title: 'Trusted Support and Long-Term Value',
    description:
      'With quality products, warranty coverage, and customer-focused service, AVDTECH International delivers value that businesses and consumers can rely on.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Stabilized Power Supply',
    subtitle: 'Electricity Stabilization Technology (EST)',
    description:
      'Equipped with Electricity Stabilization Technology (EST), which corrects unstable currents and provides a smooth, regulated output across your electrical system.',
    image: SITE_IMAGES.techEst,
    metric: '±1.2% Voltage Variance',
  },
  {
    step: '02',
    title: 'Eliminates Harmful Shocks and Surges',
    subtitle: 'A+ Advantage Technology',
    description:
      'Prevents damage to appliances and sensitive electronics by absorbing and eliminating harmful electrical spikes before they reach downstream circuits.',
    image: SITE_IMAGES.hero,
    metric: '< 1ns Clamp Response',
  },
  {
    step: '03',
    title: 'Reduction of Dirty Electricity',
    subtitle: 'Magnetic Capacitance Filtration',
    description:
      'A specialized magnetic filter removes carbon buildup from circuits and reduces high-frequency EMF/EMR exposure in electronic appliances and noisy wiring systems.',
    image: SITE_IMAGES.commercial,
    metric: 'Up to 68% Noise Drop',
  },
];

export const DEMO_VIDEOS: DemoItem[] = [
  {
    id: 'stabilized-power',
    title: 'Stabilized Power in Action',
    description: 'Watch EST correct unstable currents and deliver smooth, consistent output in real time.',
    videoUrl: 'https://assets.cdn.filesafe.space/pSjg2XFpvLLSzmMlVOuL/media/6a9c34e4e29b3baf97cfd4c3.mp4',
    duration: '01:42',
    metricLabel: 'Current Stability',
    metricValue: '230.0V RMS Locked',
    simMode: 'stabilization',
  },
  {
    id: 'surge-protection',
    title: 'Surge & Shock Protection',
    description: 'See how A+ Advantage Technology blocks harmful electrical spikes from reaching your appliances.',
    videoUrl: 'https://assets.cdn.filesafe.space/pSjg2XFpvLLSzmMlVOuL/media/6a9c34e47614828d369cd24c.mp4',
    duration: '01:18',
    metricLabel: 'Spike Suppression',
    metricValue: '98.4% Peak Clamped',
    simMode: 'surge',
  },
  {
    id: 'dirty-electricity',
    title: 'Dirty Electricity Reduction',
    description: 'The magnetic filter stripping carbon from circuits and cutting EMF/EMR exposure live.',
    videoUrl: 'https://assets.cdn.filesafe.space/pSjg2XFpvLLSzmMlVOuL/media/6a9c34e49a2eb1d780a10032.mp4',
    duration: '01:55',
    metricLabel: 'Harmonic Noise',
    metricValue: '1,420 mV → 180 mV',
    simMode: 'emf',
  },
  {
    id: 'product-walkthrough',
    title: 'Product Walkthrough',
    description: 'A full walkthrough of the AVDTECH Power Efficiency Enhancer and its core components.',
    videoUrl: 'https://assets.cdn.filesafe.space/pSjg2XFpvLLSzmMlVOuL/media/6a9c34e4ff1a50b7321d5df4.mp4',
    duration: '02:24',
    metricLabel: 'Core Architecture',
    metricValue: 'A+ 0126-23 Spec',
    simMode: 'walkthrough',
  },
  {
    id: 'installation-setup',
    title: 'Installation & Setup',
    description: 'Step-by-step installation guide showing how quickly the unit integrates into your system.',
    videoUrl: 'https://assets.cdn.filesafe.space/pSjg2XFpvLLSzmMlVOuL/media/6a9c34e49fa5199bb3412134.mp4',
    duration: '02:05',
    metricLabel: 'Install Window',
    metricValue: '15–30 Minutes',
    simMode: 'installation',
  },
  {
    id: 'real-results',
    title: 'Real Results & Testimonials',
    description: 'See the measurable efficiency gains and hear from customers using AVDTECH in the field.',
    videoUrl: 'https://assets.cdn.filesafe.space/pSjg2XFpvLLSzmMlVOuL/media/6a9c34e49fa5199bb341213d.mp4',
    duration: '02:48',
    metricLabel: 'Field Average',
    metricValue: '37% Cost Drop',
    simMode: 'results',
  },
];

export const KNOWLEDGE_SLIDES: KnowledgeSlide[] = [
  {
    id: 1,
    module: 'Module 01 · Training Intro',
    title: 'Understanding Electrical Efficiency & Power Quality',
    subtitle: 'Official AVDTECH International Masterclass Overview',
    keyPoints: [
      'Why homes and commercial facilities pay for wasted apparent power and heat losses',
      'How Electricity Stabilization Technology (EST) complements existing breaker panels',
      '100% legal, verifiable physics claims aligned with real electrical behavior',
    ],
    technicalNote: 'Standard AC utility lines operate at 220V–240V, 50/60 Hz with varying inductive phase lag.',
    diagramType: 'intro',
  },
  {
    id: 2,
    module: 'Module 02 · Fundamentals',
    title: 'What Electricity & AC Waveforms Actually Do',
    subtitle: 'Sine waves, voltage sags, swells, and switching harmonics',
    keyPoints: [
      'Alternating Current oscillates 60 times per second (60 Hz in the Philippines)',
      'Grid congestion causes sudden voltage sags and micro-spikes that stress compressor windings',
      'Modern inverters and LED drivers inject high-frequency noise ("dirty electricity") back into wiring',
    ],
    technicalNote: 'Every 5% voltage imbalance can elevate motor winding temperatures by up to 25%.',
    diagramType: 'ac-wave',
  },
  {
    id: 3,
    module: 'Module 03 · Hardware Core',
    title: 'What a Bank Capacitor Does Inside the Unit',
    subtitle: 'Local reactive charge buffering & current relief',
    keyPoints: [
      'Specialized dielectric capacitors store electrical energy during voltage peaks',
      'Released locally to inductive motors (aircons, pumps, refrigerators) on demand',
      'Reduces unnecessary reactive current drawn through your main feeder lines',
    ],
    technicalNote: 'Protected internally by a 10A line fuse and 115 DC thermal heating fuse for fail-safe operation.',
    diagramType: 'capacitor',
  },
  {
    id: 4,
    module: 'Module 04 · Power Physics',
    title: 'Power Factor (PF): Real Power (kW) vs. Apparent Power (kVA)',
    subtitle: 'Measuring how effectively drawn current turns into useful work',
    keyPoints: [
      'Power Factor = Real Power (kW) ÷ Apparent Power (kVA)',
      'Inductive loads drop Power Factor below 0.80, forcing lines to carry excess amperes',
      'Correcting PF toward 0.95+ lowers line current, heat dissipation, and commercial demand penalties',
    ],
    technicalNote: 'PF of 0.70 requires 43% more current than PF of 1.00 to deliver the exact same mechanical work.',
    diagramType: 'power-factor',
  },
  {
    id: 5,
    module: 'Module 05 · EST & Magnetic Filter',
    title: 'How AVDTECH Power Efficiency Enhancers Work',
    subtitle: 'Three-stage stabilization, surge clamping, and magnetic carbon filtration',
    keyPoints: [
      'Stage 1: EST capacitor bank balances reactive current and smooths voltage delivery',
      'Stage 2: A+ Advantage Technology clamps transient spikes before they hit circuit boards',
      'Stage 3: Magnetic filter attenuates harmonic noise and reduces EMF/EMR emissions',
    ],
    technicalNote: 'Operates passively in parallel with your main distribution line — zero interruption if serviced.',
    diagramType: 'est-filter',
  },
  {
    id: 6,
    module: 'Module 06 · Compliance & Ethics',
    title: 'Proper, Verifiable & Legal Product Claims',
    subtitle: 'Honest physics and transparent customer expectations',
    keyPoints: [
      'Savings depend on load profile: inductive-heavy homes/businesses see the highest current reduction',
      'Never promise fixed universal percentage cuts regardless of wiring or appliance mix',
      'Focus on measurable current reduction, cooler equipment operation, surge protection, and bill optimization',
    ],
    technicalNote: 'SMART Power Living is an Authorized Distributor committed to accurate electrical education.',
    diagramType: 'compliance',
  },
];

export const TRAINING_OBJECTIVES = [
  {
    title: 'What electricity is',
    detail: 'Understanding AC power, voltage sine waves, and frequency stability.',
  },
  {
    title: 'What a bank capacitor is',
    detail: 'How specialized dielectric capacitors store and release reactive charge.',
  },
  {
    title: 'What power factor means',
    detail: 'The ratio of useful real power (kW) to total apparent power (kVA).',
  },
  {
    title: 'What power factor correction is',
    detail: 'Reducing reactive current demand to lower line losses and heat.',
  },
  {
    title: 'How power efficiency enhancers work',
    detail: 'EST technology balancing harmonic noise and stabilizing current flow.',
  },
  {
    title: 'Benefits of power quality improvement',
    detail: 'Extended appliance lifespan, cooler operation, and lower utility penalties.',
  },
  {
    title: 'Proper and legal product claims',
    detail: 'Verifiable science, compliance standards, and honest savings projections.',
  },
];

export const HIDDEN_INEFFICIENCIES = [
  {
    title: 'Voltage Fluctuations',
    description: 'Spikes and dips from grid instability that cause device resets and power supply wear.',
  },
  {
    title: 'Electrical Noise & Harmonics',
    description: 'Dirty electricity created by modern switching power supplies and non-linear loads.',
  },
  {
    title: 'Reactive Power Losses',
    description: 'Wasted circulating energy drawn by motors, AC units, freezers, and compressors.',
  },
  {
    title: 'Appliance & Component Stress',
    description: 'Excess heat causing premature failure of microchips, capacitors, and motor windings.',
  },
  {
    title: 'Poor Power Factor (< 0.80)',
    description: 'Inability to convert drawn electrical current efficiently into productive output.',
  },
  {
    title: 'Reduced System Efficiency',
    description: 'Higher utility expenses and wasted energy dissipated continuously as line heat.',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'stabilised-power-supply-reviews-2026',
    title: 'Stabilised Power Supply Reviews (2026): The Real-World Value of a Power Efficiency Enhancer for Homes and Businesses',
    category: 'Product Reviews',
    date: 'Sep 18, 2026',
    readTime: '14 min read',
    author: 'AVDTECH Team',
    featured: true,
    excerpt:
      "In 2026, stabilised power supply solutions are a practical necessity. Here's a real-world review of residential, commercial, industrial, and 100A+ power efficiency enhancer packages.",
    image: SITE_IMAGES.blogFeatured,
    sections: [
      {
        heading: 'Why Power Quality Matters More in 2026',
        paragraphs: [
          'Modern households and commercial spaces run far more inductive and microprocessor-controlled equipment than ever before. Inverter air conditioners, commercial chillers, variable-speed pumps, and point-of-sale terminals all depend on clean, consistent 220V–240V power.',
          'When grid voltage fluctuates during peak afternoon demand, motors draw extra current to maintain torque, raising operating temperatures and accelerating insulation decay. A dedicated Power Efficiency Enhancer addresses this right at the panel.',
        ],
      },
      {
        heading: 'Comparing Residential, Commercial, and Industrial Packages',
        paragraphs: [
          'The Residential Package (25A+ / 50A+, Model A+ 0126-23) is compact, completely silent, and designed for homes with multiple AC units, refrigerators, and home-office electronics. Built-in 10A line fuse and 115 DC thermal heating fuse protections keep operation fail-safe.',
          'For cafes, clinics, convenience stores, and offices, the Commercial Package 1 & 2 scales up to 100A+ capacity, protecting refrigeration compressors and POS networks simultaneously. Heavy manufacturing sites step into the Industrial Package for continuous 3-phase loads and multi-site monitoring.',
        ],
      },
      {
        heading: 'Verdict: Who Sees the Fastest Return?',
        paragraphs: [
          'Facilities and households running continuous inductive loads — air conditioning, cold storage, water pumps, and commercial kitchen motors — observe the clearest ampere drop and coolest breaker panel temperatures within the first billing cycle.',
        ],
      },
    ],
  },
  {
    slug: 'power-efficiency-enhancer-real-savings-or-hype',
    title: 'Power Efficiency Enhancer: Real Savings or Just Lower Current?',
    category: 'Product Education',
    date: 'Sep 15, 2026',
    readTime: '12 min read',
    author: 'AVDTECH Engineering Desk',
    excerpt:
      "A Power Efficiency Enhancer can be useful in the right electrical environment, but it is not a universal solution for lower utility bills. Here's an honest technical breakdown of when it works and when it doesn't.",
    image: SITE_IMAGES.techEst,
    sections: [
      {
        heading: 'Separating Physics From Marketing Claims',
        paragraphs: [
          'Any honest electrical engineer will tell you that capacitor-based stabilization does not violate the laws of physics. Instead, it reduces reactive current circulating between the utility line and inductive loads inside your building.',
          'Lower circulating current means lower I²R resistive heat losses along your internal cables, cooler compressor windings, and reduced kVA demand — which translates directly into bill savings on commercial kVA/power-factor meters and measurable efficiency gains on heavily loaded residential feeders.',
        ],
      },
      {
        heading: 'Where It Shines vs. Where Impact Is Modest',
        paragraphs: [
          'If your bill comes almost exclusively from pure resistive loads like electric kettles or incandescent heaters, power factor is already near 1.00 and stabilization yields mostly surge-protection benefits.',
          'Conversely, if air conditioners, refrigerators, pumps, fans, and workshop motors drive your monthly consumption, EST stabilization and surge filtering deliver meaningful performance, longevity, and cost advantages.',
        ],
      },
    ],
  },
  {
    slug: 'what-is-a-power-efficiency-enhancer',
    title: "What Is a Power Efficiency Enhancer? A Beginner's Guide",
    category: 'Product Education',
    date: 'Sep 9, 2026',
    readTime: '6 min read',
    author: 'AVDTECH Team',
    excerpt:
      "Power efficiency enhancers are devices designed to optimize how your home or business uses electricity. Here's a plain-English breakdown of what they do and how they work.",
    image: SITE_IMAGES.hero,
    sections: [
      {
        heading: 'Think of It as a Shock Absorber for Your Electrical Panel',
        paragraphs: [
          'Electricity arriving from the street grid is rarely as smooth as textbooks depict. Neighborhood aircons cycling on and off create split-second voltage drops and spikes hundreds of times per day.',
          'An AVDTECH Power Efficiency Enhancer sits in parallel with your electrical panel, acting as a local energy reservoir and magnetic filter. It smooths incoming power, clamps damaging surges, and buffers inductive motors.',
        ],
      },
      {
        heading: 'Three Core Layers Inside One Compact Enclosure',
        paragraphs: [
          '1) Electricity Stabilization Technology (EST) keeps line output smooth. 2) A+ Advantage Technology absorbs voltage spikes. 3) Magnetic filtration strips high-frequency dirty electricity from household wiring.',
        ],
      },
    ],
  },
  {
    slug: 'real-vs-reactive-power-explained',
    title: "Real Power vs. Reactive Power: What's the Difference?",
    category: 'Energy Basics',
    date: 'Sep 7, 2026',
    readTime: '5 min read',
    author: 'AVDTECH Engineering Desk',
    excerpt:
      'Understanding the difference between real and reactive power is key to grasping how efficiency enhancers can help. We break it down without the engineering jargon.',
    image: SITE_IMAGES.techEst,
    sections: [
      {
        heading: 'The Classic Coffee Cup Analogy',
        paragraphs: [
          'Imagine ordering a tall glass of iced coffee with foam on top. The liquid coffee you actually drink is Real Power (kW) — it cools your room, lights your desk, and runs your refrigerator.',
          'The foam is Reactive Power (kVAR). You need it for motors and transformers to build magnetic fields, yet it performs no direct work while still occupying space in your wiring. Together, liquid plus foam equals Apparent Power (kVA).',
        ],
      },
      {
        heading: 'Why Minimizing Unnecessary Reactive Flow Pays Off',
        paragraphs: [
          'By supplying reactive energy locally with a capacitor bank, your cables carry less total current for the exact same cooling and lighting output, keeping wiring cooler and breakers stable.',
        ],
      },
    ],
  },
  {
    slug: '5-signs-your-home-needs-power-stabilization',
    title: '5 Signs Your Home Needs Power Stabilization',
    category: 'Residential',
    date: 'Sep 4, 2026',
    readTime: '4 min read',
    author: 'SMART Power Living Advisory',
    excerpt:
      "Flickering lights, short-lived appliances, and unexplained breaker trips can all point to unstable power. Here's how to recognize the warning signs.",
    image: SITE_IMAGES.residential,
    sections: [
      {
        heading: 'Warning Signs Hiding in Plain Sight',
        paragraphs: [
          '1. Lights dim momentarily whenever your air conditioner or refrigerator compressor kicks on. 2. Smart TVs, Wi-Fi routers, or desktop computers randomly reboot during storm or peak-hour grid shifts. 3. Appliances run noticeably hot to the touch.',
          '4. Circuit breakers trip without an obvious overload. 5. Monthly electricity bills creep upward even when your household habits stay unchanged. Addressing voltage stability early protects expensive inverter boards from premature replacement.',
        ],
      },
    ],
  },
  {
    slug: 'how-power-efficiency-enhancers-help-small-businesses',
    title: 'How Power Efficiency Enhancers Help Small Businesses',
    category: 'Commercial',
    date: 'Sep 1, 2026',
    readTime: '6 min read',
    author: 'SMART Power Living Advisory',
    excerpt:
      "Shops, offices, and small facilities face unique power challenges. Here's how efficiency enhancers can reduce waste and protect commercial equipment.",
    image: SITE_IMAGES.commercial,
    sections: [
      {
        heading: 'Protecting Margin-Critical Equipment Around the Clock',
        paragraphs: [
          'For restaurants, convenience stores, laundry shops, and dental clinics, electricity is often the second-largest monthly overhead after rent. Worse, a single fried compressor or POS board can halt daily revenue.',
          'Installing a Commercial Package 1 & 2 stabilizes power across freezers, display chillers, HVAC units, and lighting circuits simultaneously — reducing unexpected repair bills while trimming monthly operating overhead.',
        ],
      },
    ],
  },
  {
    slug: 'understanding-surge-protection-more-than-power-strip',
    title: 'Understanding Surge Protection: More Than Just a Power Strip',
    category: 'Energy Basics',
    date: 'Aug 27, 2026',
    readTime: '5 min read',
    author: 'AVDTECH Engineering Desk',
    excerpt:
      'Surge protection is one of the most undervalued aspects of electrical safety. Learn the difference between point-of-use and whole-panel protection.',
    image: SITE_IMAGES.hero,
    sections: [
      {
        heading: 'Point-of-Use Strips vs. Whole-Panel Defense',
        paragraphs: [
          'Basic plug-in power strips only guard a few outlets and degrade silently after absorbing repeated micro-surges. Hardwired appliances like split-type air conditioners, water heaters, and built-in ovens remain completely exposed.',
          'Panel-level protection using A+ Advantage Technology defends the entire electrical distribution network, clamping transients from both external utility switching and internal heavy motor cycling.',
        ],
      },
    ],
  },
  {
    slug: 'power-factor-correction-what-it-is-and-why-it-matters',
    title: 'Power Factor Correction: What It Is and Why It Matters',
    category: 'Product Education',
    date: 'Aug 21, 2026',
    readTime: '7 min read',
    author: 'AVDTECH Team',
    excerpt:
      "Power factor correction is one of the core functions of an efficiency enhancer. Here's a clear explanation of what it does and who benefits most.",
    image: SITE_IMAGES.industrial,
    sections: [
      {
        heading: 'Closing the Gap Between Drawn Current and Productive Work',
        paragraphs: [
          'When industrial and commercial facilities operate with a power factor below 0.85, utilities often apply power factor surcharges because the grid must supply extra apparent power (kVA) to compensate.',
          'Power factor correction brings voltage and current waveforms back into alignment, freeing up transformer capacity, lowering conductor heat losses, and eliminating utility penalty charges.',
        ],
      },
    ],
  },
];

export const PRIVACY_SECTIONS = [
  {
    title: '1. Introduction',
    body: [
      'SMART Power Living ("we," "us," or "our") is the authorized distributor of AVDTECH International products. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or interact with us through our marketing channels. We respect your privacy and are committed to protecting your personal data.',
    ],
  },
  {
    title: '2. Information We Collect',
    body: [
      'Personal Information: Name, email address, phone number, company name, and location when you submit an inquiry form, request a brochure, or contact us via WhatsApp.',
      'Product Interest: The package or product you are interested in (Residential, Commercial, Industrial, or Business Opportunities).',
      'Technical Data: IP address, browser type, device information, and usage data collected through cookies and analytics tools.',
    ],
  },
  {
    title: '3. How We Use Your Information',
    body: [
      'We use the collected information to respond to your inquiries and provide product information, send brochures, spec sheets, and educational materials, process orders and coordinate with authorized distributors, improve our website, products, and customer service, send marketing communications (you may opt out at any time), and comply with legal obligations.',
    ],
  },
  {
    title: '4. Cookies and Tracking Technologies',
    body: [
      'We use cookies and similar tracking technologies to enhance your browsing experience, analyze website traffic, and serve relevant advertisements through platforms such as Facebook Ads and Google Ads. You can control cookies through your browser settings, but disabling them may affect website functionality.',
    ],
  },
  {
    title: '5. Sharing Your Information',
    body: [
      'We do not sell your personal information. We may share your data with authorized AVDTECH distributors and service providers who assist us in operating our website, conducting business, or servicing you — provided they agree to keep the information confidential. We may also disclose information when required by law.',
    ],
  },
  {
    title: '6. Data Security & Your Rights',
    body: [
      'We implement appropriate technical and organizational measures to protect your personal information from unauthorized access, alteration, disclosure, or destruction. You may request access to, correction of, or deletion of your personal data at any time by contacting our support team through the consultation inquiry form.',
    ],
  },
];

export const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: [
      'By accessing or using the SMART Power Living website, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any part of these terms, please do not use our website.',
    ],
  },
  {
    title: '2. About Us',
    body: [
      'SMART Power Living is the authorized distributor of AVDTECH International power efficiency products. We provide residential, commercial, and industrial power efficiency solutions designed to optimize electrical performance and improve energy efficiency.',
    ],
  },
  {
    title: '3. Product Information & Education',
    body: [
      'All content on this website, including product descriptions, specifications, videos, and blog articles, is provided for product education and awareness purposes only. We make no guarantees regarding specific energy savings, earnings, or results. Statements regarding reductions in electricity consumption are illustrative and may vary based on individual usage, environment, and installation conditions.',
    ],
  },
  {
    title: '4. No Get-Rich-Quick Guarantee',
    body: [
      'This website is not a get-rich-quick scheme and does not promise fixed financial returns. The results, case studies, and testimonials shared are not typical and are not a guarantee that you will achieve similar outcomes. Your results depend on factors unique to you, including your business, effort, market, and conditions beyond our control.',
    ],
  },
  {
    title: '5. Intellectual Property',
    body: [
      'All content on this website, including text, graphics, logos, images, and software, is the property of SMART Power Living or AVDTECH International and is protected by intellectual property laws. You may not reproduce, distribute, or create derivative works without prior written consent.',
    ],
  },
  {
    title: '6. Third-Party Trademarks',
    body: [
      'SMART Power Living is an independent company and is not affiliated with, endorsed by, or sponsored by Anthropic, Zoom, Google, Facebook, Meta, Xendit, GCash, Maya, or any other third-party platform mentioned on this site. All product names, logos, and brands referenced are the property of their respective owners.',
    ],
  },
  {
    title: '7. User Conduct',
    body: [
      'You agree not to use the website for any unlawful purpose, submit false, misleading, or fraudulent information through inquiry forms, or attempt to disrupt the availability or security of this website.',
    ],
  },
];
