import React, { useEffect, useMemo, useState } from 'react';
import {
  Home,
  Sparkles,
  GraduationCap,
  Heart,
  Lock,
  Search,
  Calendar,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  ShieldAlert,
  Video,
  PlayCircle,
  Globe,
  Star,
  Clock,
  Gift,
  Share2,
  Copy,
  Check,
  HeartHandshake
} from 'lucide-react';
import BrandLogo from './components/BrandLogo';
import InstallBanner from './components/InstallBanner';
import MeditationTimer from './components/MeditationTimer';
import PaymentModal from './components/PaymentModal';
import AdminPanel from './components/AdminPanel';
import MemberAuthModal from './components/MemberAuthModal';
import { subscribeMemberProfile, logoutMemberAccount } from './services/memberAuth';
import { DEFAULT_APP_DATA } from './data/initialAppData';
import {
  subscribeAppData,
  persistAppData,
  createBookingRecord,
  subscribeCloudBookings,
  subscribeAuthUser
} from './services/cloudSync';
import { formatPrice, buildWhatsAppLink } from './services/paymentHelpers';

const FONT_SCALES = ['md', 'lg', 'xl'];
const OWNER_ADMIN_STORAGE_KEY = 'uef_owner_admin';

export default function App() {
  const [appData, setAppData] = useState(DEFAULT_APP_DATA);
  const [syncStatus, setSyncStatus] = useState({ mode: 'local', connected: false });
  const [activeTab, setActiveTab] = useState('home'); // home | healing | courses | sanctuary | admin
  const [currency, setCurrency] = useState(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return tz.includes('Calcutta') || tz.includes('Kolkata') || tz.includes('India') ? 'INR' : 'USD';
    } catch {
      return 'INR';
    }
  });
  const [fontScaleIdx, setFontScaleIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly'); // monthly | quarterly | annual
  const [trimesterFilter, setTrimesterFilter] = useState('All');
  const [prenatalCleared, setPrenatalCleared] = useState(() => {
    try {
      return localStorage.getItem('uef_prenatal_cleared') === 'true';
    } catch {
      return false;
    }
  });
  const [ownerAdminEnabled, setOwnerAdminEnabled] = useState(() => {
    try {
      if (typeof window === 'undefined') return false;
      const params = new URLSearchParams(window.location.search);
      if (params.get('owner') === '1') {
        localStorage.setItem(OWNER_ADMIN_STORAGE_KEY, 'true');
        params.delete('owner');
        const nextQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
        return true;
      }
      return localStorage.getItem(OWNER_ADMIN_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [referrerName, setReferrerName] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [memberProfile, setMemberProfile] = useState(null);
  const [memberAuthModal, setMemberAuthModal] = useState(null); // null | 'login' | 'signup'
  const isFounderEmail = firebaseUser?.email === 'biswajitwin1@gmail.com';
  const isActiveSubscriber = Boolean(memberProfile?.isSubscriber);

  const showAdminEntry = ownerAdminEnabled || isFounderEmail;

  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', FONT_SCALES[fontScaleIdx]);
  }, [fontScaleIdx]);

  useEffect(() => {
    if (!showAdminEntry && activeTab === 'admin') {
      setActiveTab('home');
    }
  }, [showAdminEntry, activeTab]);

  useEffect(() => {
    const unsubData = subscribeAppData(setAppData, setSyncStatus);
    const unsubAuth = subscribeAuthUser((u) => {
      setFirebaseUser(u);
      if (u) {
        setOwnerAdminEnabled(true);
        try {
          localStorage.setItem(OWNER_ADMIN_STORAGE_KEY, 'true');
        } catch {}
        setAdminUnlocked(true);
      }
    });
    return () => {
      unsubData?.();
      unsubAuth?.();
    };
  }, []);

  useEffect(() => {
    const unsub = subscribeCloudBookings(Boolean(firebaseUser), setBookings);
    return () => unsub?.();
  }, [firebaseUser]);
useEffect(() => {
    if (!firebaseUser) {
      setMemberProfile(null);
      return;
    }
    const unsub = subscribeMemberProfile(firebaseUser.uid, setMemberProfile);
    return () => unsub?.();
  }, [firebaseUser]);
  const activeLevel1Discount = useMemo(() => {
  const promo = appData.promos.find(
    (p) =>
      p.active &&
      (p.appliesTo === 'level1' ||
        /level\s*1/i.test(`${p.title || ''} ${p.badge || ''}`))
  );
  if (!promo) return 0;
  const match = String(promo.title || '').match(/(\d+(?:\.\d+)?)\s*%/);
  if (match) return parseFloat(match[1]);
  return Number(promo.discountPercent) || 0;
}, [appData.promos]);

  const filteredModalities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return appData.modalities;
    return appData.modalities.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.shortDesc.toLowerCase().includes(q)
    );
  }, [appData.modalities, searchQuery]);

  const handleSaveAppData = async (nextData) => {
    setAppData(nextData);
    return persistAppData(nextData);
  };

  const handleConfirmBooking = async (bookingPayload) => {
    const saved = await createBookingRecord(bookingPayload);
    setBookings((prev) => [saved, ...prev.filter((x) => x.id !== saved.id)]);
    return saved;
  };

  const openSubscriptionCheckout = (sub) => {
    let amountInr = sub.monthlyInr;
    let amountUsd = sub.monthlyUsd;
    let cycleLabel = 'Monthly Plan';
    if (billingCycle === 'quarterly') {
      amountInr = sub.quarterlyInr;
      amountUsd = sub.quarterlyUsd;
      cycleLabel = '3-Month Plan (Save ~15%)';
    } else if (billingCycle === 'annual') {
      amountInr = sub.annualInr;
      amountUsd = sub.annualUsd;
      cycleLabel = 'Annual Plan (Save ~25%)';
    }
    setCheckoutItem({
      type: 'membership',
      title: sub.name,
      subTitle: cycleLabel,
      amountInr,
      amountUsd
    });
  };

  const openDonationCheckout = () => {
    setCheckoutItem({
      type: 'donation',
      title: appData.sevaDonation?.modalTitle || 'Donate for the Needy & Receive Healing',
      subTitle:
        appData.sevaDonation?.modalSubtitle ||
        'Any amount from the heart · Includes 1 Full Healing Session Gift',
      amountInr: appData.sevaDonation?.defaultInr || 251,
      amountUsd: appData.sevaDonation?.defaultUsd || 11
    });
  };

  const directWhatsAppUrl = buildWhatsAppLink(appData.payments.whatsappNumber, [
    'Namaste Master Biswajit! I am reaching out from the Universall Energy Foundation App.'
  ]);

  const referralInviteMessage = useMemo(() => {
    const appUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : 'https://app.universallenergyfoundation.com';
    const refCode = memberProfile?.referralCode || '';
    const refTag = refCode
      ? `Use my referral code (${refCode}) when creating your account & subscribing!`
      : 'Mention my name in the "Referred By" field when subscribing!';
    return [
      'Namaste! Join me for daily Guided Live Meditation, Yoga & Pregnancy Wellness with Master Biswajit P Acharjee (Universall Energy Foundation).',
      'Plans start at ₹499/month (India) / $14.99/month (Global) with live Zoom/Meet sessions and recordings.',
      `New Year 2027 Bonus: ${refTag}`,
      `Open App: ${appUrl}${refCode ? `?ref=${refCode}` : ''}`
    ].join('\n\n');
  }, [memberProfile]);

  const referralWhatsAppShareUrl = `https://wa.me/?text=${encodeURIComponent(referralInviteMessage)}`;

  const bottomNavItems = useMemo(() => {
    const base = [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'healing', label: 'Healing', icon: Sparkles },
      { id: 'courses', label: 'Courses', icon: GraduationCap },
      { id: 'sanctuary', label: 'Meditation', icon: Heart }
    ];
    if (showAdminEntry) {
      base.push({ id: 'admin', label: 'Admin', icon: Lock });
    }
    return base;
  }, [showAdminEntry]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1F1926] pb-24">
      {/* STICKY LUMINOUS HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#EAE0CF] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <BrandLogo logoUrl={appData.brand.logoUrl} size={42} className="shrink-0" />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#4A235A] leading-none truncate">
                {appData.brand.name}
              </h1>
              <p className="mt-0.5 text-[11px] font-medium text-[#6E6478] truncate">
                {appData.brand.tagline}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Aa Accessibility Text Size Toggle */}
            <button
              onClick={() => setFontScaleIdx((i) => (i + 1) % FONT_SCALES.length)}
              title="Adjust text readability size"
              className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-bold text-[#342C3D] hover:border-[#4A235A]"
            >
              Aa{fontScaleIdx === 1 ? '+' : fontScaleIdx === 2 ? '++' : ''}
            </button>

            {/* INR / USD Switcher */}
            <div className="inline-flex rounded-xl bg-[#F3EEE4] p-0.5 text-xs font-bold">
              <button
                onClick={() => setCurrency('INR')}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  currency === 'INR' ? 'bg-[#4A235A] text-white shadow-xs' : 'text-[#433A4D]'
                }`}
              >
                ₹ INR
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  currency === 'USD' ? 'bg-[#4A235A] text-white shadow-xs' : 'text-[#433A4D]'
                }`}
              >
                $ USD
              </button>
            </div>

            {/* Founder Admin Lock (Visible only on owner device) */}
            {showAdminEntry && (
              <button
                onClick={() => setActiveTab('admin')}
                aria-label="Admin Mode"
                className={`rounded-xl border p-2 transition ${
                  activeTab === 'admin'
                    ? 'border-[#4A235A] bg-[#4A235A] text-white'
                    : 'border-[#DFD3C0] bg-[#FAF8F4] text-[#4A235A] hover:bg-[#F7F1FA]'
                }`}
              >
                <Lock className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* ALWAYS-VISIBLE SACRED SEVA BAR (VISIBLE ON EVERY PAGE) */}
        {appData.sevaDonation?.enabled !== false && (
          <div className="border-t border-[#EADBC2] bg-gradient-to-r from-[#FCF8EC] via-[#FFFDF8] to-[#F7F1FA]">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-2.5 px-4 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4A235A] text-[#EBD493] shadow-xs">
                  <HeartHandshake className="h-4 w-4" />
                </span>
                <p className="text-[11px] sm:text-xs font-semibold text-[#2E2438] leading-snug">
                  <span className="font-bold text-[#8E6418]">
                    {appData.sevaDonation?.headline || 'Your Kindness Heals Two Lives'}:
                  </span>{' '}
                  Donate any amount for the needy &amp; receive{' '}
                  <strong className="text-[#4A235A]">1 Full Healing Session FREE</strong> as our thank-you gift.
                </p>
              </div>
              <button
                onClick={openDonationCheckout}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B58222] to-[#9B6B16] px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-white shadow-sm hover:from-[#9B6B16] hover:to-[#7D5814] transition"
              >
                <Gift className="h-3.5 w-3.5" />
                <span>Donate</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-5xl px-4 pt-5">
        <InstallBanner logoUrl={appData.brand.logoUrl} />

        {/* ==================== HOME TAB ==================== */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Hero Sanctuary Card */}
            <section className="relative overflow-hidden rounded-3xl border border-[#E5D5B8] bg-gradient-to-br from-white via-[#FFFDF9] to-[#F7F1FA] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-1 space-y-4 text-center md:text-left">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EBD493] bg-[#FCF8EC] px-3.5 py-1 text-xs font-bold text-[#8E6418]">
                    <Sparkles className="h-3.5 w-3.5" /> {appData.brand.since} · Global Distance Healing &amp; Training
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#1F1926] leading-tight">
                    Energy returns to where it is welcomed again.
                  </h2>
                  <p className="text-sm sm:text-base text-[#433A4D] leading-relaxed">
                    Guided personally by <strong>{appData.brand.founderName}</strong> for clients across 40+ countries —
                    including <strong>Shamballa Multidimensional Reiki</strong>, Certified Courses, Guided Live Meditation, and Pregnancy Yoga.
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-1">
                    <button
                      onClick={() =>
                        setCheckoutItem({
                          type: 'healing',
                          title: 'Private Healing Consultation',
                          subTitle: 'Reviewed personally by Master Biswajit within 24 hrs',
                          amountInr: appData.payments.consultationFeeInr,
                          amountUsd: appData.payments.consultationFeeUsd
                        })
                      }
                      className="rounded-2xl bg-[#4A235A] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#3A1B47] transition"
                    >
                      Book Healing ({formatPrice(currency, appData.payments.consultationFeeInr, appData.payments.consultationFeeUsd)})
                    </button>
                    <button
                      onClick={() => setActiveTab('sanctuary')}
                      className="rounded-2xl border border-[#C5932C] bg-[#FCF8EC] px-5 py-3 text-sm font-bold text-[#7D5814] hover:bg-[#F6EBC9] transition"
                    >
                      Join Live Meditation &amp; Yoga
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center shrink-0">
                  <div className="flex h-36 w-36 sm:h-44 sm:w-44 items-center justify-center rounded-full border-2 border-[#EBD493] bg-white shadow-md p-4">
                    <BrandLogo logoUrl={appData.brand.logoUrl} size={132} />
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-[#4A235A]">
                    {appData.brand.founderName}
                  </p>
                  <p className="text-[11px] text-[#6E6478]">{appData.brand.founderTitle}</p>
                </div>
              </div>

              {/* Trust Stats */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[#EAE0CF] pt-5">
                {appData.brand.stats.map((st) => (
                  <div key={st.label} className="rounded-2xl bg-white/90 border border-[#EAE0CF] p-3 text-center">
                    <p className="font-display text-2xl font-bold text-[#4A235A]">{st.value}</p>
                    <p className="text-[11px] font-semibold text-[#5E5468]">{st.label}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Active Offers */}
            {appData.promos.some((p) => p.active) && (
              <section className="space-y-3">
                <h3 className="text-2xl font-bold text-[#1F1926]">Special Offers &amp; Community Care</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {appData.promos
                    .filter((p) => p.active)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="rounded-2xl border border-[#E5D5B8] bg-white p-4 shadow-xs flex flex-col justify-between gap-3"
                      >
                        <div>
                          <span className="inline-block rounded-full bg-[#FCF8EC] border border-[#EBD493] px-2.5 py-0.5 text-[11px] font-bold text-[#8E6418]">
                            {p.badge}
                          </span>
                          <h4 className="mt-2 text-lg font-bold text-[#1F1926] leading-snug">{p.title}</h4>
                          <p className="mt-1 text-xs text-[#594F63] leading-relaxed">{p.subtitle}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (p.appliesTo === 'referral') {
                              setActiveTab('sanctuary');
                              setTimeout(() => {
                                document
                                  .getElementById('new-year-referral-bonus')
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 120);
                            } else {
                              setActiveTab(p.appliesTo === 'relief' ? 'healing' : 'courses');
                            }
                          }}
                          className="text-left text-xs font-bold text-[#4A235A] hover:underline"
                        >
                          {p.appliesTo === 'referral' ? 'Share & Earn 1 Month Free →' : 'Explore Now →'}
                        </button>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* Quick Spotlight: Shamballa & Subscriptions */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-3xl border border-[#DBC0EA] bg-gradient-to-br from-[#F7F1FA] to-white p-5 space-y-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#4A235A] px-3 py-0.5 text-[11px] font-bold text-white">
                  <Star className="h-3 w-3" /> Flagship Lineage
                </span>
                <h3 className="text-2xl font-bold text-[#1F1926]">Shamballa Multidimensional Reiki</h3>
                <p className="text-xs text-[#433A4D] leading-relaxed">
                  Complete 4-Level Practitioner &amp; Master Teacher certification with live personal attunements, 352 sacred symbol activations, manuals, and lifetime WhatsApp support.
                </p>
                <button
                  onClick={() => setActiveTab('courses')}
                  className="rounded-xl bg-[#4A235A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#3A1B47]"
                >
                  View Shamballa Fees ({currency})
                </button>
              </div>

              <div className="rounded-3xl border border-[#E5D5B8] bg-gradient-to-br from-[#FCF8EC] to-white p-5 space-y-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#B58222] px-3 py-0.5 text-[11px] font-bold text-white">
                  <Heart className="h-3 w-3" /> Monthly Wellness Sanctuary
                </span>
                <h3 className="text-2xl font-bold text-[#1F1926]">Guided Live Meditation &amp; Pregnancy Yoga</h3>
                <p className="text-xs text-[#433A4D] leading-relaxed">
                  Join daily live guided meditation &amp; gentle yoga from{' '}
                  <strong>{formatPrice(currency, 499, 14.99)}/month</strong>, or trimester-safe Pregnancy Yoga &amp; Garbh Sanskar from{' '}
                  <strong>{formatPrice(currency, 1199, 24.99)}/month</strong>.
                </p>
                <button
                  onClick={() => setActiveTab('sanctuary')}
                  className="rounded-xl bg-[#B58222] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#966A19]"
                >
                  View Membership Plans
                </button>
              </div>
            </section>

            {/* About Founder + Direct WhatsApp */}
            <section className="rounded-3xl border border-[#E5D8C3] bg-white p-6 space-y-3">
              <h3 className="text-2xl font-bold text-[#1F1926]">About {appData.brand.founderName}</h3>
              <p className="text-sm text-[#433A4D] leading-relaxed">{appData.brand.founderBio}</p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1EBE5D]"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp Support ({appData.payments.whatsappDisplay})
                </a>
                <a
                  href={appData.brand.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-4 py-2.5 text-xs font-bold text-[#4A235A]"
                >
                  <Globe className="h-4 w-4" /> www.universallenergyfoundation.com
                </a>
              </div>
            </section>
          </div>
        )}

        {/* ==================== HEALING MODALITIES TAB ==================== */}
        {activeTab === 'healing' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-3xl font-bold text-[#1F1926]">16 Holistic Healing Modalities</h2>
                <p className="text-sm text-[#5E5468]">
                  Book distance healing or a personal consultation from anywhere in the world.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6478]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Reiki, Shamballa, Vastu..."
                  className="w-full rounded-xl border border-[#DFD3C0] bg-white pl-9 pr-3 py-2 text-sm focus:border-[#4A235A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredModalities.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-3xl border bg-white p-5 shadow-xs flex flex-col justify-between gap-4 transition hover:shadow-md ${
                    m.featured ? 'border-[#C5932C]' : 'border-[#E5D8C3]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#B58222]">
                        {m.code} · {m.category}
                      </span>
                      {m.featured && (
                        <span className="rounded-full bg-[#FCF8EC] border border-[#EBD493] px-2.5 py-0.5 text-[10px] font-bold text-[#8E6418]">
                          Featured
                        </span>
                      )}
                    </div>
                    <h3 className="text-2xl font-bold text-[#1F1926] leading-snug">{m.name}</h3>
                    <p className="text-xs sm:text-sm text-[#433A4D] leading-relaxed">{m.shortDesc}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-[#F0E8DA] pt-3.5">
                    <div>
                      <p className="text-[11px] font-semibold text-[#6E6478] flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {m.sessionDuration}
                      </p>
                      <p className="text-base font-bold text-[#4A235A]">
                        {formatPrice(currency, m.consultationInr, m.consultationUsd)}
                        <span className="ml-1 text-[11px] font-normal text-[#6E6478]">consultation</span>
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setCheckoutItem({
                          type: 'healing',
                          title: m.name,
                          subTitle: `${m.category} · ${m.sessionDuration}`,
                          amountInr: m.consultationInr,
                          amountUsd: m.consultationUsd
                        })
                      }
                      className="rounded-xl bg-[#4A235A] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#3A1B47]"
                    >
                      Book Session
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== CERTIFIED COURSES TAB ==================== */}
        {activeTab === 'courses' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-3xl font-bold text-[#1F1926]">Certified Practitioner Courses</h2>
              <p className="text-sm text-[#5E5468]">
                Live attunements, structured manuals, internationally recognized certificates, and lifetime WhatsApp support.
              </p>
              {activeLevel1Discount > 0 && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-[#EBD493] bg-[#FCF8EC] px-4 py-2 text-xs font-bold text-[#8E6418]">
                  <Sparkles className="h-4 w-4" />
                  {activeLevel1Discount}% Founding Discount auto-applied on all Level 1 certifications!
                </div>
              )}
            </div>

            <div className="space-y-5">
              {appData.courses.map((course) => (
                <div
                  key={course.id}
                  className={`rounded-3xl border bg-white p-5 sm:p-6 shadow-xs space-y-4 ${
                    course.featured ? 'border-[#C5932C]' : 'border-[#E5D8C3]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-[#F7F1FA] px-3 py-0.5 text-[11px] font-bold text-[#4A235A]">
                      {course.badge}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#1F1926]">{course.title}</h3>
                    <p className="text-sm text-[#433A4D] leading-relaxed">{course.summary}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {course.includes.map((inc, idx) => (
                      <p key={idx} className="flex items-start gap-2 text-xs text-[#433A4D]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                        <span>{inc}</span>
                      </p>
                    ))}
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {course.levels.map((lv) => {
                      const hasPromo = lv.isLevel1 && activeLevel1Discount > 0;
                      const finalInr = hasPromo
                        ? Math.round(lv.inr * (1 - activeLevel1Discount / 100))
                        : lv.inr;
                      const finalUsd = hasPromo
                        ? Math.round(lv.usd * (1 - activeLevel1Discount / 100))
                        : lv.usd;

                      return (
                        <div
                          key={lv.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                            lv.isBundle
                              ? 'border-[#EBD493] bg-[#FCF8EC]'
                              : 'border-[#EAE0CF] bg-[#FAF8F4]'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-bold text-[#1F1926]">{lv.name}</p>
                            <p className="text-xs text-[#6E6478]">
                              Duration: {lv.duration}
                              {hasPromo ? ` · ${activeLevel1Discount}% Off Applied` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              {hasPromo && (
                                <p className="text-[11px] line-through text-[#6E6478]">
                                  {formatPrice(currency, lv.inr, lv.usd)}
                                </p>
                              )}
                              <p className="text-base font-bold text-[#4A235A]">
                                {formatPrice(currency, finalInr, finalUsd)}
                              </p>
                            </div>
                            <button
                              onClick={() =>
                                setCheckoutItem({
                                  type: 'course',
                                  title: `${course.title}`,
                                  subTitle: `${lv.name} (${lv.duration})`,
                                  amountInr: finalInr,
                                  amountUsd: finalUsd
                                })
                              }
                              className="rounded-xl bg-[#4A235A] px-4 py-2 text-xs font-bold text-white hover:bg-[#3A1B47]"
                            >
                              Enroll
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== MEDITATION & PREGNANCY YOGA SANCTUARY ==================== */}
        {activeTab === 'sanctuary' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-3xl font-bold text-[#1F1926]">
                  Live Meditation, Yoga &amp; Pregnancy Sanctuary
                </h2>
                <p className="text-sm text-[#5E5468]">
                  Affordable monthly memberships tailored to India &amp; global practitioners.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[#DFD3C0] bg-white p-1 text-xs font-bold self-start">
                {[
                  ['monthly', 'Monthly'],
                  ['quarterly', '3 Months (-15%)'],
                  ['annual', 'Annual (-25%)']
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setBillingCycle(key)}
                    className={`rounded-lg px-3 py-1.5 transition ${
                      billingCycle === key ? 'bg-[#4A235A] text-white' : 'text-[#433A4D]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Subscription Tiers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {appData.subscriptions.map((sub) => {
                const inr =
                  billingCycle === 'quarterly'
                    ? sub.quarterlyInr
                    : billingCycle === 'annual'
                    ? sub.annualInr
                    : sub.monthlyInr;
                const usd =
                  billingCycle === 'quarterly'
                    ? sub.quarterlyUsd
                    : billingCycle === 'annual'
                    ? sub.annualUsd
                    : sub.monthlyUsd;
                const unit =
                  billingCycle === 'quarterly'
                    ? '/ 3 mos'
                    : billingCycle === 'annual'
                    ? '/ year'
                    : '/ month';

                return (
                  <div
                    key={sub.id}
                    className={`rounded-3xl border bg-white p-5 flex flex-col justify-between gap-4 shadow-xs ${
                      sub.highlighted
                        ? 'border-2 border-[#4A235A] ring-4 ring-[#F7F1FA]'
                        : 'border-[#E5D8C3]'
                    }`}
                  >
                    <div className="space-y-3">
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-bold ${
                          sub.highlighted
                            ? 'bg-[#4A235A] text-white'
                            : 'bg-[#FCF8EC] border border-[#EBD493] text-[#8E6418]'
                        }`}
                      >
                        {sub.badge}
                      </span>
                      <h3 className="text-2xl font-bold text-[#1F1926] leading-tight">{sub.name}</h3>
                      <div>
                        <span className="text-3xl font-bold text-[#4A235A]">
                          {formatPrice(currency, inr, usd)}
                        </span>
                        <span className="ml-1 text-xs font-semibold text-[#6E6478]">{unit}</span>
                      </div>
                      <p className="text-xs text-[#433A4D] leading-relaxed">{sub.description}</p>
                      <ul className="space-y-2 pt-1">
                        {sub.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-[#342C3D]">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {appData.referralBonus?.enabled !== false && (
                      <div className="rounded-xl border border-[#EBD493] bg-[#FCF8EC] px-3 py-2 text-[11px] font-semibold text-[#7D5814] flex items-center gap-1.5">
                        <Gift className="h-3.5 w-3.5 shrink-0 text-[#B58222]" />
                        <span>New Year Bonus: Refer 1 friend &rarr; Get 1 Month Guided Meditation FREE</span>
                      </div>
                    )}

                    <button
                      onClick={() => openSubscriptionCheckout(sub)}
                      className={`w-full rounded-2xl py-3 text-sm font-bold shadow-sm transition ${
                        sub.highlighted
                          ? 'bg-[#4A235A] text-white hover:bg-[#3A1B47]'
                          : 'bg-[#FCF8EC] border border-[#C5932C] text-[#7D5814] hover:bg-[#F6EBC9]'
                      }`}
                    >
                      Subscribe Now
                    </button>
                  </div>
                );
              })}
            </div>

            {/* New Year 2027 Referral Bonus Card */}
            {appData.referralBonus?.enabled !== false && (
              <section
                id="new-year-referral-bonus"
                className="rounded-3xl border-2 border-[#C5932C] bg-gradient-to-br from-[#FFFDF7] via-[#FCF8EC] to-[#F7F1FA] p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A235A] px-3 py-1 text-[11px] font-bold text-white">
                      <Gift className="h-3.5 w-3.5 text-[#EBD493]" />
                      {appData.referralBonus.badge}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#1F1926] leading-tight">
                      {appData.referralBonus.headline}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#433A4D] leading-relaxed">
                      {appData.referralBonus.description}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#EBD493] bg-white px-4 py-2.5 text-center shadow-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#8E6418]">
                      1 Referral =
                    </p>
                    <p className="font-display text-2xl font-bold text-[#4A235A]">1 Month Free</p>
                    <p className="text-[11px] font-semibold text-[#5E5468]">Guided Meditation</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {(appData.referralBonus.steps || []).map((st, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#EAE0CF] bg-white/95 p-3.5 flex items-start gap-2.5"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4A235A] text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <p className="text-xs text-[#342C3D] leading-relaxed">{st}</p>
                    </div>
                  ))}
                </div>

       {isActiveSubscriber ? (
                  <div className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-emerald-700">
                          Verified Subscriber: {memberProfile.fullName}
                        </p>
                        <p className="text-sm font-bold text-[#4A235A]">
                          Your Referral Code: <span className="font-mono">{memberProfile.referralCode}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={logoutMemberAccount}
                        className="rounded-lg border border-[#DFD3C0] px-3 py-1 text-xs font-bold text-[#433A4D] hover:bg-[#FAF8F4]"
                      >
                        Log Out
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={referralWhatsAppShareUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#1EBE5D] transition"
                      >
                        <Share2 className="h-4 w-4" /> Share on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(referralInviteMessage);
                            setCopiedInvite(true);
                            setTimeout(() => setCopiedInvite(false), 2400);
                          } catch {}
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#4A235A] bg-white px-4 py-2.5 text-xs font-bold text-[#4A235A] hover:bg-[#F7F1FA] transition"
                      >
                        {copiedInvite ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                        {copiedInvite ? 'Invite Copied!' : 'Copy Invite'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#EBD493] bg-white p-4 space-y-3 text-center">
                    <p className="text-sm font-bold text-[#1F1926]">
                      {firebaseUser && memberProfile
                        ? 'Your account is pending subscription activation.'
                        : 'Subscribe first to unlock your personal referral link & rewards.'}
                    </p>
                    <p className="text-xs text-[#594F63]">
                      {firebaseUser && memberProfile
                        ? 'Once your subscription payment is confirmed, your Refer button unlocks automatically.'
                        : 'Only active subscribers can refer friends. Subscribe to a wellness plan first, or log in to your subscriber account.'}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="rounded-xl bg-[#4A235A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#3A1B47]"
                      >
                        Subscribe Now
                      </button>
                      {!firebaseUser ? (
                        <button
                          type="button"
                          onClick={() => setMemberAuthModal('login')}
                          className="rounded-xl border border-[#4A235A] bg-white px-5 py-2.5 text-xs font-bold text-[#4A235A] hover:bg-[#F7F1FA]"
                        >
                          Member Login / Sign Up
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={logoutMemberAccount}
                          className="rounded-xl border border-[#DFD3C0] px-4 py-2.5 text-xs font-bold text-[#433A4D]"
                        >
                          Log Out
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Interactive Guided Breathing Companion */}
            <MeditationTimer />

            {/* Weekly Live Class Schedule */}
            <section className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-[#4A235A]" />
                <h3 className="text-2xl font-bold text-[#1F1926]">Weekly Live Class Schedule</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {appData.liveClasses.map((lc) => (
                  <div
                    key={lc.id}
                    className="rounded-2xl border border-[#EAE0CF] bg-[#FAF8F4] p-4 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <span className="text-[11px] font-bold text-[#B58222]">{lc.tier}</span>
                      <h4 className="text-base font-bold text-[#1F1926]">{lc.title}</h4>
                      <p className="text-xs text-[#594F63] mt-0.5 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" /> {lc.dayTime}
                      </p>
                    </div>
                   {lc.meetingUrl && (
                      isActiveSubscriber ? (
                        <a
                          href={lc.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A235A] hover:underline"
                        >
                          Join Live Room <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setMemberAuthModal('login')}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8E6418] hover:underline"
                        >
                          <Lock className="h-3.5 w-3.5" /> Subscribers Only · Login to Join
                        </button>
                      )
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Recorded Meditation & Pregnancy Yoga Library */}
            <section className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-bold text-[#1F1926]">
                    Meditation &amp; Pregnancy Yoga Library
                  </h3>
                  <p className="text-xs text-[#5E5468]">
                    Filter gentle prenatal classes safely by trimester.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['All', '1st Trimester', '2nd Trimester', '3rd Trimester'].map((tr) => (
                    <button
                      key={tr}
                      onClick={() => setTrimesterFilter(tr)}
                      className={`rounded-full px-3 py-1 text-xs font-bold border ${
                        trimesterFilter === tr
                          ? 'bg-[#4A235A] text-white border-[#4A235A]'
                          : 'bg-[#FAF8F4] text-[#433A4D] border-[#DFD3C0]'
                      }`}
                    >
                      {tr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Doctor Clearance Gate for Prenatal Yoga */}
              {!prenatalCleared && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-950 leading-relaxed">
                      <strong>Prenatal Safety Notice:</strong> Before practicing Pregnancy Yoga, please confirm you have clearance from your obstetrician/doctor and listen gently to your body at every stage.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setPrenatalCleared(true);
                      try {
                        localStorage.setItem('uef_prenatal_cleared', 'true');
                      } catch {}
                    }}
                    className="shrink-0 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-800"
                  >
                    I Confirm Doctor Clearance
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {appData.librarySessions
                  .filter((s) =>
                    trimesterFilter === 'All' ? true : s.trimester === trimesterFilter
                  )
                  .map((s) => {
                    const lockedPrenatal = s.type === 'prenatal' && !prenatalCleared;
                    return (
                      <div
                        key={s.id}
                        className={`rounded-2xl border border-[#EAE0CF] bg-[#FAF8F4] p-4 space-y-2 ${
                          lockedPrenatal ? 'opacity-65' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-white border border-[#DFD3C0] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#4A235A]">
                            {s.type === 'prenatal' ? s.trimester : s.type}
                          </span>
                          <span className="text-[11px] font-semibold text-[#6E6478]">{s.duration}</span>
                        </div>
                        <h4 className="text-base font-bold text-[#1F1926]">{s.title}</h4>
                        <p className="text-xs text-[#594F63]">{s.description}</p>
                        {s.mediaUrl && !lockedPrenatal ? (
                          <a
                            href={s.mediaUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A235A] hover:underline"
                          >
                            <PlayCircle className="h-4 w-4" /> Open Session
                          </a>
                        ) : (
                          <p className="text-[11px] font-semibold text-[#8E6418]">
                            {lockedPrenatal
                              ? 'Confirm doctor clearance above to unlock'
                              : 'Included with Active Membership — Live & Recorded'}
                          </p>
                        )}
                      </div>
                    );
                  })}
              </div>
            </section>
          </div>
        )}

        {/* ==================== ADMIN TAB ==================== */}
        {activeTab === 'admin' && showAdminEntry && (
          <AdminPanel
            appData={appData}
            onSaveAppData={handleSaveAppData}
            bookings={bookings}
            syncStatus={syncStatus}
            firebaseUser={firebaseUser}
            unlocked={adminUnlocked}
            onUnlock={() => setAdminUnlocked(true)}
            onLock={() => setAdminUnlocked(false)}
          />
        )}
      </main>

      {/* BOTTOM APP NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#EAE0CF] bg-white/95 backdrop-blur-md safe-bottom">
        <div
          className={`mx-auto grid max-w-2xl px-2 py-1.5 ${
            bottomNavItems.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
          }`}
        >
          {bottomNavItems.map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                onClick={() => {
                  setActiveTab(nav.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold transition ${
                  active ? 'text-[#4A235A] bg-[#F7F1FA]' : 'text-[#6E6478] hover:text-[#1F1926]'
                }`}
              >
                <Icon className="h-5 w-5 mb-0.5" />
                {nav.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* SMART DUAL CHECKOUT MODAL */}
      {checkoutItem && (
        <PaymentModal
          key={`${checkoutItem.type}-${checkoutItem.title}-${checkoutItem.subTitle || ''}`}
          item={checkoutItem}
          currency={currency}
          onCurrencyChange={setCurrency}
          payments={appData.payments}
          referralBonus={appData.referralBonus}
          sevaDonation={appData.sevaDonation}
          promos={appData.promos}
          onClose={() => setCheckoutItem(null)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}
      {memberAuthModal && (
        <MemberAuthModal
          initialMode={memberAuthModal}
          onClose={() => setMemberAuthModal(null)}
        />
      )}
    </div>
  );
}
