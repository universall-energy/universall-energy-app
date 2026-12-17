import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Download,
  ShieldCheck,
  MessageCircle,
  Smartphone,
  Globe,
  HeartHandshake,
  Gift,
  Sparkles
} from 'lucide-react';
import {
  buildUpiUri,
  generateUpiQrDataUrl,
  buildPayPalUrl,
  buildWhatsAppLink,
  formatPrice
} from '../services/paymentHelpers';

export default function PaymentModal({
  item,
  currency,
  onCurrencyChange,
  payments,
  referralBonus,
  sevaDonation,
  promos = [],
  onClose,
  onConfirmBooking
}) {
  const [step, setStep] = useState('details'); // 'details' | 'pay' | 'done'
  const [clientName, setClientName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [referredBy, setReferredBy] = useState('');
  const [customInr, setCustomInr] = useState(
    String(sevaDonation?.defaultInr || 251)
  );
  const [customUsd, setCustomUsd] = useState(
    String(sevaDonation?.defaultUsd || 11)
  );
  const [giftHealingChoice, setGiftHealingChoice] = useState(
    sevaDonation?.giftOptions?.[0] || "Master's Intuitive Choice (Best for Your Energy)"
  );
  const [giftRecipient, setGiftRecipient] = useState('');
  const [amountError, setAmountError] = useState('');
  const [applyFloodRelief, setApplyFloodRelief] = useState(false);
  const [paymentRef, setPaymentRef] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedField, setCopiedField] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);

  const timezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
    } catch {
      return 'Asia/Kolkata';
    }
  }, []);

  const orderRef = useMemo(() => `UEF${Date.now().toString().slice(-6)}`, []);

  const isDonation = item?.type === 'donation';
  // Automatically apply Active Level 1 promo percentage (reverts to actual price when Paused)
  const level1Promo = useMemo(() => {
    return (promos || []).find(
      (p) => p.active && (p.appliesTo === 'level1' || p.id === 'promo-l1')
    );
  }, [promos]);

  const discountPercent = useMemo(() => {
    if (!level1Promo || item?.type !== 'course') return 0;
    const isLevel1 =
      /level\s*1/i.test(item?.subTitle || '') || /level\s*1/i.test(item?.title || '');
    if (!isLevel1) return 0;
    if (Number(level1Promo.discountPercent) > 0) {
      return Number(level1Promo.discountPercent);
    }
    const match = (level1Promo.title || '').match(/(\d+(?:\.\d+)?)\s*%/);
    return match ? Number(match[1]) : 0;
  }, [level1Promo, item?.type, item?.title, item?.subTitle]);

  const baseInr = Number(item?.amountInr || 0);
  const baseUsd = Number(item?.amountUsd || 0);
  const discountedInr =
    discountPercent > 0 ? Math.round(baseInr * (1 - discountPercent / 100)) : baseInr;
  const discountedUsd =
    discountPercent > 0 ? Math.round(baseUsd * (1 - discountPercent / 100)) : baseUsd;

  const canUseFloodRelief = Boolean(
    payments.floodReliefWaiverEnabled && item?.type === 'healing'
  );
  const parsedCustomInr = Math.max(0, Number(customInr) || 0);
  const parsedCustomUsd = Math.max(0, Number(customUsd) || 0);
  const effectiveInr = isDonation
    ? parsedCustomInr
    : applyFloodRelief && canUseFloodRelief
    ? 0
    : discountedInr;
  const effectiveUsd = isDonation
    ? parsedCustomUsd
    : applyFloodRelief && canUseFloodRelief
    ? 0
    : discountedUsd;

  const upiUri = useMemo(() => {
    return buildUpiUri({
      upiId: payments.upiId,
      payeeName: payments.upiPayeeName,
      amountInr: effectiveInr,
      refId: orderRef,
      note: `UEF ${item?.title || 'Booking'}`
    });
  }, [payments.upiId, payments.upiPayeeName, effectiveInr, orderRef, item?.title]);

  const paypalUrl = useMemo(() => {
    return buildPayPalUrl(payments.paypalMeUrl, effectiveUsd);
  }, [payments.paypalMeUrl, effectiveUsd]);

  useEffect(() => {
    if (step !== 'pay' || currency !== 'INR' || isFree) return;
    let active = true;
    generateUpiQrDataUrl(upiUri)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [step, currency, isFree, upiUri]);

  if (!item) return null;

  const copyText = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `Universall-Energy-UPI-QR-${orderRef}.png`;
    link.click();
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    if (!clientName.trim() || !whatsapp.trim()) return;
    if (isDonation) {
      const chosenAmt = currency === 'INR' ? effectiveInr : effectiveUsd;
      if (!chosenAmt || chosenAmt < 1) {
        setAmountError(
          currency === 'INR'
            ? 'Please enter a donation amount of ₹1 or more.'
            : 'Please enter a donation amount of $1 or more.'
        );
        return;
      }
      setAmountError('');
    }
    if (isFree) {
      handleFinalConfirm('Assam Flood Relief Waiver');
    } else {
      setStep('pay');
    }
  };

  const handleFinalConfirm = async (overrideMethod) => {
    setSaving(true);
    try {
      const paymentMethod =
        overrideMethod ||
        (currency === 'INR' ? `UPI (${payments.upiId})` : `PayPal (${payments.paypalMeUrl})`);

      const payload = {
        id: orderRef,
        type: item.type,
        itemTitle: item.title,
        subTitle: item.subTitle || '',
        clientName: clientName.trim(),
        whatsapp: whatsapp.trim(),
        email: email.trim(),
        timezone,
        preferredSlot: preferredSlot.trim() || 'Flexible — Please suggest',
        notes: notes.trim(),
        referredBy: referredBy.trim(),
        giftHealingChoice: isDonation ? giftHealingChoice : '',
        giftRecipient: isDonation ? giftRecipient.trim() : '',
        currency,
        amountInr: effectiveInr,
        amountUsd: effectiveUsd,
        amountDisplay: isFree ? 'Fee Waived (₹0 / $0)' : formatPrice(currency, effectiveInr, effectiveUsd),
        paymentMethod,
        paymentRef: paymentRef.trim() || (isFree ? 'FLOOD-RELIEF-WAIVER' : 'Sent via WhatsApp Screenshot'),
        status: isFree ? 'Waiver Applied' : 'Pending Verification'
      };

      const saved = await onConfirmBooking(payload);
      setSavedRecord(saved || payload);
      setStep('done');
    } finally {
      setSaving(false);
    }
  };

  const whatsappUrl = buildWhatsAppLink(payments.whatsappNumber, [
    `Namaste Master Biswajit!`,
    isDonation
      ? `Sacred Seva Donation for the Needy — Universall Energy Foundation`
      : `New Booking / Enrollment — Universall Energy Foundation`,
    `Ref ID: ${orderRef}`,
    `Service: ${item.title}${item.subTitle ? ` (${item.subTitle})` : ''}`,
    `Name: ${clientName}`,
    `WhatsApp: ${whatsapp}`,
    email ? `Email: ${email}` : '',
    `Timezone: ${timezone}`,
    preferredSlot ? `Preferred Timing: ${preferredSlot}` : '',
    `${isDonation ? 'Donation Amount' : 'Amount'}: ${isFree ? 'Assam Flood Relief Waiver (Fee Waived)' : formatPrice(currency, effectiveInr, effectiveUsd)}`,
    isDonation ? `Complimentary Gift: 1 Full Healing Session — ${giftHealingChoice}` : '',
    isDonation && giftRecipient.trim() ? `Healing Session Recipient: ${giftRecipient.trim()}` : '',
    `Payment Method: ${isFree ? 'Relief Waiver' : currency === 'INR' ? 'UPI (' + payments.upiId + ')' : 'PayPal'}`,
    paymentRef ? `Transaction / UTR ID: ${paymentRef}` : 'Payment Screenshot attached below.',
    referredBy.trim() ? `Referred By (New Year 1-Month Free Meditation Bonus): ${referredBy.trim()}` : '',
    notes ? `Details / Prayer / Healing Intention: ${notes}` : ''
  ]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F1926]/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FAF8F4] border border-[#E5D8C3] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#EAE0CF] bg-white/95 backdrop-blur-sm px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B58222]">
              {step === 'details'
                ? isDonation
                  ? 'Step 1 of 2 · Choose Donation & Gift Healing'
                  : 'Step 1 of 2 · Your Details'
                : step === 'pay'
                ? isDonation
                  ? 'Step 2 of 2 · Complete Your Noble Donation'
                  : 'Step 2 of 2 · Complete Payment'
                : isDonation
                ? 'Thank You for Your Noble Deed'
                : 'Booking Recorded'}
            </p>
            <h3 className="text-xl font-bold text-[#1F1926] truncate">{item.title}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close checkout"
            className="rounded-xl p-2 text-[#5E5468] hover:bg-[#F3EEE4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {/* Summary Strip */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white border border-[#E8DFD1] p-3.5">
            <div>
              {item.subTitle && (
                <p className="text-xs font-semibold text-[#6E6478]">{item.subTitle}</p>
              )}
              <p className="text-lg font-bold text-[#4A235A]">
                {isFree
                  ? '₹0 / $0 (Fee Waived)'
                  : isDonation && (currency === 'INR' ? effectiveInr <= 0 : effectiveUsd <= 0)
                  ? 'Enter any amount below'
                  : formatPrice(currency, effectiveInr, effectiveUsd)}
                {isDonation && (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700 align-middle">
                    + 1 Full Healing Gift FREE
                  </span>
                )}
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-[#F3EEE4] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => onCurrencyChange('INR')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  currency === 'INR' ? 'bg-[#4A235A] text-white' : 'text-[#433A4D]'
                }`}
              >
                ₹ INR (UPI)
              </button>
              <button
                type="button"
                onClick={() => onCurrencyChange('USD')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  currency === 'USD' ? 'bg-[#4A235A] text-white' : 'text-[#433A4D]'
                }`}
              >
                $ USD (PayPal)
              </button>
            </div>
          </div>

          {/* STEP 1: CLIENT DETAILS */}
          {step === 'details' && (
            <form onSubmit={handleDetailsSubmit} className="space-y-3.5">
              {isDonation && (
                <div className="space-y-3.5">
                  {/* Heartfelt Seva Gratitude Box */}
                  <div className="rounded-2xl border border-[#EBD493] bg-gradient-to-br from-[#FFFDF7] via-[#FCF8EC] to-[#F7F1FA] p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#4A235A] text-[#EBD493]">
                        <HeartHandshake className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-[#8E6418]">
                          {sevaDonation?.badge || 'Sacred Seva · Noble Deed Gift'}
                        </p>
                        <h4 className="text-base font-bold text-[#1F1926]">
                          {sevaDonation?.headline || 'Your Kindness Heals Two Lives'}
                        </h4>
                      </div>
                    </div>
                    <p className="text-xs text-[#433A4D] leading-relaxed">
                      {sevaDonation?.description}
                    </p>
                  </div>

                  {/* Any Amount Picker */}
                  <div className="rounded-2xl border border-[#E5D8C3] bg-white p-4 space-y-2.5">
                    <label className="block text-xs font-bold text-[#342C3D]">
                      Choose or Enter Any Donation Amount ({currency === 'INR' ? '₹ INR' : '$ USD'}) *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(currency === 'INR'
                        ? sevaDonation?.suggestedInr || [101, 251, 501, 1100, 2100]
                        : sevaDonation?.suggestedUsd || [5, 11, 21, 51, 108]
                      ).map((amt) => {
                        const selected =
                          currency === 'INR'
                            ? Number(customInr) === amt
                            : Number(customUsd) === amt;
                        return (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => {
                              setAmountError('');
                              if (currency === 'INR') setCustomInr(String(amt));
                              else setCustomUsd(String(amt));
                            }}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                              selected
                                ? 'bg-[#4A235A] text-white border-[#4A235A] shadow-xs'
                                : 'bg-[#FAF8F4] text-[#342C3D] border-[#DFD3C0] hover:border-[#4A235A]'
                            }`}
                          >
                            {currency === 'INR' ? `₹${amt.toLocaleString('en-IN')}` : `$${amt}`}
                          </button>
                        );
                      })}
                    </div>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#4A235A]">
                        {currency === 'INR' ? '₹' : '$'}
                      </span>
                      <input
                        type="number"
                        min="1"
                        step={currency === 'INR' ? '1' : '0.01'}
                        required
                        value={currency === 'INR' ? customInr : customUsd}
                        onChange={(e) => {
                          setAmountError('');
                          if (currency === 'INR') setCustomInr(e.target.value);
                          else setCustomUsd(e.target.value);
                        }}
                        placeholder={
                          currency === 'INR'
                            ? 'Enter any amount in ₹ (e.g., 51, 501, 1500)'
                            : 'Enter any amount in $ (e.g., 5, 15, 50)'
                        }
                        className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] pl-8 pr-3.5 py-2.5 text-sm font-bold text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                      />
                    </div>
                    {amountError && (
                      <p className="text-xs font-bold text-red-600">{amountError}</p>
                    )}
                  </div>

                  {/* Complimentary 1 Full Healing Session Gift Selector */}
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <Sparkles className="h-4 w-4 text-emerald-700" />
                      Your Complimentary Thank-You Gift: 1 Full Healing Session (FREE)
                    </p>
                    <div>
                      <label className="block text-[11px] font-bold text-[#342C3D] mb-1">
                        Select Your Gifted Healing Session
                      </label>
                      <select
                        value={giftHealingChoice}
                        onChange={(e) => setGiftHealingChoice(e.target.value)}
                        className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                      >
                        {(sevaDonation?.giftOptions || [
                          "Master's Intuitive Choice (Best for Your Energy)",
                          'Shamballa Multidimensional Reiki (Full Session)',
                          'Usui Reiki Full Distance Healing',
                          '7 Chakra Healing & Alignment'
                        ]).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#342C3D] mb-1">
                        Healing Session For (Leave blank for yourself, or enter a loved one's name)
                      </label>
                      <input
                        type="text"
                        value={giftRecipient}
                        onChange={(e) => setGiftRecipient(e.target.value)}
                        placeholder="Myself (or Loved One's Full Name)"
                        className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-[#342C3D] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3.5 py-2.5 text-sm text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#342C3D] mb-1">
                    WhatsApp Number (with country code) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+91 98765 43210 / +1..."
                    className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3.5 py-2.5 text-sm text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#342C3D] mb-1">
                    Email (Optional for receipt)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3.5 py-2.5 text-sm text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#342C3D] mb-1">
                  Preferred Date / Time (Detected: {timezone})
                </label>
                <input
                  type="text"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  placeholder="e.g., Tomorrow 7:00 PM or Weekend Morning"
                  className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3.5 py-2.5 text-sm text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#342C3D] mb-1">
                  Share Your Issue, Trimester, or Goal
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Briefly describe what you need healing, course guidance, or meditation support for..."
                  className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3.5 py-2.5 text-sm text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                />
              </div>

              {(!isDonation && referralBonus?.enabled !== false) && (
                <div
                  className={`rounded-2xl border p-3.5 space-y-1.5 ${
                    item?.type === 'membership'
                      ? 'border-[#EBD493] bg-[#FCF8EC]'
                      : 'border-[#EAE0CF] bg-white'
                  }`}
                >
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[#7D5814]">
                    <Gift className="h-3.5 w-3.5 text-[#B58222]" />
                    Referred By (Optional — New Year 2027 Bonus)
                  </label>
                  <input
                    type="text"
                    value={referredBy}
                    onChange={(e) => setReferredBy(e.target.value)}
                    placeholder="Friend's Name or WhatsApp Number"
                    className="w-full rounded-xl border border-[#DFD3C0] bg-white px-3 py-2 text-sm text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                  />
                  <p className="text-[11px] text-[#594F63] leading-snug">
                    {item?.type === 'membership'
                      ? 'When you join a Monthly Subscription, the friend who referred you receives 1 Month of Guided Live Meditation FREE!'
                      : 'Let us know if a friend or student recommended Universall Energy Foundation.'}
                  </p>
                </div>
              )}

              {canUseFloodRelief && (
                <label className="flex items-start gap-2.5 rounded-2xl border border-[#E6D5B8] bg-[#FCF8EC] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyFloodRelief}
                    onChange={(e) => setApplyFloodRelief(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#4A235A]"
                  />
                  <span className="text-xs text-[#433A4D] leading-relaxed">
                    <strong className="text-[#8E6418] inline-flex items-center gap-1">
                      <HeartHandshake className="h-3.5 w-3.5" /> Assam Flood Relief Waiver:
                    </strong>{' '}
                    My family is affected by floods in Assam — waive the first consultation fee (₹0 / $0).
                  </span>
                </label>
              )}

              <button
                type="submit"
                className="w-full rounded-2xl bg-[#4A235A] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#3A1B47] transition"
              >
                {isFree
                  ? 'Confirm Free Relief Consultation'
                  : isDonation
                  ? currency === 'INR'
                    ? `Donate ${formatPrice('INR', effectiveInr, effectiveUsd)} via UPI & Claim Free Healing`
                    : `Donate ${formatPrice('USD', effectiveInr, effectiveUsd)} via PayPal & Claim Free Healing`
                  : currency === 'INR'
                  ? `Proceed to Pay ${formatPrice('INR', effectiveInr, effectiveUsd)} via UPI`
                  : `Proceed to Pay ${formatPrice('USD', effectiveInr, effectiveUsd)} via PayPal`}
              </button>
            </form>
          )}

          {/* STEP 2: SMART DUAL PAYMENT (INR UPI / USD PAYPAL) */}
          {step === 'pay' && (
            <div className="space-y-4">
              {currency === 'INR' ? (
                <div className="rounded-2xl border border-[#E5D8C3] bg-white p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-5 w-5 text-[#4A235A]" />
                      <h4 className="font-bold text-[#1F1926] text-base">
                        Pay via GPay, PhonePe, Paytm or Any UPI App
                      </h4>
                    </div>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      0% Fee
                    </span>
                  </div>

                  {/* Live Dynamic QR Code */}
                  <div className="flex flex-col items-center rounded-2xl bg-[#FAF8F4] border border-[#EAE0CF] p-4">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt="Dynamic UPI Payment QR Code"
                        className="h-52 w-52 rounded-xl bg-white p-2 shadow-sm border border-[#EAE0CF]"
                      />
                    ) : (
                      <div className="h-52 w-52 rounded-xl bg-white flex items-center justify-center text-xs text-[#6E6478]">
                        Generating UPI QR...
                      </div>
                    )}
                    <p className="mt-2.5 text-xs font-semibold text-[#433A4D] text-center">
                      Scan with Google Pay, PhonePe, Paytm or BHIM — exact amount{' '}
                      <strong className="text-[#4A235A]">
                        {formatPrice('INR', effectiveInr, effectiveUsd)}
                      </strong>{' '}
                      is pre-filled.
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      <a
                        href={upiUri}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#3A1B47]"
                      >
                        <Smartphone className="h-3.5 w-3.5" /> Open UPI App
                      </a>
                      {qrDataUrl && (
                        <button
                          type="button"
                          onClick={handleDownloadQr}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD3C0] bg-white px-3.5 py-2 text-xs font-bold text-[#342C3D] hover:bg-[#F3EEE4]"
                        >
                          <Download className="h-3.5 w-3.5" /> Save QR to Scan in App
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Copyable UPI ID + Exact Amount */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between rounded-xl border border-[#EAE0CF] bg-[#FAF8F4] px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase text-[#6E6478]">UPI ID</p>
                        <p className="text-xs font-bold text-[#1F1926] truncate">{payments.upiId}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(payments.upiId, 'upi')}
                        className="ml-2 shrink-0 rounded-lg bg-white border border-[#DFD3C0] p-1.5 text-[#4A235A]"
                      >
                        {copiedField === 'upi' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[#EAE0CF] bg-[#FAF8F4] px-3 py-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-[#6E6478]">Exact Amount</p>
                        <p className="text-xs font-bold text-[#4A235A]">
                          {formatPrice('INR', effectiveInr, effectiveUsd)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(String(effectiveInr), 'amt')}
                        className="ml-2 shrink-0 rounded-lg bg-white border border-[#DFD3C0] p-1.5 text-[#4A235A]"
                      >
                        {copiedField === 'amt' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  {payments.razorpayLink && (
                    <a
                      href={payments.razorpayLink}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#4A235A]/30 bg-[#F7F1FA] py-2.5 text-xs font-bold text-[#4A235A]"
                    >
                      Prefer Card / Netbanking? Pay via Razorpay <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E5D8C3] bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-[#4A235A]" />
                    <h4 className="font-bold text-[#1F1926] text-base">
                      Global Payment via PayPal (USD)
                    </h4>
                  </div>
                  <p className="text-xs text-[#594F63] leading-relaxed">
                    Tap the button below to pay{' '}
                    <strong className="text-[#1F1926]">
                      {formatPrice('USD', effectiveInr, effectiveUsd)}
                    </strong>{' '}
                    securely via PayPal (supports PayPal balance &amp; international Visa / Mastercard / Amex in 190+ countries).
                  </p>
                  <a
                    href={paypalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0070BA] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#005EA6] transition"
                  >
                    Pay {formatPrice('USD', effectiveInr, effectiveUsd)} via PayPal
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <p className="text-[11px] text-center text-[#6E6478] break-all">
                    Official PayPal Link: {paypalUrl}
                  </p>
                </div>
              )}

              {/* Step 2b: Enter UTR / Transaction ID & Confirm */}
              <div className="rounded-2xl border border-[#E5D8C3] bg-white p-4 space-y-3">
                <label className="block text-xs font-bold text-[#342C3D]">
                  After Paying — Enter {currency === 'INR' ? '12-Digit UPI UTR / Ref No.' : 'PayPal Transaction ID / Email'} (Optional)
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder={
                    currency === 'INR'
                      ? 'e.g., 435128901234 (or share screenshot on WhatsApp)'
                      : 'e.g., PayPal Receipt ID or Payer Email'
                  }
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1F1926] focus:border-[#4A235A] focus:outline-none"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className="rounded-xl border border-[#DFD3C0] bg-white px-4 py-3 text-xs font-bold text-[#433A4D]"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleFinalConfirm()}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A235A] py-3 text-sm font-bold text-white shadow-md hover:bg-[#3A1B47] disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {saving ? 'Recording Booking...' : 'I Have Paid — Confirm Booking'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: CONFIRMED + 1-TAP WHATSAPP */}
          {step === 'done' && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <h4 className="text-2xl font-bold text-[#1F1926]">
                  {isDonation ? 'Blessed Be Your Noble Deed!' : 'Booking Received!'}
                </h4>
                {isDonation && (
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#FCF8EC] border border-[#EBD493] px-3 py-1 text-[11px] font-bold text-[#8E6418]">
                    <Gift className="h-3.5 w-3.5 text-[#B58222]" />
                    Gift Unlocked: 1 Full Healing Session ({giftHealingChoice})
                  </p>
                )}
                <p className="mt-1 text-xs text-[#594F63]">
                  Reference ID: <strong className="text-[#4A235A]">{savedRecord?.id || orderRef}</strong>
                </p>
              </div>
              <p className="text-xs text-[#433A4D] leading-relaxed">
                Tap the WhatsApp button below to share your booking details and payment screenshot directly with{' '}
                <strong>Master Biswajit P Acharjee</strong> ({payments.whatsappDisplay}) for fast confirmation within 24 hours.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#1EBE5D] transition"
              >
                <MessageCircle className="h-5 w-5" />
                Send Confirmation on WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl border border-[#DFD3C0] py-2.5 text-xs font-bold text-[#433A4D] hover:bg-[#FAF8F4]"
              >
                Return to App
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
