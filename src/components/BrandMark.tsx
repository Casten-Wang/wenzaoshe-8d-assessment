import React from 'react';

interface BrandMarkProps {
  size?: number;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 38 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="438 -18 496 496"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Frame the supplied symbol while keeping the original artwork intact. */}
      <image href="/images/wenzaoshe-logo.png" width="1280" height="720" />
    </svg>
  );
};
