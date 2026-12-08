import React from 'react';

interface BrandMarkProps {
  size?: number;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 38 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wzsStudioGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#wzsStudioGrad)" />
      {/* Precision octagonal compass ring */}
      <polygon
        points="32,14 44.7,19.3 50,32 44.7,44.7 32,50 19.3,44.7 14,32 19.3,19.3"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="2"
        fill="none"
      />
      {/* Stylized "问" / Inquiry arc */}
      <path
        d="M23.5 25.5C23.5 20.8 27.3 17.5 32 17.5C36.7 17.5 40.5 20.6 40.5 24.8C40.5 28.4 37.8 30.6 34.4 32.2C32.7 33 32 34.1 32 36.2V38"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="45.5" r="3" fill="#F59E0B" />
    </svg>
  );
};
