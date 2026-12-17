import React, { useState } from 'react';
import { X, UserCheck, LogIn, UserPlus } from 'lucide-react';
import { registerMemberAccount, loginMemberAccount } from '../services/memberAuth';

export default function MemberAuthModal({ initialMode = 'login', defaultRef = '', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode); // login | signup
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referredBy, setReferredBy] = useState(defaultRef);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        const profile = await registerMemberAccount({ fullName, whatsapp, email, password, referredBy });
        onSuccess?.(profile);
      } else {
        const profile = await loginMemberAccount(email, password);
        onSuccess?.(profile);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-[#E5D8C3] bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F7F1FA] text-[#4A235A]">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-xl font-bold text-[#1F1926]">
                {mode === 'signup' ? 'Create Member Account' : 'Member Login'}
              </h3>
              <p className="text-xs text-[#6E6478]">
                Manage your subscription &amp; referral rewards
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-[#6E6478] hover:bg-[#FAF8F4]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-[#F3EEE4] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              mode === 'login' ? 'bg-[#4A235A] text-white' : 'text-[#433A4D]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" /> Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              mode === 'signup' ? 'bg-[#4A235A] text-white' : 'text-[#433A4D]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" /> Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="WhatsApp Number (with country code)"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={referredBy}
                onChange={(e) => setReferredBy(e.target.value)}
                placeholder="Referral Code (Optional, e.g., PRI-4821)"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
              />
            </>
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 characters)"
            className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
          />

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#4A235A] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#3A1B47] disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'signup' ? 'Create My Account' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
