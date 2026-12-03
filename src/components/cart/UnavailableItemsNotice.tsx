import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';

/** Names the cart lines the store says can no longer be bought and offers to drop them. Renders nothing otherwise. */
export const UnavailableItemsNotice: React.FC = () => {
  const { unavailableItems, removeUnavailableItems } = useCart();
  const { t, l } = useLanguage();

  if (unavailableItems.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      data-testid="unavailable-items"
      className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-900 space-y-2"
    >
      <p className="font-bold flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        {t('cart.unavailableTitle')}
      </p>
      <ul className="list-disc ps-5 space-y-0.5">
        {unavailableItems.map((item) => {
          const variant = item.shadeName ? l(item.shadeName) : item.size;
          return (
            <li key={item.id}>
              {l(item.productName)}
              {variant ? ` (${variant})` : ''}
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={removeUnavailableItems} className="font-bold underline">
        {t('cart.removeUnavailable')}
      </button>
    </div>
  );
};
