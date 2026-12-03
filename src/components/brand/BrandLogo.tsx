import React, { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';
import { useLanguage } from '../../context/LanguageContext';

export type BrandLogoVariant = 'auto' | 'full' | 'compact' | 'icon';

export type BrandLogoProps = {
  /**
   * `full`: mark + wordmark + descriptor. `compact`: mark + one-line wordmark. `icon`: mark only.
   * `auto` (default) picks by viewport in CSS: icon < 360px, compact < 1024px, full above.
   */
  variant?: BrandLogoVariant;
  theme?: 'light' | 'dark';
  /** Plays the entrance once per browser session. Ignored under prefers-reduced-motion. */
  animated?: boolean;
  animationType?: 'butterfly-reveal' | 'none';
  className?: string;
};

const SESSION_KEY = 'drc:brand-intro';
const INTRO_MS = 1700;

// Module-level: survives remounts and router navigation even when sessionStorage is unavailable.
let introPlayed = false;

function claimIntro(): boolean {
  if (introPlayed) return false;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.sessionStorage.getItem(SESSION_KEY)) {
      introPlayed = true;
      return false;
    }
  } catch {
    // Storage blocked: fall back to the in-memory flag only.
  }
  return true;
}

function markIntroPlayed() {
  introPlayed = true;
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // ignore
  }
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'auto',
  theme = 'light',
  animated = false,
  animationType = 'butterfly-reveal',
  className = '',
}) => {
  const { t } = useLanguage();
  const [intro, setIntro] = useState(() => animated && animationType !== 'none' && claimIntro());

  useEffect(() => {
    if (!intro) return;
    markIntroPlayed();
    // The keyframes use fill-mode `backwards`, so ending the class changes nothing visually.
    const timer = window.setTimeout(() => setIntro(false), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, [intro]);

  return (
    <span
      className={`brand-logo ${className}`}
      data-variant={variant}
      data-theme={theme}
      data-intro={intro ? animationType : undefined}
    >
      <span className="sr-only">{t('brand.name')}</span>
      <BrandMark className="brand-logo__mark" />
      <span className="brand-logo__text" aria-hidden="true">
        {/* The Latin name is the brand in both languages and must never be bidi-reordered. */}
        <span className="brand-logo__name" dir="ltr" translate="no">
          Dr Cosmetics
        </span>
        <span className="brand-logo__sub">{t('brand.subtitle')}</span>
      </span>
    </span>
  );
};
