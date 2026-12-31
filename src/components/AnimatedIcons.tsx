import React from 'react';
import { ProductCategory } from '../types';

interface IconProps {
  className?: string;
}

export const AnimatedFlameIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} anim-flame`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="hs-flame-outer" x1="12" y1="2" x2="12" y2="20" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F5DBA4" />
        <stop offset="0.55" stopColor="#D9B372" />
        <stop offset="1" stopColor="#9E1F22" />
      </linearGradient>
    </defs>
    <path
      d="M12.5 2.5C12.5 2.5 18 7 18 13C18 16.59 15.31 19.5 12 19.5C8.69 19.5 6 16.59 6 13C6 10.65 7.2 8.5 8.5 7.2C8.5 7.2 8.4 9.6 10.1 10.2C9.6 7.4 10.8 4.4 12.5 2.5Z"
      fill="url(#hs-flame-outer)"
    />
    <path
      d="M12.1 11.8C12.1 11.8 14.5 13.7 14.5 16C14.5 17.5 13.38 18.6 12 18.6C10.62 18.6 9.5 17.5 9.5 16C9.5 14.5 10.9 13.1 12.1 11.8Z"
      fill="#FAF3EC"
    />
  </svg>
);

/* Minimal luxury line/outline shopping cart SVG (bare in top bar — no box, no 3D bulk) */
export const AnimatedBagIcon: React.FC<IconProps & { bumpKey?: number }> = ({
  className = 'w-7 h-7',
  bumpKey = 0,
}) => (
  <svg
    key={bumpKey}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} ${bumpKey > 0 ? 'anim-bag-bump' : ''}`}
    aria-hidden="true"
  >
    <path
      d="M3 4.25H4.9C5.55 4.25 6.1 4.71 6.22 5.35L7.95 14.35C8.07 14.99 8.63 15.45 9.28 15.45H17.65C18.25 15.45 18.78 15.05 18.95 14.47L20.85 7.95C21.08 7.17 20.49 6.38 19.67 6.38H6.5"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.2 10.2H16.8"
      stroke="#D9B372"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.85"
    />
    <circle cx="9.6" cy="19.1" r="1.45" fill="currentColor" />
    <circle cx="17.2" cy="19.1" r="1.45" fill="currentColor" />
  </svg>
);

export const AnimatedHeartIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = 'w-4 h-4',
  filled = false,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill={filled ? '#E03B34' : 'none'}
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} ${filled ? 'anim-heart-pop' : ''}`}
    aria-hidden="true"
  >
    <path
      d="M12 20.4L10.7 19.2C5.8 14.8 2.5 11.8 2.5 8.2C2.5 5.2 4.8 3 7.7 3C9.4 3 11 3.8 12 5C13 3.8 14.6 3 16.3 3C19.2 3 21.5 5.2 21.5 8.2C21.5 11.8 18.2 14.8 13.3 19.2L12 20.4Z"
      stroke={filled ? '#E03B34' : 'currentColor'}
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

/* Clean, flat minimal animated line SVGs for Mobile Bottom Navigation (no 3D) */
export const NavHomeIcon: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'w-[22px] h-[22px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} ${active ? 'anim-nav-pop' : ''}`}
    aria-hidden="true"
  >
    <path
      d="M3.5 10.6L11.2 3.95C11.66 3.55 12.34 3.55 12.8 3.95L20.5 10.6"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.75 9.5V18.75C5.75 19.72 6.53 20.5 7.5 20.5H16.5C17.47 20.5 18.25 19.72 18.25 18.75V9.5"
      fill={active ? 'currentColor' : 'none'}
      fillOpacity={active ? 0.16 : 0}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 20.5V15.2C10 14.54 10.54 14 11.2 14H12.8C13.46 14 14 14.54 14 15.2V20.5"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NavOffersIcon: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'w-[22px] h-[22px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} ${active ? 'anim-nav-pop' : ''}`}
    aria-hidden="true"
  >
    <path
      d="M20.2 12.6L12.6 20.2C11.82 20.98 10.55 20.98 9.77 20.2L3.8 14.23C3.42 13.85 3.21 13.34 3.21 12.81V5.75C3.21 4.65 4.1 3.75 5.21 3.75H12.27C12.8 3.75 13.31 3.96 13.69 4.34L20.2 10.85C20.98 11.63 20.98 11.82 20.2 12.6Z"
      fill={active ? 'currentColor' : 'none'}
      fillOpacity={active ? 0.16 : 0}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="8.1" cy="8.6" r="1.35" fill="currentColor" />
    <path
      d="M11 14.5L14.5 11"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </svg>
);

export const NavFavoriteIcon: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'w-[22px] h-[22px]',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill={active ? 'currentColor' : 'none'}
    fillOpacity={active ? 0.22 : 0}
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} ${active ? 'anim-heart-pop' : ''}`}
    aria-hidden="true"
  >
    <path
      d="M12 20.2L10.65 18.97C5.86 14.63 2.7 11.76 2.7 8.24C2.7 5.36 4.96 3.1 7.84 3.1C9.46 3.1 11.02 3.86 12 5.05C12.98 3.86 14.54 3.1 16.16 3.1C19.04 3.1 21.3 5.36 21.3 8.24C21.3 11.76 18.14 14.63 13.35 18.98L12 20.2Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
  </svg>
);

/* Official-style Google G mark for external Google Reviews link */
export const GoogleGIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

/* Bare Animated SVG Icons for the 11 Egyptian Grill Categories (NO container box) */
export const CategoryFoodSvg: React.FC<{
  category: Exclude<ProductCategory, 'all'>;
  className?: string;
}> = ({ category, className = 'w-11 h-11' }) => {
  const dropCls = `${className} drop-shadow-[0_6px_8px_rgba(0,0,0,0.46)]`;

  switch (category) {
    case 'grills':
      /* المشويات — Charcoal kebab skewer over glowing embers */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="gr-meat" x1="12" y1="10" x2="36" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#B85328" />
              <stop offset="0.55" stopColor="#7C2912" />
              <stop offset="1" stopColor="#431309" />
            </linearGradient>
            <linearGradient id="gr-ember" x1="10" y1="36" x2="38" y2="41" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFBA5A" />
              <stop offset="0.5" stopColor="#E6522A" />
              <stop offset="1" stopColor="#8F1915" />
            </linearGradient>
          </defs>
          <ellipse cx="24" cy="42.5" rx="14" ry="2.5" fill="#000" fillOpacity="0.45" />
          {/* Glowing charcoal bed */}
          <path d="M10 38.5C14 35.5 34 35.5 38 38.5C35 41.2 13 41.2 10 38.5Z" fill="url(#gr-ember)" />
          {/* Diagonal steel skewer */}
          <path d="M9.5 34.5L39.5 8.5" stroke="#E8CE9A" strokeWidth="2.4" strokeLinecap="round" />
          {/* Skewer handle ring */}
          <circle cx="8.8" cy="35.1" r="2.1" stroke="#D9B372" strokeWidth="1.6" />
          {/* Grilled kebab chunks */}
          <rect x="13" y="21.5" width="9.5" height="6.2" rx="3" transform="rotate(-41 13 21.5)" fill="url(#gr-meat)" stroke="#D9B372" strokeWidth="0.6" strokeOpacity="0.35" />
          <rect x="20.2" y="15.2" width="9.5" height="6.2" rx="3" transform="rotate(-41 20.2 15.2)" fill="url(#gr-meat)" stroke="#D9B372" strokeWidth="0.6" strokeOpacity="0.35" />
          <rect x="27.5" y="9.2" width="8.5" height="5.8" rx="2.9" transform="rotate(-41 27.5 9.2)" fill="#C9642A" />
          {/* Flame sparks */}
          <path d="M19 35.5C18.5 33 20.5 31.8 20.2 29.5" stroke="#FFD27D" strokeWidth="1.6" strokeLinecap="round" className="anim-steam-1" />
          <path d="M29.5 35C29 32.8 31 31.6 30.6 29.2" stroke="#FF8D4E" strokeWidth="1.5" strokeLinecap="round" className="anim-steam-2" />
        </svg>
      );

    case 'meals':
      /* الوجبات — Divided royal combo meal box with rice, grilled kofta & dip */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="ml-tray" x1="6" y1="14" x2="42" y2="38" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4A1418" />
              <stop offset="1" stopColor="#24080A" />
            </linearGradient>
            <linearGradient id="ml-rim" x1="6" y1="14" x2="42" y2="36" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F2D7A0" />
              <stop offset="1" stopColor="#A87F3D" />
            </linearGradient>
          </defs>
          <ellipse cx="24" cy="41.5" rx="16.5" ry="2.6" fill="#000" fillOpacity="0.45" />
          {/* Outer royal meal box */}
          <rect x="6" y="13.5" width="36" height="25" rx="5.5" fill="url(#ml-tray)" stroke="url(#ml-rim)" strokeWidth="2" />
          {/* Dividers */}
          <path d="M23 15V37M23 25.5H40.5" stroke="#D9B372" strokeWidth="1.4" strokeOpacity="0.55" />
          {/* Grilled kofta fingers on right half */}
          <rect x="9.5" y="18" width="10.2" height="3.6" rx="1.8" fill="#B54D22" />
          <rect x="9.5" y="23.2" width="10.2" height="3.6" rx="1.8" fill="#9E3A18" />
          <rect x="9.5" y="28.4" width="10.2" height="3.6" rx="1.8" fill="#7D2912" />
          {/* Golden saffron rice mound */}
          <path d="M26 23.5C26 19.2 29 17.5 32.5 17.5C36 17.5 38.5 19.2 38.5 23.5H26Z" fill="#E8CE9A" />
          <circle cx="30" cy="21" r="0.9" fill="#B88332" />
          <circle cx="34.5" cy="20.4" r="0.9" fill="#B88332" />
          {/* Dip / salad side */}
          <ellipse cx="32.2" cy="31.5" rx="5.2" ry="3.2" fill="#52B862" />
          <circle cx="31" cy="31" r="1.4" fill="#E85A4A" />
          <path d="M16 11.5C15 9.2 17 7.8 16.4 5.8" stroke="#FAF3EC" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.55" className="anim-steam-1" />
        </svg>
      );

    case 'plates':
      /* الأطباق — Royal dome cloche serving dish */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <radialGradient id="pl-dome" cx="38%" cy="28%" r="72%">
              <stop stopColor="#FAF0DC" />
              <stop offset="0.52" stopColor="#D9B372" />
              <stop offset="1" stopColor="#856128" />
            </radialGradient>
            <linearGradient id="pl-base" x1="5" y1="31" x2="43" y2="37" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F2D9A6" />
              <stop offset="0.5" stopColor="#D9B372" />
              <stop offset="1" stopColor="#7C5923" />
            </linearGradient>
          </defs>
          <ellipse cx="24" cy="41.5" rx="16.5" ry="2.6" fill="#000" fillOpacity="0.45" />
          {/* Top finial handle */}
          <circle cx="24" cy="12" r="2.8" fill="url(#pl-dome)" />
          <rect x="22.4" y="13.8" width="3.2" height="2.4" rx="1" fill="#A67D38" />
          {/* Silver/gold cloche dome */}
          <path d="M9.5 31C9.5 21.8 16 15.5 24 15.5C32 15.5 38.5 21.8 38.5 31H9.5Z" fill="url(#pl-dome)" />
          {/* Specular shine */}
          <path d="M15.5 25.5C16.2 21.5 19.2 19 22 18.5" stroke="#FFF9EC" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
          {/* Platter rim */}
          <path d="M5.5 32.5C5.5 31.2 6.6 30.2 7.9 30.2H40.1C41.4 30.2 42.5 31.2 42.5 32.5C42.5 35 39.2 36.8 35.5 36.8H12.5C8.8 36.8 5.5 35 5.5 32.5Z" fill="url(#pl-base)" />
          {/* Subtle rising steam */}
          <path d="M19 8.5C18.2 6.8 19.8 5.4 19 3.8" stroke="#FAF3EC" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.5" className="anim-steam-1" />
          <path d="M29.5 8.5C28.7 6.8 30.3 5.4 29.5 3.8" stroke="#E8CE9A" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.5" className="anim-steam-2" />
        </svg>
      );

    case 'tajines':
      /* الطواجن — Authentic terracotta Egyptian clay tajine pot with rich stew & steam */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="tj-clay" x1="8" y1="22" x2="40" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E07B4A" />
              <stop offset="0.55" stopColor="#A64120" />
              <stop offset="1" stopColor="#5C1D0D" />
            </linearGradient>
            <radialGradient id="tj-stew" cx="45%" cy="40%" r="60%">
              <stop stopColor="#FF9642" />
              <stop offset="0.6" stopColor="#A8241C" />
              <stop offset="1" stopColor="#5A0F0E" />
            </radialGradient>
          </defs>
          <ellipse cx="24" cy="41.8" rx="15" ry="2.6" fill="#000" fillOpacity="0.45" />
          {/* Clay handles */}
          <path d="M9.5 27.5H6.8C5.8 27.5 5.2 28.5 5.6 29.5L7.2 32H10.5" stroke="#B84B26" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38.5 27.5H41.2C42.2 27.5 42.8 28.5 42.4 29.5L40.8 32H37.5" stroke="#B84B26" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Clay bowl body */}
          <path d="M8.5 24.5H39.5L36.2 36.2C35.6 38.2 33.8 39.5 31.8 39.5H16.2C14.2 39.5 12.4 38.2 11.8 36.2L8.5 24.5Z" fill="url(#tj-clay)" />
          {/* Clay decorative stripe */}
          <path d="M10.5 31.5C16 33.4 32 33.4 37.5 31.5" stroke="#E8CE9A" strokeWidth="1.5" strokeOpacity="0.55" />
          {/* Rim */}
          <ellipse cx="24" cy="24.5" rx="15.8" ry="4.5" fill="#C9592E" stroke="#F0AE7E" strokeWidth="1" strokeOpacity="0.55" />
          {/* Bubbling stew inside */}
          <ellipse cx="24" cy="24.3" rx="13.2" ry="3.2" fill="url(#tj-stew)" />
          {/* Meat / herb garnish */}
          <circle cx="20" cy="24.2" r="1.8" fill="#5D200E" />
          <circle cx="27.5" cy="23.8" r="2" fill="#5D200E" />
          <ellipse cx="24" cy="24.6" rx="2.2" ry="1" fill="#5EC96C" />
          {/* Rising steam */}
          <path d="M19 17.5C17.8 14.8 20.2 13 19.2 10" stroke="#FAF3EC" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.65" className="anim-steam-1" />
          <path d="M26 16.5C24.8 13.8 27.2 12 26.2 9" stroke="#E8CE9A" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.65" className="anim-steam-2" />
        </svg>
      );

    case 'sandwiches':
      /* السندوشات — Toasted Egyptian baladi/kofta sandwich wrap */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="sw-bread" x1="8" y1="16" x2="40" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F2C882" />
              <stop offset="0.6" stopColor="#C98A3E" />
              <stop offset="1" stopColor="#7C4818" />
            </linearGradient>
          </defs>
          <ellipse cx="24" cy="41.5" rx="15" ry="2.6" fill="#000" fillOpacity="0.45" />
          {/* Back toasted bread crust */}
          <path d="M8.5 29.5C8.5 20 15.5 14.5 25.5 14.5C34.5 14.5 40 19.5 40 27C40 31.8 36 35 30 35H14C10.8 35 8.5 32.5 8.5 29.5Z" fill="url(#sw-bread)" />
          {/* Lettuce wave */}
          <path d="M10.5 26.5C13.5 24 16.5 28 20 25.5C23.5 23 27 27.5 30.5 25C33.5 22.8 36.2 25.5 38 25" stroke="#53C46C" strokeWidth="3.2" strokeLinecap="round" />
          {/* Grilled kofta filling */}
          <rect x="12" y="26.5" width="24" height="4.8" rx="2.4" fill="#7D2912" />
          {/* Creamy tahini drizzle */}
          <path d="M14 27.2C17 29.5 20 26.5 23 28.8C26 30.5 29 26.8 33 28.5" stroke="#FAF3EC" strokeWidth="1.8" strokeLinecap="round" />
          {/* Front golden pocket bun */}
          <path d="M9.5 29.5C9.5 33.8 14 36.5 24 36.5C34 36.5 38.5 33.8 38.5 29.5C33 31.5 15 31.5 9.5 29.5Z" fill="#B5752E" stroke="#F0CA86" strokeWidth="0.9" strokeOpacity="0.45" />
          {/* Sesame seeds */}
          <ellipse cx="19" cy="19.5" rx="1.3" ry="0.8" fill="#FFF3D1" />
          <ellipse cx="26" cy="18" rx="1.3" ry="0.8" fill="#FFF3D1" />
          <ellipse cx="32" cy="20.2" rx="1.3" ry="0.8" fill="#FFF3D1" />
        </svg>
      );

    case 'soups':
      /* الشورب والسلطات — Golden soup bowl with salad leaves & spoon */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="sp-bowl" x1="8" y1="22" x2="40" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8F1E22" />
              <stop offset="0.6" stopColor="#5C1013" />
              <stop offset="1" stopColor="#32080A" />
            </linearGradient>
            <radialGradient id="sp-broth" cx="42%" cy="40%" r="60%">
              <stop stopColor="#FFE18A" />
              <stop offset="0.7" stopColor="#D9982B" />
              <stop offset="1" stopColor="#945912" />
            </radialGradient>
          </defs>
          <ellipse cx="24" cy="41.8" rx="13.5" ry="2.5" fill="#000" fillOpacity="0.45" />
          {/* Golden soup spoon */}
          <path d="M31 20L38.5 9.5" stroke="#E8CE9A" strokeWidth="2.8" strokeLinecap="round" />
          {/* Salad leaf peeking at left */}
          <path d="M13 21C10 17.5 11.5 13 15.5 12.5C18.5 12.2 20 16.5 18 20.5" fill="#4FC263" />
          <path d="M15.5 14L15 20" stroke="#2D7E3B" strokeWidth="1.2" strokeLinecap="round" />
          {/* Porcelain/burgundy bowl */}
          <path d="M8.5 22.5H39.5C39.2 31.8 33.8 38.5 24 38.5C14.2 38.5 8.8 31.8 8.5 22.5Z" fill="url(#sp-bowl)" stroke="#D9B372" strokeWidth="1.3" strokeOpacity="0.55" />
          {/* Gold foot */}
          <rect x="17.5" y="37.8" width="13" height="2.6" rx="1.3" fill="#D9B372" />
          {/* Warm golden broth */}
          <ellipse cx="24" cy="22.5" rx="15" ry="4.4" fill="#FAF3EC" stroke="#D9B372" strokeWidth="1" />
          <ellipse cx="24" cy="22.5" rx="12.5" ry="3.1" fill="url(#sp-broth)" />
          {/* Tomato & herb accents */}
          <circle cx="20.5" cy="22.3" r="1.4" fill="#E64B3A" />
          <circle cx="26.5" cy="22.8" r="1.1" fill="#4FC263" />
          {/* Steam */}
          <path d="M23 15C22 12.5 24.2 10.8 23.2 8" stroke="#FAF3EC" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" className="anim-steam-1" />
        </svg>
      );

    case 'trays':
      /* الصواني — Grand royal round siniya feast platter with grilled cuts */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="tr-rim" x1="4" y1="22" x2="44" y2="38" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F5DBA4" />
              <stop offset="0.5" stopColor="#D9B372" />
              <stop offset="1" stopColor="#7A5520" />
            </linearGradient>
            <radialGradient id="tr-rice" cx="50%" cy="40%" r="60%">
              <stop stopColor="#F5DFB0" />
              <stop offset="1" stopColor="#C49442" />
            </radialGradient>
          </defs>
          <ellipse cx="24" cy="41.5" rx="18" ry="2.8" fill="#000" fillOpacity="0.45" />
          {/* Brass handles */}
          <ellipse cx="6.2" cy="29.5" rx="2.2" ry="3.6" stroke="#E8CE9A" strokeWidth="2" />
          <ellipse cx="41.8" cy="29.5" rx="2.2" ry="3.6" stroke="#E8CE9A" strokeWidth="2" />
          {/* Outer royal tray */}
          <ellipse cx="24" cy="31" rx="17.5" ry="7.8" fill="#8C6226" />
          <ellipse cx="24" cy="29" rx="17.5" ry="7.4" fill="url(#tr-rim)" />
          {/* Rice bed */}
          <ellipse cx="24" cy="28.6" rx="13.8" ry="5.4" fill="url(#tr-rice)" />
          {/* Assorted grilled meats arranged around the siniya */}
          <rect x="13" y="23.5" width="9" height="4.2" rx="2.1" transform="rotate(-12 13 23.5)" fill="#8C2C14" />
          <rect x="25.5" y="22.8" width="9.5" height="4.2" rx="2.1" transform="rotate(14 25.5 22.8)" fill="#A83C19" />
          <circle cx="24" cy="21" r="4.2" fill="#C45C24" stroke="#E8CE9A" strokeWidth="0.6" strokeOpacity="0.4" />
          <rect x="17" y="28.2" width="8.5" height="3.8" rx="1.9" fill="#6E1F0F" />
          <circle cx="29.5" cy="29.5" r="2.6" fill="#4FC263" />
          {/* Steam */}
          <path d="M24 14.5C23 11.8 25.2 10 24.2 7" stroke="#FAF3EC" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" className="anim-steam-1" />
        </svg>
      );

    case 'chicken':
      /* الفراخ — Golden roasted crispy chicken drumstick with steam */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <radialGradient id="c3d-meat" cx="40%" cy="28%" r="72%">
              <stop stopColor="#FFBC70" />
              <stop offset="0.55" stopColor="#CC621F" />
              <stop offset="1" stopColor="#6D280C" />
            </radialGradient>
            <linearGradient id="c3d-bone" x1="10" y1="30" x2="20" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FAF3EC" />
              <stop offset="1" stopColor="#C4B0A3" />
            </linearGradient>
          </defs>
          <ellipse cx="24" cy="41.5" rx="12" ry="2.5" fill="#000" fillOpacity="0.4" />
          <path d="M20.5 27.5L13.2 34.8" stroke="url(#c3d-bone)" strokeWidth="6.2" strokeLinecap="round" />
          <circle cx="11.2" cy="34.2" r="3.6" fill="#FAF3EC" />
          <circle cx="13.8" cy="37.4" r="3.2" fill="#DFCCC0" />
          <path d="M34.2 10.5C39.2 15.5 38.6 24.4 33.2 29.8C29.4 33.6 23.6 34.4 19.6 31.8C17.4 30.4 16.4 27.8 15 26.2C13.6 24.5 14.5 19 18.2 15.3C23.6 9.9 29.2 5.5 34.2 10.5Z" fill="url(#c3d-meat)" />
          <path d="M23.5 15.5C26.8 12.2 31.2 12 33.2 14.2" stroke="#FFE7BF" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.65" />
          <path d="M21 8C20 6 22 4.5 21 2.8" stroke="#FAF3EC" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" className="anim-steam-1" />
          <path d="M26 7C25 5 27 3.5 26 2" stroke="#E8CE9A" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" className="anim-steam-2" />
        </svg>
      );

    case 'pigeon':
      /* الحمام والموزة — Whole roasted stuffed pigeon / shank on golden platter */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <radialGradient id="pg-body" cx="38%" cy="30%" r="70%">
              <stop stopColor="#FFD08A" />
              <stop offset="0.55" stopColor="#C86D24" />
              <stop offset="1" stopColor="#69260C" />
            </radialGradient>
          </defs>
          <ellipse cx="24" cy="41.8" rx="16" ry="2.6" fill="#000" fillOpacity="0.45" />
          {/* Serving plate */}
          <ellipse cx="24" cy="34.5" rx="16.5" ry="5.5" fill="#FAF3EC" stroke="#D9B372" strokeWidth="1.5" />
          {/* Herbs garnish */}
          <ellipse cx="14" cy="33" rx="3.2" ry="1.6" fill="#4FC263" transform="rotate(-18 14 33)" />
          <ellipse cx="34.5" cy="32.8" rx="3.2" ry="1.6" fill="#4FC263" transform="rotate(18 34.5 32.8)" />
          {/* Crossed roasted legs / bone tips */}
          <path d="M31 28L36.5 22.5" stroke="#FAF3EC" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="37.2" cy="21.8" r="1.8" fill="#FAF3EC" />
          {/* Whole golden roasted bird body */}
          <path d="M12.5 29C12.5 22.2 17.8 18.2 24.5 18.2C30.2 18.2 34.8 21.8 34.8 27.2C34.8 31.2 30.8 33.8 24.5 33.8C17.2 33.8 12.5 32.2 12.5 29Z" fill="url(#pg-body)" />
          {/* Crisp wing tuck */}
          <path d="M17.5 25.5C20.5 23.2 25.5 23.5 28 26.8C24.5 28.8 19.5 28.5 17.5 25.5Z" fill="#8C3814" fillOpacity="0.72" />
          {/* Glossy highlight */}
          <path d="M19 21.2C22 19.8 25.5 19.8 28 21" stroke="#FFEBC8" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.6" />
          {/* Steam */}
          <path d="M22 14.5C21 12 23 10.2 22.2 7.5" stroke="#FAF3EC" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" className="anim-steam-1" />
          <path d="M27.5 14C26.5 11.5 28.5 9.8 27.7 7.2" stroke="#E8CE9A" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" className="anim-steam-2" />
        </svg>
      );

    case 'kawarea':
      /* الكوارع — Slow-cooked rich bone-broth pot with delicacy & herbs */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="kw-pot" x1="9" y1="20" x2="39" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E6B873" />
              <stop offset="0.52" stopColor="#A66B2B" />
              <stop offset="1" stopColor="#5C320E" />
            </linearGradient>
            <radialGradient id="kw-broth" cx="45%" cy="40%" r="60%">
              <stop stopColor="#FFDF9A" />
              <stop offset="0.7" stopColor="#B86B20" />
              <stop offset="1" stopColor="#5C280A" />
            </radialGradient>
          </defs>
          <ellipse cx="24" cy="41.8" rx="14.5" ry="2.5" fill="#000" fillOpacity="0.45" />
          {/* Marrow bone rising gently from pot */}
          <path d="M21 20L16 11.5" stroke="#FAF3EC" strokeWidth="5.2" strokeLinecap="round" />
          <circle cx="14.2" cy="10.2" r="2.6" fill="#FAF3EC" />
          <circle cx="17.8" cy="9.8" r="2.4" fill="#E6D8CC" />
          {/* Copper pot handles */}
          <path d="M9.5 24H6.5C5.5 24 5.5 28 7 28H10.5" stroke="#D9B372" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M38.5 24H41.5C42.5 24 42.5 28 41 28H37.5" stroke="#D9B372" strokeWidth="2.4" strokeLinecap="round" />
          {/* Deep hammered copper pot */}
          <path d="M9.5 21.5H38.5L36.5 36.2C36 38.4 34 39.8 31.8 39.8H16.2C14 39.8 12 38.4 11.5 36.2L9.5 21.5Z" fill="url(#kw-pot)" />
          {/* Gold band */}
          <path d="M10.8 29.5H37.2" stroke="#FAF0DC" strokeWidth="1.4" strokeOpacity="0.5" />
          {/* Rich broth top */}
          <ellipse cx="24" cy="21.5" rx="14.5" ry="4" fill="url(#kw-broth)" stroke="#F5DBA4" strokeWidth="1.1" />
          {/* Herbs */}
          <circle cx="28" cy="21.5" r="1.4" fill="#4FC263" />
          <circle cx="24.5" cy="22.4" r="1.2" fill="#E6522A" />
          {/* Steam */}
          <path d="M29 15.5C28 12.8 30.2 10.8 29.2 8" stroke="#FAF3EC" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.65" className="anim-steam-1" />
        </svg>
      );

    case 'waraq':
      /* ركن الورق — Traditional folded foil/parchment packet (ورقة لحمة) steaming at seam */
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <defs>
            <linearGradient id="wq-foil" x1="8" y1="16" x2="40" y2="38" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FAF3EC" />
              <stop offset="0.45" stopColor="#D9C8B8" />
              <stop offset="1" stopColor="#8C7463" />
            </linearGradient>
            <linearGradient id="wq-fold" x1="12" y1="15" x2="36" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E8CE9A" />
              <stop offset="1" stopColor="#A67D38" />
            </linearGradient>
          </defs>
          <ellipse cx="24" cy="41.8" rx="15" ry="2.6" fill="#000" fillOpacity="0.45" />
          {/* Folded parchment / foil pouch body */}
          <path d="M8.5 23.5L15 16H33L39.5 23.5L36.5 36.8C36.1 38.4 34.7 39.5 33 39.5H15C13.3 39.5 11.9 38.4 11.5 36.8L8.5 23.5Z" fill="url(#wq-foil)" />
          {/* Inner hot meat opening peek */}
          <ellipse cx="24" cy="21" rx="8.8" ry="3.2" fill="#7D2912" />
          <circle cx="21" cy="20.8" r="1.4" fill="#E6522A" />
          <ellipse cx="26.2" cy="20.8" rx="1.8" ry="1" fill="#4FC263" />
          {/* Crisscross gold tie/seal folds */}
          <path d="M8.5 23.5L24 27L39.5 23.5" stroke="#A67D38" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12.5 33.5H35.5" stroke="url(#wq-fold)" strokeWidth="2.2" strokeLinecap="round" />
          {/* Glossy metallic foil highlights */}
          <path d="M15 26L17.2 37.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.55" />
          <path d="M32 25.8L30.4 36.5" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.35" />
          {/* Steam puffs escaping packet */}
          <path d="M20.5 15.2C19.5 12.2 21.5 10.2 20.5 7.2" stroke="#FAF3EC" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.7" className="anim-steam-1" />
          <path d="M27.2 14.8C26.2 11.8 28.2 9.8 27.2 6.8" stroke="#E8CE9A" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.7" className="anim-steam-2" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={dropCls} aria-hidden="true">
          <circle cx="24" cy="24" r="14" stroke="#D9B372" strokeWidth="2.4" fill="#3A0F12" />
          <path d="M16 32L32 16" stroke="#E8CE9A" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
};

export const SignatureDrinkIllustration: React.FC = () => (
  <div className="relative w-full h-full bg-gradient-to-b from-[#451114] via-[#28080A] to-[#160506] flex items-center justify-center overflow-hidden select-none">
    <div
      aria-hidden="true"
      className="absolute w-40 h-40 rounded-full bg-[#D9B372]/18 blur-2xl"
    />
    <svg
      viewBox="0 0 280 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="relative w-full h-full max-w-[240px]"
      aria-hidden="true"
    >
      <path d="M148 80L168 24H190" stroke="#FAF3EC" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.9" />
      <path
        d="M100 62H180L168 182C167.2 188 162 192 156 192H124C118 192 112.8 188 112 182L100 62Z"
        fill="rgba(250,243,236,0.06)"
        stroke="rgba(250,243,236,0.28)"
        strokeWidth="2"
      />
      <path
        d="M106 86H174L164 179C163.5 183 160 186 156 186H124C120 186 116.5 183 116 179L106 86Z"
        fill="url(#colaGrad)"
      />
      <rect x="118" y="96" width="22" height="20" rx="4" transform="rotate(-12 118 96)" fill="rgba(250,243,236,0.22)" />
      <rect x="142" y="106" width="20" height="20" rx="4" transform="rotate(14 142 106)" fill="rgba(250,243,236,0.18)" />
      <path d="M156 62C156 50 166 42 178 46L170 62H156Z" fill="#70C95A" />
      <circle cx="126" cy="158" r="3" fill="#E8CE9A" className="anim-bubble-1" />
      <circle cx="144" cy="166" r="2.2" fill="#FAF3EC" className="anim-bubble-2" />
      <circle cx="154" cy="148" r="2.8" fill="#E8CE9A" className="anim-bubble-3" />
      <defs>
        <linearGradient id="colaGrad" x1="140" y1="86" x2="140" y2="186" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A62225" stopOpacity="0.92" />
          <stop offset="0.48" stopColor="#5E1013" stopOpacity="0.96" />
          <stop offset="1" stopColor="#260608" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);
