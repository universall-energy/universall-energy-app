import React, { useEffect, useState } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function InstallBanner({ logoUrl }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone || dismissed) return null;
  if (!deferredPrompt && !isIos) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else if (isIos) {
      setShowIosGuide((v) => !v);
    }
  };

  return (
    <div className="mb-5 rounded-2xl border border-[#E5D5B8] bg-gradient-to-r from-[#FFFDF9] via-[#FDF7EC] to-[#F7F1FA] p-3.5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-white border border-[#EADBC2] flex items-center justify-center shadow-xs">
            <BrandLogo logoUrl={logoUrl} size={36} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#1F1926] leading-snug">
              Install Universall Energy App
            </p>
            <p className="text-xs text-[#594F63] truncate">
              1-tap access to healing bookings, meditation &amp; live classes
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstall}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A235A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#3A1B47] transition"
          >
            {isIos ? <Smartphone className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            {isIos ? 'How to Install' : 'Install'}
          </button>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss install banner"
            className="rounded-lg p-1.5 text-[#6E6478] hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showIosGuide && isIos && (
        <div className="mt-3 rounded-xl bg-white/90 border border-[#E8DFD1] p-3 text-xs text-[#3A3144] space-y-1">
          <p className="font-semibold text-[#4A235A] flex items-center gap-1.5">
            <Share className="h-3.5 w-3.5" /> Add to iPhone Home Screen:
          </p>
          <p>1. Tap the <strong>Share</strong> icon at the bottom of Safari.</p>
          <p>2. Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</p>
        </div>
      )}
    </div>
  );
}
