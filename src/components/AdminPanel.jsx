import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Plus,
  Trash2,
  Save,
  Copy,
  Check,
  Upload,
  Cloud,
  HardDrive,
  Sparkles,
  LogOut,
  RotateCcw,
  RefreshCw,
  Edit3,
  Gift,
  HeartHandshake
} from 'lucide-react';
import { isFirebaseConfigured } from '../firebaseConfig';
import {
  signInAdminFirebase,
  signOutAdminFirebase,
  updateBookingStatus,
  deleteBookingRecord
} from '../services/cloudSync';
import { subscribeAllMembers, toggleMemberSubscription } from '../services/memberAuth';
import { DEFAULT_APP_DATA } from '../data/initialAppData';

const TABS = [
  { id: 'payments', label: 'Payments & Brand' },
  { id: 'modalities', label: '16 Modalities' },
  { id: 'courses', label: 'Courses & Fees' },
  { id: 'subscriptions', label: 'Memberships' },
  { id: 'subscribers', label: 'Subscribers' },
  { id: 'classes', label: 'Live & Library' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'ai-sync', label: 'AI Updates & Sync' }
];

export default function AdminPanel({
  appData,
  onSaveAppData,
  bookings,
  syncStatus,
  firebaseUser,
  unlocked,
  onUnlock,
  onLock
}) {
  const [pinInput, setPinInput] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('payments');
  const [savingMsg, setSavingMsg] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState('');

  // Quick Add Forms State
  const [newMod, setNewMod] = useState({
    name: '',
    category: 'Healing & Certification',
    shortDesc: '',
    consultationInr: 899,
    consultationUsd: 10,
    sessionDuration: '45 mins'
  });

  const [newCourse, setNewCourse] = useState({
    title: '',
    badge: 'Certified Training',
    summary: '',
    l1Name: 'Level 1 — Foundation',
    l1Inr: 9500,
    l1Usd: 115,
    l2Name: 'Level 2 — Practitioner',
    l2Inr: 12500,
    l2Usd: 150
  });

  const [newLiveClass, setNewLiveClass] = useState({
    title: '',
    dayTime: '',
    tier: 'Guided Live Meditation & Yoga',
    meetingUrl: 'https://meet.google.com/',
    instructor: 'Master Biswajit P Acharjee'
  });

  const [newLibSession, setNewLibSession] = useState({
    title: '',
    type: 'meditation',
    trimester: 'All',
    duration: '15 mins',
    level: 'All Levels',
    mediaUrl: '',
    description: ''
  });

  const [members, setMembers] = useState([]);
  const [promoDrafts, setPromoDrafts] = useState(appData.promos || []);

  useEffect(() => {
    setPromoDrafts(appData.promos || []);
  }, [appData.promos]);
  const [liveClassDrafts, setLiveClassDrafts] = useState(appData.liveClasses || []);

  useEffect(() => {
    setLiveClassDrafts(appData.liveClasses || []);
  }, [appData.liveClasses]);

  useEffect(() => {
    const unsub = subscribeAllMembers(Boolean(firebaseUser), setMembers);
    return () => unsub?.();
  }, [firebaseUser]);

  const notifySaved = async (nextData, label = 'Saved & Synced!') => {
    setSavingMsg('Saving...');
    try {
      const res = await onSaveAppData(nextData);
      setSavingMsg(res?.savedTo === 'cloud' ? `${label} (Live Globally)` : `${label} (Saved Locally)`);
    } catch (e) {
      setSavingMsg(`Save error: ${e.message}`);
    }
    setTimeout(() => setSavingMsg(''), 3200);
  };

  const handlePinUnlock = (e) => {
    e.preventDefault();
    const expected = appData.payments.adminPin || '2328';
    if (pinInput.trim() === String(expected)) {
      setAuthError('');
      setPinInput('');
      onUnlock();
    } else {
      setAuthError('Incorrect Admin PIN.');
    }
  };

  const handleFirebaseLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInAdminFirebase(email.trim(), password);
      onUnlock();
    } catch (err) {
      setAuthError(err.message || 'Could not sign in with Firebase Admin email.');
    }
  };

  const handleLogoFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const next = {
        ...appData,
        brand: { ...appData.brand, logoUrl: String(reader.result) }
      };
      notifySaved(next, 'Brand Logo Updated');
    };
    reader.readAsDataURL(file);
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-[#E5D8C3] bg-white p-6 shadow-sm space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F1FA] text-[#4A235A]">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold text-[#1F1926]">Founder Admin Mode</h2>
          <p className="text-xs text-[#5E5468]">
            Manage modalities, course fees, subscriptions, live Zoom/Meet links, UPI/PayPal details, and bookings.
          </p>
        </div>

        {isFirebaseConfigured ? (
          <form onSubmit={handleFirebaseLogin} className="space-y-3">
            <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 font-medium">
              Firebase Cloud Sync Active — Sign in with your Founder Email &amp; Password to publish live edits worldwide.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Founder Admin Email"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4A235A] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#3A1B47]"
            >
              Sign In to Cloud Admin
            </button>
          </form>
        ) : (
          <form onSubmit={handlePinUnlock} className="space-y-3">
            <p className="rounded-xl bg-[#FCF8EC] border border-[#EBD493] px-3 py-2 text-xs text-[#7D5814]">
              Local Mode active (connect Firebase in <code>src/firebaseConfig.js</code> for global sync).
            </p>
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Admin PIN"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-center text-base font-bold tracking-widest"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A235A] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#3A1B47]"
            >
              <Unlock className="h-4 w-4" /> Unlock Admin Panel
            </button>
          </form>
        )}

        {authError && (
          <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
            {authError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Admin Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E5D8C3] bg-white p-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F1FA] px-2.5 py-0.5 text-[11px] font-bold text-[#4A235A]">
              {syncStatus.mode === 'cloud' ? <Cloud className="h-3.5 w-3.5" /> : <HardDrive className="h-3.5 w-3.5" />}
              {syncStatus.mode === 'cloud' ? 'Live Cloud Sync (Firestore)' : 'Local Mode (Device Only)'}
            </span>
            {savingMsg && (
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                {savingMsg}
              </span>
            )}
          </div>
          <h2 className="mt-1 text-2xl font-bold text-[#1F1926]">Universall Energy Admin Console</h2>
          {firebaseUser?.email && (
            <p className="text-xs text-[#6E6478]">Signed in as {firebaseUser.email}</p>
          )}
        </div>
        <button
          onClick={async () => {
            if (firebaseUser) await signOutAdminFirebase();
            onLock();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2 text-xs font-bold text-[#433A4D] hover:bg-[#F3EEE4]"
        >
          <LogOut className="h-3.5 w-3.5" /> Lock Admin
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold border transition ${
              activeTab === t.id
                ? 'bg-[#4A235A] text-white border-[#4A235A]'
                : 'bg-white text-[#433A4D] border-[#E5D8C3] hover:border-[#4A235A]'
            }`}
          >
            {t.label}
            {t.id === 'bookings' && bookings.length > 0 ? ` (${bookings.length})` : ''}
          </button>
        ))}
      </div>

      {/* TAB 1: PAYMENTS, PROMOS & BRAND */}
      {activeTab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-3.5">
            <h3 className="text-xl font-bold text-[#1F1926]">Payment Accounts (India UPI + Global PayPal)</h3>
            <div>
              <label className="block text-xs font-bold text-[#433A4D] mb-1">India UPI ID (VPA)</label>
              <input
                type="text"
                value={appData.payments.upiId}
                onChange={(e) =>
                  onSaveAppData({
                    ...appData,
                    payments: { ...appData.payments, upiId: e.target.value }
                  })
                }
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#433A4D] mb-1">UPI Payee Display Name</label>
              <input
                type="text"
                value={appData.payments.upiPayeeName}
                onChange={(e) =>
                  onSaveAppData({
                    ...appData,
                    payments: { ...appData.payments, upiPayeeName: e.target.value }
                  })
                }
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#433A4D] mb-1">Global PayPal.Me Link (USD)</label>
              <input
                type="url"
                value={appData.payments.paypalMeUrl}
                onChange={(e) =>
                  onSaveAppData({
                    ...appData,
                    payments: { ...appData.payments, paypalMeUrl: e.target.value }
                  })
                }
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#433A4D] mb-1">
                Optional Razorpay Payment Page Link (for Cards / AutoPay later)
              </label>
              <input
                type="url"
                value={appData.payments.razorpayLink || ''}
                onChange={(e) =>
                  onSaveAppData({
                    ...appData,
                    payments: { ...appData.payments, razorpayLink: e.target.value }
                  })
                }
                placeholder="https://rzp.io/l/..."
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#433A4D] mb-1">WhatsApp Digits (with 91)</label>
                <input
                  type="text"
                  value={appData.payments.whatsappNumber}
                  onChange={(e) =>
                    onSaveAppData({
                      ...appData,
                      payments: { ...appData.payments, whatsappNumber: e.target.value }
                    })
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#433A4D] mb-1">Local Admin PIN</label>
                <input
                  type="text"
                  value={appData.payments.adminPin || '2328'}
                  onChange={(e) =>
                    onSaveAppData({
                      ...appData,
                      payments: { ...appData.payments, adminPin: e.target.value }
                    })
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              onClick={() => notifySaved(appData, 'Payment Settings Published')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#4A235A] px-4 py-2.5 text-xs font-bold text-white"
            >
              <Save className="h-4 w-4" /> Save &amp; Publish Payment Details
            </button>
          </div>

          <div className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-4">
            <h3 className="text-xl font-bold text-[#1F1926]">Promotional Banners &amp; Brand Logo</h3>
            <div className="space-y-2.5">
            {promoDrafts.map((p) => (
  <div
    key={p.id}
    className="rounded-2xl border border-[#EAE0CF] bg-[#FAF8F4] p-3 space-y-2.5"
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 space-y-2 min-w-0">
        <input
          type="text"
          value={p.badge}
          onChange={(e) =>
            setPromoDrafts((prev) =>
              prev.map((x) =>
                x.id === p.id ? { ...x, badge: e.target.value } : x
              )
            )
          }
          className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3 py-1.5 text-xs font-bold text-[#4A235A] focus:border-[#4A235A] focus:outline-none"
        />
        <input
          type="text"
          value={p.title}
          onChange={(e) =>
            setPromoDrafts((prev) =>
              prev.map((x) =>
                x.id === p.id ? { ...x, title: e.target.value } : x
              )
            )
          }
          className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
        />
      </div>
      <button
        onClick={() => {
          const nextPromos = promoDrafts.map((x) =>
            x.id === p.id ? { ...x, active: !x.active } : x
          );
          setPromoDrafts(nextPromos);
          notifySaved(
            { ...appData, promos: nextPromos },
            p.active ? 'Promo Paused' : 'Promo Activated'
          );
        }}
        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
          p.active
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-gray-200 text-gray-600'
        }`}
      >
        {p.active ? 'Active' : 'Paused'}
      </button>
    </div>
    <button
      onClick={() =>
        notifySaved(
          { ...appData, promos: promoDrafts },
          'Promo Offer Saved & Published'
        )
      }
      className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-3.5 py-1.5 text-[11px] font-bold text-white"
    >
      <Save className="h-3.5 w-3.5" /> Save Offer
    </button>
  </div>
))}
            </div>

            <div className="rounded-2xl border border-[#EBD493] bg-[#FCF8EC] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#7D5814] flex items-center gap-1.5">
                  <Gift className="h-4 w-4 text-[#B58222]" /> New Year Referral Bonus
                </p>
                <button
                  onClick={() => {
                    const nextEnabled = !(appData.referralBonus?.enabled !== false);
                    notifySaved(
                      {
                        ...appData,
                        referralBonus: {
                          ...appData.referralBonus,
                          enabled: nextEnabled
                        }
                      },
                      nextEnabled ? 'Referral Bonus Activated' : 'Referral Bonus Paused'
                    );
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    appData.referralBonus?.enabled !== false
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {appData.referralBonus?.enabled !== false ? 'Active' : 'Paused'}
                </button>
              </div>
              <input
                type="text"
                value={appData.referralBonus?.headline || ''}
                onChange={(e) =>
                  onSaveAppData({
                    ...appData,
                    referralBonus: { ...appData.referralBonus, headline: e.target.value }
                  })
                }
                placeholder="Referral Bonus Headline"
                className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F1926]"
              />
              <button
                onClick={() => notifySaved(appData, 'Referral Bonus Saved')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-3.5 py-1.5 text-[11px] font-bold text-white"
              >
                <Save className="h-3.5 w-3.5" /> Save Referral Text
              </button>
            </div>

            <div className="rounded-2xl border border-[#DBC0EA] bg-[#F7F1FA] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#4A235A] flex items-center gap-1.5">
                  <HeartHandshake className="h-4 w-4 text-[#B58222]" /> Donate for the Needy (All-Page Banner)
                </p>
                <button
                  onClick={() => {
                    const nextEnabled = !(appData.sevaDonation?.enabled !== false);
                    notifySaved(
                      {
                        ...appData,
                        sevaDonation: {
                          ...appData.sevaDonation,
                          enabled: nextEnabled
                        }
                      },
                      nextEnabled ? 'Donate Banner Activated' : 'Donate Banner Paused'
                    );
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    appData.sevaDonation?.enabled !== false
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {appData.sevaDonation?.enabled !== false ? 'Active' : 'Paused'}
                </button>
              </div>
              <input
                type="text"
                value={appData.sevaDonation?.headline || ''}
                onChange={(e) =>
                  onSaveAppData({
                    ...appData,
                    sevaDonation: { ...appData.sevaDonation, headline: e.target.value }
                  })
                }
                placeholder="Seva Donation Headline"
                className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1F1926]"
              />
              <button
                onClick={() => notifySaved(appData, 'Seva Donation Settings Saved')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-3.5 py-1.5 text-[11px] font-bold text-white"
              >
                <Save className="h-3.5 w-3.5" /> Save Seva Settings
              </button>
            </div>

            <div className="rounded-2xl border border-[#EAE0CF] bg-[#FAF8F4] p-3.5 space-y-2">
              <p className="text-xs font-bold text-[#1F1926]">Replace Brand Logo Anytime (Transparent PNG/SVG)</p>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#4A235A] bg-white px-3.5 py-2 text-xs font-bold text-[#4A235A] hover:bg-[#F7F1FA]">
                <Upload className="h-3.5 w-3.5" /> Upload New Logo
                <input type="file" accept="image/*" onChange={handleLogoFileUpload} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MODALITIES CRUD */}
      {activeTab === 'modalities' && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-3">
            <h3 className="text-xl font-bold text-[#1F1926] flex items-center gap-2">
              <Plus className="h-5 w-5 text-[#4A235A]" /> Add New Healing Modality
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newMod.name}
                onChange={(e) => setNewMod({ ...newMod, name: e.target.value })}
                placeholder="Modality Name (e.g., Lama Fera Healing)"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newMod.category}
                onChange={(e) => setNewMod({ ...newMod, category: e.target.value })}
                placeholder="Category"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={newMod.consultationInr}
                onChange={(e) => setNewMod({ ...newMod, consultationInr: Number(e.target.value) })}
                placeholder="INR Fee"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={newMod.consultationUsd}
                onChange={(e) => setNewMod({ ...newMod, consultationUsd: Number(e.target.value) })}
                placeholder="USD Fee"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={newMod.shortDesc}
              onChange={(e) => setNewMod({ ...newMod, shortDesc: e.target.value })}
              placeholder="Short description shown to clients..."
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
            />
            <button
              onClick={() => {
                if (!newMod.name.trim()) return;
                const code = String(appData.modalities.length + 1).padStart(2, '0');
                const entry = {
                  id: `mod-${Date.now()}`,
                  code,
                  featured: false,
                  ...newMod
                };
                notifySaved({ ...appData, modalities: [...appData.modalities, entry] }, 'Modality Added');
                setNewMod({
                  name: '',
                  category: 'Healing & Certification',
                  shortDesc: '',
                  consultationInr: 899,
                  consultationUsd: 10,
                  sessionDuration: '45 mins'
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-4 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add Modality
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {appData.modalities.map((m) => (
              <div key={m.id} className="rounded-2xl border border-[#E5D8C3] bg-white p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <input
                    type="text"
                    value={m.name}
                    onChange={(e) => {
                      const mods = appData.modalities.map((x) =>
                        x.id === m.id ? { ...x, name: e.target.value } : x
                      );
                      onSaveAppData({ ...appData, modalities: mods });
                    }}
                    className="font-bold text-sm text-[#1F1926] bg-transparent border-b border-transparent focus:border-[#4A235A] focus:outline-none w-full"
                  />
                  <button
                    onClick={() =>
                      notifySaved(
                        { ...appData, modalities: appData.modalities.filter((x) => x.id !== m.id) },
                        'Modality Deleted'
                      )
                    }
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[11px] text-[#6E6478]">
                    INR Fee
                    <input
                      type="number"
                      value={m.consultationInr}
                      onChange={(e) => {
                        const mods = appData.modalities.map((x) =>
                          x.id === m.id ? { ...x, consultationInr: Number(e.target.value) } : x
                        );
                        onSaveAppData({ ...appData, modalities: mods });
                      }}
                      className="mt-0.5 w-full rounded-lg border border-[#DFD3C0] px-2 py-1 text-xs text-[#1F1926]"
                    />
                  </label>
                  <label className="text-[11px] text-[#6E6478]">
                    USD Fee
                    <input
                      type="number"
                      value={m.consultationUsd}
                      onChange={(e) => {
                        const mods = appData.modalities.map((x) =>
                          x.id === m.id ? { ...x, consultationUsd: Number(e.target.value) } : x
                        );
                        onSaveAppData({ ...appData, modalities: mods });
                      }}
                      className="mt-0.5 w-full rounded-lg border border-[#DFD3C0] px-2 py-1 text-xs text-[#1F1926]"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => notifySaved(appData, 'All Modalities Synced')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4A235A] px-5 py-2.5 text-xs font-bold text-white"
          >
            <Save className="h-4 w-4" /> Publish Modality Edits
          </button>
        </div>
      )}

      {/* TAB 3: COURSES CRUD */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-3">
            <h3 className="text-xl font-bold text-[#1F1926]">Add New Certified Course</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                placeholder="Course Title"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newCourse.badge}
                onChange={(e) => setNewCourse({ ...newCourse, badge: e.target.value })}
                placeholder="Badge (e.g., Certified Practitioner)"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={newCourse.l1Inr}
                onChange={(e) => setNewCourse({ ...newCourse, l1Inr: Number(e.target.value) })}
                placeholder="Level 1 INR"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={newCourse.l1Usd}
                onChange={(e) => setNewCourse({ ...newCourse, l1Usd: Number(e.target.value) })}
                placeholder="Level 1 USD"
                className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={newCourse.summary}
              onChange={(e) => setNewCourse({ ...newCourse, summary: e.target.value })}
              placeholder="Course summary..."
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-sm"
            />
            <button
              onClick={() => {
                if (!newCourse.title.trim()) return;
                const entry = {
                  id: `course-${Date.now()}`,
                  title: newCourse.title.trim(),
                  badge: newCourse.badge.trim(),
                  featured: false,
                  summary: newCourse.summary.trim() || 'Live certified training with Master Biswajit.',
                  includes: ['Live Zoom training & attunement', 'PDF Manual', 'Certificate + Lifetime WhatsApp support'],
                  levels: [
                    { id: `l1-${Date.now()}`, name: newCourse.l1Name, duration: '7 Days', inr: newCourse.l1Inr, usd: newCourse.l1Usd, isLevel1: true },
                    { id: `l2-${Date.now()}`, name: newCourse.l2Name, duration: '14 Days', inr: newCourse.l2Inr, usd: newCourse.l2Usd, isLevel1: false }
                  ]
                };
                notifySaved({ ...appData, courses: [entry, ...appData.courses] }, 'Course Added');
                setNewCourse({ ...newCourse, title: '', summary: '' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-4 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add Course
            </button>
          </div>

          <div className="space-y-3">
            {appData.courses.map((c) => (
              <div key={c.id} className="rounded-2xl border border-[#E5D8C3] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold text-[#B58222]">{c.badge}</p>
                    <h4 className="text-lg font-bold text-[#1F1926]">{c.title}</h4>
                  </div>
                  <button
                    onClick={() =>
                      notifySaved(
                        { ...appData, courses: appData.courses.filter((x) => x.id !== c.id) },
                        'Course Deleted'
                      )
                    }
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {c.levels.map((lv) => (
                    <div key={lv.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl bg-[#FAF8F4] p-2.5">
                      <span className="text-xs font-semibold text-[#1F1926] self-center">{lv.name}</span>
                      <label className="text-[11px] text-[#6E6478]">
                        INR
                        <input
                          type="number"
                          value={lv.inr}
                          onChange={(e) => {
                            const courses = appData.courses.map((course) =>
                              course.id !== c.id
                                ? course
                                : {
                                    ...course,
                                    levels: course.levels.map((l) =>
                                      l.id === lv.id ? { ...l, inr: Number(e.target.value) } : l
                                    )
                                  }
                            );
                            onSaveAppData({ ...appData, courses });
                          }}
                          className="ml-2 w-24 rounded-lg border border-[#DFD3C0] bg-white px-2 py-1 text-xs font-bold"
                        />
                      </label>
                      <label className="text-[11px] text-[#6E6478]">
                        USD
                        <input
                          type="number"
                          value={lv.usd}
                          onChange={(e) => {
                            const courses = appData.courses.map((course) =>
                              course.id !== c.id
                                ? course
                                : {
                                    ...course,
                                    levels: course.levels.map((l) =>
                                      l.id === lv.id ? { ...l, usd: Number(e.target.value) } : l
                                    )
                                  }
                            );
                            onSaveAppData({ ...appData, courses });
                          }}
                          className="ml-2 w-24 rounded-lg border border-[#DFD3C0] bg-white px-2 py-1 text-xs font-bold"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => notifySaved(appData, 'Course Fees Published')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4A235A] px-5 py-2.5 text-xs font-bold text-white"
          >
            <Save className="h-4 w-4" /> Publish Course Price Updates
          </button>
        </div>
      )}

      {/* TAB 4: SUBSCRIPTIONS EDIT */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-4">
          {appData.subscriptions.map((sub) => (
            <div key={sub.id} className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xl font-bold text-[#1F1926] flex items-center gap-2">
                  <Edit3 className="h-4 w-4 text-[#B58222]" /> {sub.name}
                </h4>
                <span className="text-xs font-semibold text-[#6E6478]">{sub.badge}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                  ['monthlyInr', 'Monthly ₹'],
                  ['monthlyUsd', 'Monthly $'],
                  ['quarterlyInr', 'Quarterly ₹'],
                  ['quarterlyUsd', 'Quarterly $'],
                  ['annualInr', 'Annual ₹'],
                  ['annualUsd', 'Annual $']
                ].map(([field, label]) => (
                  <label key={field} className="text-[11px] font-bold text-[#5E5468]">
                    {label}
                    <input
                      type="number"
                      step="any"
                      value={sub[field]}
                      onChange={(e) => {
                        const subs = appData.subscriptions.map((x) =>
                          x.id === sub.id ? { ...x, [field]: Number(e.target.value) } : x
                        );
                        onSaveAppData({ ...appData, subscriptions: subs });
                      }}
                      className="mt-1 w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-2.5 py-1.5 text-sm font-bold text-[#1F1926]"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button
            onClick={() => notifySaved(appData, 'Subscription Tiers Published')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4A235A] px-5 py-2.5 text-xs font-bold text-white"
          >
            <Save className="h-4 w-4" /> Publish Subscription Updates
          </button>
        </div>
      )}

      {/* TAB 5: LIVE CLASSES & RECORDED LIBRARY */}
      {activeTab === 'classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-3">
            <h3 className="text-xl font-bold text-[#1F1926]">Live Zoom / Google Meet Schedule</h3>
            <div className="space-y-2">
              {liveClassDrafts.map((lc) => (
              <div key={lc.id} className="rounded-2xl border border-[#EAE0CF] bg-[#FAF8F4] p-3 space-y-2">
                <div className="flex justify-between gap-2">
                  <input
                    type="text"
                    value={lc.title || ''}
                    onChange={(e) =>
                      setLiveClassDrafts((prev) =>
                        prev.map((x) =>
                          x.id === lc.id ? { ...x, title: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Class Title"
                    className="flex-1 rounded-lg border border-[#DFD3C0] bg-white px-2.5 py-1 text-xs font-bold text-[#1F1926]"
                  />
                  <button
                    onClick={() =>
                      notifySaved(
                        { ...appData, liveClasses: appData.liveClasses.filter((x) => x.id !== lc.id) },
                        'Live Class Removed'
                      )
                    }
                    className="text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={lc.dayTime || ''}
                  onChange={(e) =>
                    setLiveClassDrafts((prev) =>
                      prev.map((x) =>
                        x.id === lc.id ? { ...x, dayTime: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Days & Time (e.g., Mon – Fri · 6:30 AM IST)"
                  className="w-full rounded-lg border border-[#DFD3C0] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  value={lc.meetingUrl || ''}
                  onChange={(e) =>
                    setLiveClassDrafts((prev) =>
                      prev.map((x) =>
                        x.id === lc.id ? { ...x, meetingUrl: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Paste Zoom / Google Meet URL"
                  className="w-full rounded-lg border border-[#DFD3C0] bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    notifySaved(
                      { ...appData, liveClasses: liveClassDrafts },
                      'Google Meet Link Updated'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  <Save className="h-3.5 w-3.5" /> Save Link
                </button>
              </div>
            ))}
            </div>
            <div className="pt-2 border-t border-[#EAE0CF] space-y-2">
              <p className="text-xs font-bold text-[#4A235A]">Add Live Class</p>
              <input
                type="text"
                value={newLiveClass.title}
                onChange={(e) => setNewLiveClass({ ...newLiveClass, title: e.target.value })}
                placeholder="Class Title"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newLiveClass.dayTime}
                onChange={(e) => setNewLiveClass({ ...newLiveClass, dayTime: e.target.value })}
                placeholder="Days & Time (e.g., Tue & Thu · 7:00 AM IST)"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-xs"
              />
              <input
                type="url"
                value={newLiveClass.meetingUrl}
                onChange={(e) => setNewLiveClass({ ...newLiveClass, meetingUrl: e.target.value })}
                placeholder="Zoom / Google Meet Link"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-xs"
              />
              <button
                onClick={() => {
                  if (!newLiveClass.title.trim()) return;
                  notifySaved(
                    {
                      ...appData,
                      liveClasses: [...appData.liveClasses, { id: `live-${Date.now()}`, ...newLiveClass }]
                    },
                    'Live Class Added'
                  );
                  setNewLiveClass({ ...newLiveClass, title: '', dayTime: '' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Add Live Class
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-3">
            <h3 className="text-xl font-bold text-[#1F1926]">Meditation &amp; Pregnancy Yoga Library</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {appData.librarySessions.map((s) => (
                <div key={s.id} className="flex items-start justify-between gap-2 rounded-2xl border border-[#EAE0CF] bg-[#FAF8F4] p-3">
                  <div>
                    <p className="text-xs font-bold text-[#1F1926]">{s.title}</p>
                    <p className="text-[11px] text-[#6E6478]">
                      {s.type.toUpperCase()} · {s.trimester} · {s.duration}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      notifySaved(
                        {
                          ...appData,
                          librarySessions: appData.librarySessions.filter((x) => x.id !== s.id)
                        },
                        'Session Deleted'
                      )
                    }
                    className="text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[#EAE0CF] space-y-2">
              <p className="text-xs font-bold text-[#4A235A]">Add Recorded Video / Audio Session</p>
              <input
                type="text"
                value={newLibSession.title}
                onChange={(e) => setNewLibSession({ ...newLibSession, title: e.target.value })}
                placeholder="Session Title"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newLibSession.type}
                  onChange={(e) => setNewLibSession({ ...newLibSession, type: e.target.value })}
                  className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                >
                  <option value="meditation">Meditation</option>
                  <option value="yoga">Yoga Practice</option>
                  <option value="prenatal">Pregnancy Yoga</option>
                </select>
                <select
                  value={newLibSession.trimester}
                  onChange={(e) => setNewLibSession({ ...newLibSession, trimester: e.target.value })}
                  className="rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-2.5 py-2 text-xs"
                >
                  <option value="All">All Trimesters / General</option>
                  <option value="1st Trimester">1st Trimester</option>
                  <option value="2nd Trimester">2nd Trimester</option>
                  <option value="3rd Trimester">3rd Trimester</option>
                </select>
              </div>
              <input
                type="url"
                value={newLibSession.mediaUrl}
                onChange={(e) => setNewLibSession({ ...newLibSession, mediaUrl: e.target.value })}
                placeholder="Unlisted YouTube / Google Drive / Bunny Video URL"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3 py-2 text-xs"
              />
              <button
                onClick={() => {
                  if (!newLibSession.title.trim()) return;
                  notifySaved(
                    {
                      ...appData,
                      librarySessions: [
                        { id: `lib-${Date.now()}`, ...newLibSession },
                        ...appData.librarySessions
                      ]
                    },
                    'Session Added'
                  );
                  setNewLibSession({ ...newLibSession, title: '', mediaUrl: '', description: '' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Add Session
              </button>
            </div>
          </div>
        </div>
      )}
{/* TAB: REGISTERED SUBSCRIBERS */}
      {activeTab === 'subscribers' && (
        <div className="space-y-3">
          {members.length === 0 ? (
            <div className="rounded-3xl border border-[#E5D8C3] bg-white p-8 text-center text-sm text-[#6E6478]">
              No customer accounts yet. Once customers sign up in the app, they appear here so you can activate their subscription &amp; referral link in 1 click.
            </div>
          ) : (
            members.map((m) => (
              <div
                key={m.uid}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5D8C3] bg-white p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-[#1F1926]">{m.fullName || 'Member'}</h4>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        m.isSubscriber
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {m.isSubscriber ? 'Active Subscriber' : 'Pending / Non-Subscriber'}
                    </span>
                  </div>
                  <p className="text-xs text-[#594F63]">{m.email} · {m.whatsapp}</p>
                  <p className="text-[11px] text-[#6E6478]">
                    Referral Code: <strong>{m.referralCode}</strong>
                    {m.referredBy ? ` · Referred by: ${m.referredBy}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => toggleMemberSubscription(m.uid, !m.isSubscriber, 'Monthly Wellness')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold text-white transition ${
                    m.isSubscriber
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {m.isSubscriber ? 'Deactivate' : 'Activate Subscriber'}
                </button>
              </div>
            ))
          )}
        </div>
      )}
      {/* TAB 6: INCOMING BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <div className="rounded-3xl border border-[#E5D8C3] bg-white p-8 text-center text-sm text-[#6E6478]">
              No bookings recorded yet. Every client booking or membership request will appear here automatically.
            </div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="rounded-2xl border border-[#E5D8C3] bg-white p-4 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-[#B58222]">{b.id}</span>
                    <h4 className="font-bold text-sm text-[#1F1926]">{b.itemTitle}</h4>
                    <p className="text-xs text-[#594F63]">
                      {b.clientName} · {b.whatsapp} · {b.amountDisplay}
                    </p>
                    <p className="text-[11px] text-[#6E6478]">
                      Ref: {b.paymentRef} · Slot: {b.preferredSlot} ({b.timezone})
                    </p>
                    {b.type === 'donation' && (
                      <p className="mt-1 inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                        <HeartHandshake className="h-3.5 w-3.5 text-emerald-700" />
                        Sacred Seva Donation · Gift: 1 Full Healing Session ({b.giftHealingChoice || "Master's Choice"}
                        {b.giftRecipient ? ` · For: ${b.giftRecipient}` : ''})
                      </p>
                    )}
                    {b.referredBy && (
                      <p className="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#FCF8EC] border border-[#EBD493] px-2.5 py-1 text-[11px] font-bold text-[#7D5814]">
                        <Gift className="h-3.5 w-3.5 text-[#B58222]" />
                        Referred by: {b.referredBy} — Credit 1 Month Free Guided Meditation
                      </p>
                    )}
                    {b.notes && <p className="mt-1 text-xs italic text-[#433A4D]">“{b.notes}”</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={b.status}
                      onChange={(e) => updateBookingStatus(b, e.target.value)}
                      className="rounded-lg border border-[#DFD3C0] bg-[#FAF8F4] px-2.5 py-1 text-xs font-bold"
                    >
                      <option>Pending Verification</option>
                      <option>Paid & Confirmed</option>
                      <option>Completed</option>
                      <option>Waiver Applied</option>
                      <option>Cancelled</option>
                    </select>
                    <button
                      onClick={() => deleteBookingRecord(b)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 7: AI UPDATES & LIVE SYNC BRIDGE */}
      {activeTab === 'ai-sync' && (
        <div className="rounded-3xl border border-[#E5D8C3] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#B58222]" />
            <h3 className="text-2xl font-bold text-[#1F1926]">AI Updates &amp; Live Sync Bridge</h3>
          </div>
          <p className="text-xs text-[#433A4D] leading-relaxed">
            Want to modify services, add new courses, launch festival offers, or update subscription plans in the future?
            Copy your live App JSON below, paste it in chat with your instructions, and paste the updated JSON back here to publish globally in 1 click.
            For layout or brand-new feature upgrades, upload the updated file I give you to GitHub and Cloudflare Pages auto-deploys in ~60 seconds.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(JSON.stringify(appData, null, 2));
                setCopiedJson(true);
                setTimeout(() => setCopiedJson(false), 2500);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-4 py-2.5 text-xs font-bold text-white"
            >
              {copiedJson ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedJson ? 'Copied Live App JSON!' : '1-Click Copy Live App JSON'}
            </button>
            <button
              onClick={() => notifySaved(DEFAULT_APP_DATA, 'Reset to Factory Defaults')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-4 py-2.5 text-xs font-bold text-[#433A4D]"
            >
              <RotateCcw className="h-4 w-4" /> Restore Default Catalog
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#342C3D]">
              Paste Updated JSON from AI Here &amp; Publish Live:
            </label>
            <textarea
              rows={6}
              value={importJsonText}
              onChange={(e) => {
                setImportJsonText(e.target.value);
                setImportError('');
              }}
              placeholder='Paste the updated JSON here...'
              className="w-full rounded-2xl border border-[#DFD3C0] bg-[#FAF8F4] p-3 font-mono text-xs"
            />
            {importError && <p className="text-xs font-bold text-red-600">{importError}</p>}
            <button
              onClick={() => {
                try {
                  const parsed = JSON.parse(importJsonText);
                  if (!parsed.brand || !parsed.modalities) {
                    setImportError('Invalid app JSON: missing brand or modalities fields.');
                    return;
                  }
                  notifySaved(parsed, 'AI Update Published Live!');
                  setImportJsonText('');
                } catch (err) {
                  setImportError(`Invalid JSON format: ${err.message}`);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <RefreshCw className="h-4 w-4" /> Apply &amp; Publish Live Update
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
