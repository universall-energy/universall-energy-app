import QRCode from 'qrcode';

/**
 * Build an NPCI-compliant UPI Deep Link URI
 * Example: upi://pay?pa=universallenergyhealing@okicici&pn=Universall%20Energy%20Foundation&am=899.00&cu=INR&tr=UEF12345&tn=UEF%20Booking
 */
export function buildUpiUri({ upiId, payeeName, amountInr, note, refId }) {
  const cleanVpa = (upiId || 'universallenergyhealing@okicici').trim();
  const cleanName = (payeeName || 'Universall Energy Foundation').trim();
  const numericAmount = Number(amountInr || 0);
  const params = new URLSearchParams();
  params.set('pa', cleanVpa);
  params.set('pn', cleanName);
  if (numericAmount > 0) {
    params.set('am', numericAmount.toFixed(2));
  }
  params.set('cu', 'INR');
  if (refId) {
    params.set('tr', refId.replace(/[^A-Za-z0-9]/g, '').slice(0, 25));
  }
  if (note) {
    params.set('tn', note.slice(0, 48));
  }
  return `upi://pay?${params.toString()}`;
}

/**
 * Generate a crisp high-contrast PNG Data URL for any UPI URI completely offline
 */
export async function generateUpiQrDataUrl(upiUri) {
  return QRCode.toDataURL(upiUri, {
    width: 340,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1F1926',
      light: '#FFFFFF'
    }
  });
}

/**
 * Build an exact-amount PayPal.Me checkout link in USD
 * Example: https://www.paypal.me/universallenergyheal/10USD
 */
export function buildPayPalUrl(baseUrl, amountUsd) {
  const cleanBase = (baseUrl || 'https://www.paypal.me/universallenergyheal')
    .trim()
    .replace(/\/+$/, '');
  const numeric = Number(amountUsd || 0);
  if (numeric <= 0) return cleanBase;
  const formatted = Number.isInteger(numeric) ? String(numeric) : numeric.toFixed(2);
  return `${cleanBase}/${formatted}USD`;
}

/**
 * Build a pre-filled WhatsApp confirmation link to Master Biswajit's support line
 */
export function buildWhatsAppLink(whatsappNumber, lines) {
  const digits = String(whatsappNumber || '916003512511').replace(/[^0-9]/g, '');
  const text = encodeURIComponent(lines.filter(Boolean).join('\n'));
  return `https://wa.me/${digits}?text=${text}`;
}

/**
 * Currency formatting helper
 */
export function formatPrice(currency, inr, usd) {
  if (currency === 'USD') {
    const val = Number(usd || 0);
    if (val === 0) return '$0';
    return `$${Number.isInteger(val) ? val.toLocaleString('en-US') : val.toFixed(2)}`;
  }
  const val = Number(inr || 0);
  if (val === 0) return '₹0';
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}
