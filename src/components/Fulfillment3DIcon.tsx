import React from 'react';
import { FulfillmentMethod } from '../types';

interface Fulfillment3DIconProps {
  method: FulfillmentMethod;
  className?: string;
}

export const Fulfillment3DIcon: React.FC<Fulfillment3DIconProps> = ({
  method,
  className = 'w-11 h-11',
}) => {
  if (method === 'dine_in') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hs-shop-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hs-shop-wall" x1="14" y1="24" x2="50" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF5E8" />
            <stop offset="65%" stopColor="#E6CEB6" />
            <stop offset="100%" stopColor="#BA9678" />
          </linearGradient>
          <linearGradient id="hs-shop-side" x1="44" y1="24" x2="54" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D6B89C" />
            <stop offset="100%" stopColor="#8E684C" />
          </linearGradient>
          <linearGradient id="hs-shop-roof" x1="10" y1="12" x2="54" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C92E28" />
            <stop offset="55%" stopColor="#8C1A1C" />
            <stop offset="100%" stopColor="#520D10" />
          </linearGradient>
          <linearGradient id="hs-shop-gold" x1="16" y1="14" x2="48" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE8B0" />
            <stop offset="50%" stopColor="#D9B372" />
            <stop offset="100%" stopColor="#8E6626" />
          </linearGradient>
          <linearGradient id="hs-shop-door" x1="25" y1="32" x2="39" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE29E" />
            <stop offset="45%" stopColor="#E09D42" />
            <stop offset="100%" stopColor="#7C4110" />
          </linearGradient>
          <linearGradient id="hs-shop-win" x1="16" y1="34" x2="24" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFEBC2" />
            <stop offset="100%" stopColor="#C98A3A" />
          </linearGradient>
        </defs>

        <ellipse cx="32" cy="54.5" rx="22" ry="4.5" fill="url(#hs-shop-shadow)" />

        {/* Base plinth */}
        <path d="M10 51L14 48H50L54 51L51 54H13L10 51Z" fill="url(#hs-shop-gold)" />

        {/* Main 3D building body */}
        <rect x="13" y="25" width="34" height="24" rx="2" fill="url(#hs-shop-wall)" />
        <path d="M47 25L53 28V49L47 49V25Z" fill="url(#hs-shop-side)" />

        {/* Warm window & arched glowing door */}
        <rect x="17" y="34" width="7" height="9" rx="1.5" fill="url(#hs-shop-win)" stroke="#7C4A1C" strokeWidth="1" />
        <path d="M17 38.5H24" stroke="#FFF8EB" strokeWidth="0.8" strokeOpacity="0.8" />
        <path
          d="M27 49V37.5C27 34.46 29.46 32 32.5 32C35.54 32 38 34.46 38 37.5V49H27Z"
          fill="url(#hs-shop-door)"
          stroke="#6A2E10"
          strokeWidth="1.2"
        />
        <circle cx="35.3" cy="41.5" r="1.1" fill="#FFF7DF" />
        <rect x="40" y="34" width="5" height="9" rx="1.2" fill="url(#hs-shop-win)" stroke="#7C4A1C" strokeWidth="1" />

        {/* 3D scalloped awning roof */}
        <path d="M9 24L16 14H48L55 24V27C55 28.6 53.6 30 52 30H12C10.4 30 9 28.6 9 27V24Z" fill="url(#hs-shop-roof)" />
        <path d="M11 23.5L17 15.5H47L53 23.5H11Z" fill="white" fillOpacity="0.08" />

        {/* Gold awning stripes */}
        <path d="M17 24H23L22 30H16L17 24Z" fill="url(#hs-shop-gold)" />
        <path d="M29 24H35V30H29V24Z" fill="url(#hs-shop-gold)" />
        <path d="M41 24H47L48 30H42L41 24Z" fill="url(#hs-shop-gold)" />

        {/* Top gold crown sign */}
        <rect x="22" y="10" width="20" height="5.5" rx="2.75" fill="url(#hs-shop-gold)" stroke="#5C1315" strokeWidth="0.9" />
        <circle cx="32" cy="12.75" r="1.2" fill="#7A1818" />
        <circle cx="26.5" cy="12.75" r="0.9" fill="#FFF8E2" />
        <circle cx="37.5" cy="12.75" r="0.9" fill="#FFF8E2" />
      </svg>
    );
  }

  if (method === 'takeaway') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hs-tbl-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hs-cloche-gold" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFF6D8" />
            <stop offset="35%" stopColor="#F0C978" />
            <stop offset="75%" stopColor="#B88635" />
            <stop offset="100%" stopColor="#6D4813" />
          </radialGradient>
          <linearGradient id="hs-tbl-top" x1="8" y1="36" x2="56" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B82C26" />
            <stop offset="55%" stopColor="#7A1818" />
            <stop offset="100%" stopColor="#420A0C" />
          </linearGradient>
          <linearGradient id="hs-tbl-rim" x1="8" y1="38" x2="56" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE8B0" />
            <stop offset="50%" stopColor="#D9B372" />
            <stop offset="100%" stopColor="#855D20" />
          </linearGradient>
          <linearGradient id="hs-plate-silver" x1="16" y1="36" x2="48" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="55%" stopColor="#E9DFCF" />
            <stop offset="100%" stopColor="#BDA88B" />
          </linearGradient>
        </defs>

        <ellipse cx="32" cy="54.5" rx="22" ry="4.5" fill="url(#hs-tbl-shadow)" />

        {/* Warm steam wisps above the dining cloche */}
        <path
          d="M25 18C23.2 15.2 26.8 12.6 25 10"
          stroke="#FFE8B8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
        <path
          d="M32 15C30.2 12.2 33.8 9.6 32 7"
          stroke="#FFF2D6"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <path
          d="M39 18C37.2 15.2 40.8 12.6 39 10"
          stroke="#FFE8B8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />

        {/* Table pedestal & base (3D) */}
        <path d="M29 44H35L36.5 52H27.5L29 44Z" fill="url(#hs-tbl-rim)" />
        <ellipse cx="32" cy="52" rx="11" ry="2.8" fill="url(#hs-cloche-gold)" />

        {/* 3D Round Banquet Table (سفره) */}
        <ellipse cx="32" cy="43.5" rx="23" ry="6.2" fill="url(#hs-tbl-rim)" />
        <ellipse cx="32" cy="40.5" rx="23" ry="6.2" fill="url(#hs-tbl-top)" />

        {/* Serving tray/plate */}
        <ellipse cx="32" cy="39" rx="16.5" ry="4.3" fill="url(#hs-plate-silver)" />

        {/* Glossy 3D Golden Dining Cloche Dome */}
        <path
          d="M17.5 38.5C17.5 29.8 23.9 23 32 23C40.1 23 46.5 29.8 46.5 38.5H17.5Z"
          fill="url(#hs-cloche-gold)"
        />
        {/* Specular highlight curve */}
        <path
          d="M22.5 34.5C23.5 29.8 26.8 26.5 30.8 25.6"
          stroke="#FFFBF0"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        {/* Knob handle on top of cloche */}
        <rect x="30.2" y="20.4" width="3.6" height="2.8" rx="1.2" fill="#A67428" />
        <circle cx="32" cy="19.3" r="3" fill="url(#hs-cloche-gold)" />
        <circle cx="31" cy="18.3" r="0.9" fill="#FFFDF5" />

        {/* Tiny flanking tableware dots */}
        <ellipse cx="14.5" cy="40.5" rx="2.6" ry="1.1" fill="#FFF3DD" />
        <ellipse cx="49.5" cy="40.5" rx="2.6" ry="1.1" fill="#FFF3DD" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="hs-van-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hs-van-box" x1="16" y1="16" x2="54" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E63B32" />
          <stop offset="52%" stopColor="#9B1C1E" />
          <stop offset="100%" stopColor="#560D11" />
        </linearGradient>
        <linearGradient id="hs-van-cab" x1="8" y1="24" x2="26" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF5E2" />
          <stop offset="60%" stopColor="#E5C892" />
          <stop offset="100%" stopColor="#A97D35" />
        </linearGradient>
        <linearGradient id="hs-van-glass" x1="10" y1="26" x2="22" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CBE9FF" />
          <stop offset="55%" stopColor="#5295C8" />
          <stop offset="100%" stopColor="#1D4366" />
        </linearGradient>
        <radialGradient id="hs-van-wheel" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#595051" />
          <stop offset="60%" stopColor="#261C1D" />
          <stop offset="100%" stopColor="#0B0708" />
        </radialGradient>
        <linearGradient id="hs-van-gold" x1="18" y1="30" x2="54" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE8B0" />
          <stop offset="100%" stopColor="#C99742" />
        </linearGradient>
      </defs>

      <ellipse cx="32" cy="52" rx="24" ry="4.5" fill="url(#hs-van-shadow)" />

      {/* Speed wind lines on the right */}
      <path d="M55 24H60" stroke="#E8CE9A" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
      <path d="M56 29.5H61.5" stroke="#FFE8B8" strokeWidth="2.2" strokeLinecap="round" />

      {/* Front headlight warm beam */}
      <ellipse cx="7.5" cy="40" rx="3.2" ry="2" fill="#FFE680" fillOpacity="0.7" />

      {/* 3D Cab (front left for RTL travel feel) */}
      <path
        d="M8.5 39C8.5 36 10.5 33.5 13 31.8L16.5 24.5C17.2 23.1 18.7 22.2 20.3 22.2H26V44H8.5V39Z"
        fill="url(#hs-van-cab)"
      />
      <path
        d="M14.2 31.5L17.4 25.3C17.8 24.5 18.6 24 19.5 24H23.5V31.5H14.2Z"
        fill="url(#hs-van-glass)"
      />
      <path d="M16.5 29.8L19.4 25.2" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
      <circle cx="9.6" cy="39.5" r="1.8" fill="#FFF2A8" />

      {/* 3D Glossy Cargo Box */}
      <rect x="24" y="16" width="30" height="28" rx="4.5" fill="url(#hs-van-box)" />
      {/* Top glossy specular sheen */}
      <path d="M27 19H51C51.6 19 52 19.4 52 20V22H26V20C26 19.4 26.4 19 27 19Z" fill="white" fillOpacity="0.2" />
      {/* Gold accent stripe */}
      <rect x="24" y="34" width="30" height="3.2" fill="url(#hs-van-gold)" />
      {/* Golden mini flame emblem on cargo box */}
      <path
        d="M39 21.8C39.8 24.1 42.2 25.5 42.2 28.2C42.2 30.2 40.7 31.8 39 31.8C37.3 31.8 35.8 30.2 35.8 28.2C35.8 26.6 36.8 25.4 37.5 24.6C37.5 25.7 38.2 26.4 38.9 26.2C38.6 24.7 38.6 23.2 39 21.8Z"
        fill="url(#hs-van-gold)"
      />

      {/* Undercarriage trim */}
      <rect x="8.5" y="42" width="46.5" height="3.2" rx="1.6" fill="#2A0B0E" />

      {/* 3D Wheels with metallic gold hubs */}
      <circle cx="19" cy="45" r="6.2" fill="url(#hs-van-wheel)" />
      <circle cx="19" cy="45" r="2.9" fill="url(#hs-van-gold)" />
      <circle cx="19" cy="45" r="1.2" fill="#2A0B0E" />

      <circle cx="44" cy="45" r="6.2" fill="url(#hs-van-wheel)" />
      <circle cx="44" cy="45" r="2.9" fill="url(#hs-van-gold)" />
      <circle cx="44" cy="45" r="1.2" fill="#2A0B0E" />
    </svg>
  );
};
