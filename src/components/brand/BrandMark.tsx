import React from 'react';

/**
 * The Dr Cosmetics monogram: a plum disc, a high-contrast serif "D" drawn as paths (no font
 * dependency, so it matches the favicon and print) and a rose butterfly wing resting on the bowl.
 * Colours come from CSS variables set by `.brand-logo[data-theme]`; the fallbacks are the light theme.
 * Geometry is mirrored in /public/brand/*.svg and /public/favicon.svg.
 */
export const BrandMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false" data-brand="mark">
    <circle cx="24" cy="24" r="24" style={{ fill: 'var(--brand-disc, #3B2332)' }} />
    <path
      fillRule="evenodd"
      style={{ fill: 'var(--brand-letter, #F3D8D3)' }}
      d="M12 15h10.500c8.500 0 13 4.400 13 9.500S31 34 22.500 34H12V15Zm5.600 4.600v9.800h4.400c4.100 0 6.300-2 6.300-4.900s-2.200-4.900-6.300-4.900h-4.400Z"
    />
    <g className="brand-wing">
      <path fill="#E8998D" d="M30 14.500C31.200 9.200 36 6 41.500 7.200C42.400 12.600 39.200 17 33.200 17.700C31 17.900 29.700 16.900 30 14.500Z" />
      <path fill="#F3B8AE" d="M33.500 20.200C37 19.300 40.600 20.600 42 24C39.100 26.600 35.300 26.900 33 24.600C32.200 23.600 32.200 21.500 33.500 20.200Z" />
    </g>
  </svg>
);
