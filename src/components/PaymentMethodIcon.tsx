import React from 'react';
import { PaymentIconKey } from '../types';

interface PaymentMethodIconProps {
  iconKey: PaymentIconKey;
  className?: string;
}

export const PaymentMethodIcon: React.FC<PaymentMethodIconProps> = ({
  iconKey,
  className = 'w-5 h-5',
}) => {
  switch (iconKey) {
    case 'cashier':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M7 7h5M15.5 7h1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M3 14.5L5.5 10h13L21 14.5V19a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 19v-4.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M8 14h8M10 17.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'instapay':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="4" stroke="#B68CFF" strokeWidth="1.8" />
          <path d="M13 7.5L8.5 13h3.2L11 16.5l4.5-5.5h-3.2L13 7.5z" fill="#B68CFF" stroke="#B68CFF" strokeWidth="0.6" strokeLinejoin="round" />
        </svg>
      );
    case 'bank':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 9.5L12 4l9 5.5H3z" stroke="#E8CE9A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M5.5 10v7.5M9.8 10v7.5M14.2 10v7.5M18.5 10v7.5" stroke="#E8CE9A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M3 20h18" stroke="#E8CE9A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'vodafone':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="#FF5E57" strokeWidth="1.8" fill="rgba(255,94,87,0.12)" />
          <path d="M13.8 7.5c-2.6.4-4.6 2.5-4.6 5.2 0 2.3 1.7 4 3.8 4 1.9 0 3.4-1.3 3.4-3.1 0-1.6-1.2-2.7-2.7-2.7-.8 0-1.5.3-2 .8.1-1.6.9-2.8 2.1-3.3V7.5z" fill="#FF5E57" />
        </svg>
      );
    case 'card':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M2.5 10h19M6.5 14.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
};
