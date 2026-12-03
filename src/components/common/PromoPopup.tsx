import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, Tag, X } from 'lucide-react';
import type { PromotionalBanner } from '../../types';
import { mediaUrl } from '../../api/config';
import { useLanguage } from '../../context/LanguageContext';

const SEEN_KEY = 'drc:promo-seen';

// Module-level so a router remount cannot reopen it even when sessionStorage is blocked.
const seenInMemory = new Set<string>();

function wasSeen(id: string): boolean {
  if (seenInMemory.has(id)) return true;
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === id;
  } catch {
    return false;
  }
}

function markSeen(id: string) {
  seenInMemory.add(id);
  try {
    window.sessionStorage.setItem(SEEN_KEY, id);
  } catch {
    // ignore
  }
}

interface PromoPopupProps {
  banner: PromotionalBanner;
  onShop: (category?: PromotionalBanner['ctaCategory']) => void;
}

/** First-visit promotion dialog: once per browser session per banner, closable with X, Escape or the backdrop. */
export const PromoPopup: React.FC<PromoPopupProps> = ({ banner, onShop }) => {
  const { t, l, language } = useLanguage();
  const [open, setOpen] = useState(() => !wasSeen(banner.id));
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    markSeen(banner.id);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const Arrow = language === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#2D1E2F]/60 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-popup-title"
        data-testid="promo-popup"
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-[#2D1E2F] text-white shadow-2xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label={t('toast.close')}
          data-testid="promo-popup-close"
          className="absolute end-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white transition hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-[#E8998D]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative h-36 sm:h-44">
          <img src={mediaUrl(banner.imageUrl)} alt="" className="h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2D1E2F] to-transparent" />
        </div>

        <div className="relative space-y-4 px-6 pb-7 pt-2 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8998D]/40 bg-[#E8998D]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F3D8D3]">
            <Sparkles className="h-3.5 w-3.5 text-[#E8998D]" />
            <span>{l(banner.badge)}</span>
          </div>

          <h2 id="promo-popup-title" className="font-serif text-3xl font-bold leading-tight text-[#FAF7F5]">
            {l(banner.title)}
          </h2>
          <p className="text-sm leading-relaxed text-[#E5D7D3]">{l(banner.subtitle)}</p>

          {banner.discountCode && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#E8998D]/60 bg-[#3B2332] px-3.5 py-2 text-xs text-[#FAF7F5]">
              <Tag className="h-4 w-4 text-[#E8998D]" />
              <span>
                {t('home.useCodePrefix')}{' '}
                <strong className="text-sm tracking-wider text-[#E8998D]">{banner.discountCode}</strong>{' '}
                {t('home.useCodeSuffix')}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              close();
              onShop(banner.ctaCategory ?? undefined);
            }}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E8998D] to-[#D48374] px-6 py-3.5 text-sm font-bold text-[#2D1E2F] shadow-lg transition hover:from-[#df8b7e] hover:to-[#c87667]"
          >
            <span>{l(banner.ctaText)}</span>
            <Arrow className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </button>
        </div>
      </section>
    </div>
  );
};
