export const DEFAULT_APP_DATA = {
  version: '1.2.0',
  brand: {
    name: 'Universall Energy Foundation',
    shortName: 'Universall Energy',
    tagline: 'Advanced Healing, Numerology & Holistic Sciences',
    since: 'Since 2006',
    founderName: 'Master Biswajit P Acharjee',
    founderTitle: 'Founder, Director & Reiki Grandmaster',
    founderBio:
      'With over 19 years of dedicated holistic practice, Master Biswajit P Acharjee has guided 8,000+ healing recipients across 40+ countries and certified 4,000+ practitioners worldwide in Shamballa Multidimensional Reiki, Usui & Holy Fire® Reiki, Numerology, Vastu Shastra, Meditation, and Traditional Yoga.',
    website: 'https://www.universallenergyfoundation.com',
    instagram: '@universall.healing23',
    logoUrl: '/logo-transparent.png',
    stats: [
      { label: 'Years of Practice', value: '19+' },
      { label: 'People Healed', value: '8,000+' },
      { label: 'Students Trained', value: '4,000+' },
      { label: 'Healing Modalities', value: '16' }
    ]
  },
  payments: {
    upiId: 'universallenergyhealing@okicici',
    upiPayeeName: 'Universall Energy Foundation',
    paypalMeUrl: 'https://www.paypal.me/universallenergyheal',
    razorpayLink: '',
    whatsappNumber: '916003512511',
    whatsappDisplay: '+91 60035 12511',
    consultationFeeInr: 899,
    consultationFeeUsd: 10,
    floodReliefWaiverEnabled: true,
    adminPin: '2806'
  },
  sevaDonation: {
    enabled: true,
    badge: 'Sacred Seva · Noble Deed Gift',
    stripText: 'Give with Love, Heal with Grace — Donate any amount for the needy & receive 1 Full Healing Session as our gift',
    stripCta: 'Donate & Receive Healing',
    modalTitle: 'Donate for the Needy & Receive Healing',
    modalSubtitle: 'Any amount from the heart · Includes 1 Full Healing Session Gift',
    headline: 'Your Kindness Heals Two Lives',
    description:
      'Support families and individuals in urgent need with any donation amount from your heart. As our deepest gratitude for your noble deed, Master Biswajit P Acharjee personally gifts you 1 Full Distance Healing Session (worth ₹899 / $10) completely FREE — for yourself or a loved one.',
    suggestedInr: [101, 251, 501, 1100, 2100],
    suggestedUsd: [5, 11, 21, 51, 108],
    defaultInr: 251,
    defaultUsd: 11,
    giftOptions: [
      "Master's Intuitive Choice (Best for Your Energy)",
      'Shamballa Multidimensional Reiki (Full Session)',
      'Usui Reiki Full Distance Healing',
      'Holy Fire® Reiki Purification Session',
      '7 Chakra Healing & Alignment',
      'Aura Cleansing & Negativity Clearing',
      'Emotional Peace & Relationship Healing'
    ]
  },
  referralBonus: {
    enabled: true,
    badge: 'New Year 2027 Bonus',
    headline: '1 Month Free Guided Meditation for Every 1 Referral',
    rewardValueText: 'Worth ₹499 / $14.99 per referral · Unlimited free months',
    description:
      'Keep our exact transparent fees — and earn free monthly practice together! For every 1 friend or family member who joins any Monthly Subscription through your referral, you receive 1 full month of Guided Live Meditation absolutely FREE.',
    steps: [
      'Share your personalized invite via WhatsApp or copy the message below.',
      'Your friend enters your Name or WhatsApp number in the "Referred By" box when subscribing.',
      'Once their monthly subscription is confirmed, Master Biswajit credits 1 Free Month of Guided Live Meditation to your membership — refer 3 friends, enjoy 3 months free!'
    ]
  },
  promos: [
    {
      id: 'promo-newyear-referral',
      badge: 'New Year 2027 Bonus',
      title: '1 Month Free Guided Meditation for Every 1 Referral',
      subtitle:
        'Invite a friend to join any Monthly Subscription (Meditation & Yoga, Pregnancy Yoga, or VIP) and earn 1 full month of Guided Live Meditation FREE — no limit on referrals.',
      active: true,
      appliesTo: 'referral'
    },
    {
      id: 'promo-l1',
      badge: 'New Offer',
      title: '20% Off All Level 1 Certifications This Month',
      subtitle:
        'Begin your certified practitioner journey in Shamballa Multidimensional Reiki, Usui Reiki, Holy Fire® Reiki, or Numerology.',
      active: true,
      discountPercent: 20,
      appliesTo: 'level1'
    },
    {
      id: 'promo-bundle',
      badge: 'Bundle Save',
      title: 'Enroll in Level 1 + Level 2 Together & Save ₹3,500 / $40',
      subtitle:
        'Combine any two progressive levels of the same modality in one enrollment with lifetime Master mentorship.',
      active: true,
      bundleSavingsInr: 3500,
      bundleSavingsUsd: 40,
      appliesTo: 'bundle'
    },
    {
      id: 'promo-relief',
      badge: 'Assam Flood Relief',
      title: 'First Consultation Fee Waived for Flood-Affected Families',
      subtitle:
        'Select the Assam Flood Relief Waiver inside the booking checkout for a ₹0 / $0 first healing consultation.',
      active: true,
      appliesTo: 'relief'
    }
  ],
  modalities: [
    {
      id: 'mod-01',
      code: '01',
      name: 'Shamballa Multidimensional Reiki',
      category: 'Featured Healing & 4-Level Certification',
      featured: true,
      shortDesc:
        'High-frequency multidimensional energy healing channeling 352 sacred symbols for deep emotional, karmic, and cellular restoration.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45–60 mins (Distance or Live)'
    },
    {
      id: 'mod-02',
      code: '02',
      name: 'Usui Reiki Healing',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Authentic traditional Usui Shiki Ryoho distance healing to dissolve stress, calm the nervous system, and restore sleep.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-03',
      code: '03',
      name: 'Traditional Yoga & Asana Practice',
      category: 'Practice & Certification',
      featured: false,
      shortDesc:
        'Mindful posture alignment, pranayama, mudra therapy, and personalized restorative sequences for daily vitality.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '60 mins'
    },
    {
      id: 'mod-04',
      code: '04',
      name: 'Mobile Numerology & Vibrational Alignment',
      category: 'Consultation & Certification',
      featured: true,
      shortDesc:
        'Precision analysis of your mobile number, name spelling, signature geometry, and date of birth to align prosperity and harmony.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins + Written Report'
    },
    {
      id: 'mod-05',
      code: '05',
      name: 'Sound Bath & Acoustic Healing',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Therapeutic resonance with Himalayan singing bowls and sacred overtones to clear energetic stagnation and mental fatigue.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-06',
      code: '06',
      name: 'Holy Fire® Reiki',
      category: 'Healing & Certification',
      featured: true,
      shortDesc:
        'Refined, deeply purifying Reiki energy that heals trauma gently while igniting clarity, peace, and spiritual guidance.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45–60 mins'
    },
    {
      id: 'mod-07',
      code: '07',
      name: 'Quantum Healing',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Consciousness-based energetic recalibration targeting root subconscious patterns and physical-emotional imbalances.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-08',
      code: '08',
      name: 'Kundalini Reiki',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Safe, grounded awakening and balancing of the core energy channels to increase vitality, resilience, and focus.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-09',
      code: '09',
      name: 'Violet Flame Reiki',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Transmutation of heavy emotional residue, grief, and recurring energetic blocks into lightness and forgiveness.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-10',
      code: '10',
      name: 'Angel Reiki',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Gentle, uplifting angelic frequency healing for protection, inner reassurance, and emotional comfort.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-11',
      code: '11',
      name: 'Crystal Reiki',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Targeted chakra therapy combining Reiki transmission with cleansed, programmed natural healing crystals.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-12',
      code: '12',
      name: 'Karuna Reiki',
      category: 'Healing & Certification',
      featured: false,
      shortDesc:
        'Compassionate high-vibration healing addressing deep-seated emotional wounds, anxiety, and self-sabotage.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-13',
      code: '13',
      name: '7 Chakra Healing & Live Attunement',
      category: 'Healing & Live Attunement',
      featured: false,
      shortDesc:
        'Complete Root-to-Crown chakra diagnostic, clearing, and live energetic alignment for physical and emotional harmony.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '60 mins'
    },
    {
      id: 'mod-14',
      code: '14',
      name: 'Vastu Shastra & Aura Cleansing',
      category: 'Spatial & Energy Consultation',
      featured: false,
      shortDesc:
        'Directional energy assessment for homes and offices combined with non-structural remedies and personal aura purification.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '60 mins'
    },
    {
      id: 'mod-15',
      code: '15',
      name: 'Relationship & Negativity Clearing',
      category: 'Consultation Based',
      featured: false,
      shortDesc:
        'Cord cutting, heart-chakra healing, and protective shielding for strained family, marital, or workplace bonds.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    },
    {
      id: 'mod-16',
      code: '16',
      name: 'Financial Abundance & Nadi Astrology',
      category: 'Consultation Based',
      featured: false,
      shortDesc:
        'Bhrigu Nandi Nadi & numerological wealth-block clearing to align career growth, business flow, and steady prosperity.',
      consultationInr: 899,
      consultationUsd: 10,
      sessionDuration: '45 mins'
    }
  ],
  courses: [
    {
      id: 'course-shamballa',
      title: 'Shamballa Multidimensional Reiki',
      badge: 'Flagship · 4-Level Certification',
      featured: true,
      summary:
        'Master the complete 4-level multidimensional Shamballa lineage with live personal attunements, comprehensive manuals, practitioner certification, and lifetime Master WhatsApp guidance.',
      includes: [
        'Live 1:1 / small-batch Zoom attunements with Master Biswajit',
        'Printed / PDF lineage manuals & 352 symbol activation guidance',
        'Internationally recognized Practitioner / Master Certificate',
        'Lifetime access to our Premium Student Support WhatsApp Group'
      ],
      levels: [
        { id: 'sh-l1', name: 'Level 1 — Foundation & Self-Healing', duration: '7 Days', inr: 9500, usd: 115, isLevel1: true },
        { id: 'sh-l2', name: 'Level 2 — Distance & Multidimensional Healing', duration: '10 Days', inr: 12500, usd: 150, isLevel1: false },
        { id: 'sh-l3', name: 'Level 3 — Master Healer Activation', duration: '14 Days', inr: 16500, usd: 195, isLevel1: false },
        { id: 'sh-l4', name: 'Level 4 — Master Teacher & Full 352 Symbols', duration: '21 Days', inr: 24000, usd: 285, isLevel1: false },
        { id: 'sh-all', name: 'Complete Levels 1–4 Grand Master Bundle (Save ₹10,500 / $125)', duration: '8 Weeks', inr: 52000, usd: 620, isBundle: true }
      ]
    },
    {
      id: 'course-usui',
      title: 'Usui Reiki Healing Certification',
      badge: 'Classic Lineage',
      featured: false,
      summary:
        'Step-by-step traditional Usui Reiki training from self-healing to opening your own global distance healing practice.',
      includes: [
        'Live attunements & sacred symbol training',
        'Structured PDF manuals & practice sheets',
        'Recognized Certificate + Lifetime WhatsApp support'
      ],
      levels: [
        { id: 'us-l1', name: 'Level 1 — Self & In-Person Healing', duration: '5 Days', inr: 9000, usd: 100, isLevel1: true },
        { id: 'us-l2', name: 'Level 2 — Distance Healing Practitioner', duration: '7 Days', inr: 11000, usd: 120, isLevel1: false },
        { id: 'us-b12', name: 'Level 1 + Level 2 Bundle (Save ₹3,500 / $40)', duration: '12 Days', inr: 16500, usd: 180, isBundle: true },
        { id: 'us-l3', name: 'Level 3 — Reiki Master & Teacher', duration: '21 Days', inr: 28000, usd: 300, isLevel1: false }
      ]
    },
    {
      id: 'course-holyfire',
      title: 'Holy Fire® Reiki Certification',
      badge: 'High Frequency',
      featured: true,
      summary:
        'Experience deeply purifying Holy Fire® placements and ignitions designed for modern holistic practitioners.',
      includes: [
        'Live Holy Fire® Placements & Ignitions',
        'Detailed practitioner manual & clinical ethics',
        'Certificate + Lifetime WhatsApp mentorship'
      ],
      levels: [
        { id: 'hf-l1', name: 'Level 1 — Holy Fire® Foundation', duration: '7 Days', inr: 13750, usd: 150, isLevel1: true },
        { id: 'hf-l2', name: 'Level 2 — Holy Fire® Practitioner', duration: '10 Days', inr: 18500, usd: 200, isLevel1: false },
        { id: 'hf-b12', name: 'Level 1 + Level 2 Bundle (Save ₹3,500 / $40)', duration: '17 Days', inr: 28750, usd: 310, isBundle: true },
        { id: 'hf-l3', name: 'Level 3 — Holy Fire® Master', duration: '21 Days', inr: 38000, usd: 420, isLevel1: false }
      ]
    },
    {
      id: 'course-karuna-kundalini',
      title: 'Karuna, Kundalini, Violet Flame & Angel Reiki',
      badge: 'Specialized Modalities',
      featured: false,
      summary:
        'Expand your healing toolkit with compassionate Karuna symbols, grounded Kundalini channels, Violet Flame transmutation, or Angelic frequencies.',
      includes: [
        'Choice of specialty lineage with live attunement',
        'Symbol charts, healing protocols & client scripts',
        'Certified Practitioner Diploma + Lifetime support'
      ],
      levels: [
        { id: 'sp-l1', name: 'Level 1 — Specialty Modality Practitioner', duration: '7 Days', inr: 10500, usd: 125, isLevel1: true },
        { id: 'sp-l2', name: 'Level 2 — Advanced Specialty Master', duration: '14 Days', inr: 16000, usd: 185, isLevel1: false }
      ]
    },
    {
      id: 'course-numerology',
      title: 'Mobile, Name & Signature Numerology',
      badge: 'High-Demand Career Skill',
      featured: true,
      summary:
        'Learn practical Chaldean & Lo Shu grid frameworks to deliver accurate mobile number, name correction, wristwatch, and signature consultations.',
      includes: [
        'Real client case studies & consultation templates',
        'Crystal & remedy pairing workbook',
        'Certified Numerologist Diploma + Lifetime support'
      ],
      levels: [
        { id: 'num-l1', name: 'Level 1 — Core & Mobile Numerology', duration: '10 Days', inr: 12000, usd: 145, isLevel1: true },
        { id: 'num-l2', name: 'Level 2 — Professional Name, Signature & Remedies', duration: '14 Days', inr: 19500, usd: 230, isLevel1: false }
      ]
    },
    {
      id: 'course-vastu-yoga',
      title: 'Vastu Shastra & Traditional Yoga Certification',
      badge: 'Holistic Sciences',
      featured: false,
      summary:
        'Master directional Vastu Shastra & copper-rod dowsing, or train in authentic Traditional Yoga, Pranayama, and Mudra therapy.',
      includes: [
        'Live practical workshops & blueprint case reviews',
        'Printable reference guides & sequence sheets',
        'Official Certification + Lifetime WhatsApp guidance'
      ],
      levels: [
        { id: 'vy-l1', name: 'Foundation Certification (Vastu OR Yoga)', duration: '14 Days', inr: 11500, usd: 135, isLevel1: true },
        { id: 'vy-l2', name: 'Practitioner Mastery (Vastu OR Yoga)', duration: '21 Days', inr: 21000, usd: 245, isLevel1: false }
      ]
    }
  ],
  subscriptions: [
    {
      id: 'sub-meditation-yoga',
      name: 'Guided Live Meditation & Yoga',
      badge: 'Most Popular · Daily Practice',
      highlighted: true,
      description:
        'Build a steady daily habit with live Zoom/Meet guided meditation, restorative yoga flows, 7-chakra balancing, and pranayama—designed for busy professionals worldwide.',
      monthlyInr: 499,
      monthlyUsd: 14.99,
      quarterlyInr: 1275,
      quarterlyUsd: 37.99,
      annualInr: 4499,
      annualUsd: 134.99,
      features: [
        'Live Guided Meditation & Gentle Yoga (5 days/week)',
        'Morning Prana Activation & Evening Deep Sleep sessions',
        'Full recorded library for any global timezone',
        'Weekly Q&A + WhatsApp daily reminder community'
      ]
    },
    {
      id: 'sub-pregnancy-yoga',
      name: 'Pregnancy Yoga & Garbh Sanskar',
      badge: 'Trimester-Safe Prenatal Care',
      highlighted: false,
      description:
        'Gentle, soothing prenatal yoga, safe breathing techniques, pelvic preparation, and Garbh Sanskar meditation curated across the 1st, 2nd, and 3rd trimesters.',
      monthlyInr: 1199,
      monthlyUsd: 24.99,
      quarterlyInr: 3099,
      quarterlyUsd: 64.99,
      annualInr: 9999,
      annualUsd: 219.99,
      features: [
        'Includes ALL Guided Live Meditation & Yoga benefits',
        'Trimester-filtered Pregnancy Yoga (1st, 2nd & 3rd Trimester)',
        'Garbh Sanskar affirmations & calming baby-bonding audio',
        'Live weekly gentle prenatal session with posture checks'
      ]
    },
    {
      id: 'sub-inner-circle',
      name: 'Sacred Inner Circle VIP',
      badge: 'All-Access Sanctuary',
      highlighted: false,
      description:
        'Complete access to Meditation, Yoga, and Pregnancy Wellness plus monthly live group energy clearing and exclusive discounts across all certified courses.',
      monthlyInr: 1999,
      monthlyUsd: 39.99,
      quarterlyInr: 5099,
      quarterlyUsd: 101.99,
      annualInr: 17999,
      annualUsd: 359.99,
      features: [
        'Full access to Guided Meditation, Yoga & Prenatal Library',
        '1 Monthly Live Group Full-Moon / New-Moon Energy Healing',
        '10% Member Discount on all 1:1 bookings & Level 1–4 courses',
        'Priority WhatsApp guidance from Master Biswajit'
      ]
    }
  ],
  liveClasses: [
    {
      id: 'live-1',
      title: 'Sunrise Prana & 7-Chakra Guided Meditation',
      dayTime: 'Mon – Fri · 6:30 AM IST (1:00 AM UTC)',
      tier: 'Guided Live Meditation & Yoga',
      meetingUrl: 'https://meet.google.com/',
      instructor: 'Master Biswajit P Acharjee'
    },
    {
      id: 'live-2',
      title: 'Restorative Evening Yoga & Stress Release',
      dayTime: 'Mon, Wed, Fri · 7:30 PM IST (2:00 PM UTC)',
      tier: 'Guided Live Meditation & Yoga',
      meetingUrl: 'https://meet.google.com/',
      instructor: 'Master Biswajit P Acharjee'
    },
    {
      id: 'live-3',
      title: 'Gentle Prenatal Yoga & Garbh Sanskar Circle',
      dayTime: 'Tue, Thu, Sat · 11:00 AM IST (5:30 AM UTC)',
      tier: 'Pregnancy Yoga & Garbh Sanskar',
      meetingUrl: 'https://meet.google.com/',
      instructor: 'Master Biswajit P Acharjee'
    },
    {
      id: 'live-4',
      title: 'Global Weekend Deep Stillness & Sound Bath',
      dayTime: 'Sunday · 8:00 PM IST (2:30 PM UTC / 9:30 AM EST)',
      tier: 'All Members',
      meetingUrl: 'https://meet.google.com/',
      instructor: 'Master Biswajit P Acharjee'
    }
  ],
  librarySessions: [
    {
      id: 'lib-1',
      title: '7-Chakra Cleansing & Golden Light Meditation',
      type: 'meditation',
      trimester: 'All',
      duration: '18 mins',
      level: 'Beginner Friendly',
      mediaUrl: '',
      description: 'Release mental noise and balance all seven energy centers before sleep or work.'
    },
    {
      id: 'lib-2',
      title: 'Nadi Shodhana & Bhramari Calming Pranayama',
      type: 'meditation',
      trimester: 'All',
      duration: '12 mins',
      level: 'All Levels',
      mediaUrl: '',
      description: 'Alternate nostril breathing and soothing humming breath to cool anxiety rapidly.'
    },
    {
      id: 'lib-3',
      title: 'Gentle Morning Spine & Joint Mobility Yoga',
      type: 'yoga',
      trimester: 'All',
      duration: '25 mins',
      level: 'All Levels',
      mediaUrl: '',
      description: 'Slow, mindful asana flow for posture support, neck tension, and steady energy.'
    },
    {
      id: 'lib-4',
      title: '1st Trimester Restorative Breath & Grounding',
      type: 'prenatal',
      trimester: '1st Trimester',
      duration: '15 mins',
      level: 'Doctor Cleared',
      mediaUrl: '',
      description: 'Nausea-soothing breathwork, gentle seated stretches, and Garbh Sanskar positive intention.'
    },
    {
      id: 'lib-5',
      title: '2nd Trimester Hip Opening & Lower Back Relief',
      type: 'prenatal',
      trimester: '2nd Trimester',
      duration: '22 mins',
      level: 'Doctor Cleared',
      mediaUrl: '',
      description: 'Supported Baddha Konasana, Cat-Cow variations, and deep relaxation for growing comfort.'
    },
    {
      id: 'lib-6',
      title: '3rd Trimester Pelvic Prep & Calm Labor Breathing',
      type: 'prenatal',
      trimester: '3rd Trimester',
      duration: '20 mins',
      level: 'Doctor Cleared',
      mediaUrl: '',
      description: 'Gentle side-lying relaxation, pelvic floor awareness, and rhythmic labor breath cadence.'
    }
  ]
};
