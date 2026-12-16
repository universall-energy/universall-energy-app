import React, { useState } from 'react';

export default function BrandLogo({ logoUrl = '/logo-transparent.png', size = 44, className = '' }) {
  const [imgError, setImgError] = useState(false);

  if (!imgError && logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="Universall Energy Foundation Logo"
        width={size}
        height={size}
        onError={() => setImgError(true)}
        style={{ width: size, height: size }}
        className={`object-contain select-none ${className}`}
      />
    );
  }

  // Crisp vector fallback matching the 7-Chakra Lotus figure
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-label="Universall Energy Foundation Logo"
    >
      <defs>
        <linearGradient id="chakraGrad" x1="60" y1="12" x2="60" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9B2CF3" />
          <stop offset="22%" stopColor="#2667FF" />
          <stop offset="40%" stopColor="#16C4D8" />
          <stop offset="56%" stopColor="#1BB55C" />
          <stop offset="72%" stopColor="#FACC15" />
          <stop offset="86%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <path d="M60 108C40 104 20 96 14 86C26 84 42 87 60 95C78 87 94 84 106 86C100 96 80 104 60 108Z" fill="#F8A5C2" />
      <path d="M60 112C48 106 34 101 26 92C39 92 50 96 60 102C70 96 81 92 94 92C86 101 72 106 60 112Z" fill="#F38FB4" />
      <path
        d="M60 14C57 22 55 27 42 36C38 44 42 54 48 64C49 71 46 76 34 78C26 79 25 89 35 91H85C95 89 94 79 86 78C74 76 71 71 72 64C78 54 82 44 78 36C65 27 63 22 60 14Z"
        fill="url(#chakraGrad)"
      />
      <circle cx="60" cy="31" r="4.3" fill="#C026D3" />
      <circle cx="60" cy="41" r="4.3" fill="#2563EB" />
      <circle cx="60" cy="51" r="4.3" fill="#06B6D4" />
      <circle cx="60" cy="61" r="4.3" fill="#16A34A" />
      <circle cx="60" cy="71" r="4.3" fill="#EAB308" />
      <circle cx="60" cy="80" r="4.1" fill="#F97316" />
      <circle cx="60" cy="88" r="3.9" fill="#DC2626" />
    </svg>
  );
}
