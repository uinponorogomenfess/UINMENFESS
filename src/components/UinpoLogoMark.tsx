import React from "react";

interface UinpoLogoMarkProps {
  size?: number;
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Ikon resmi UINPO MENFESS (masjid + amplop + pesawat kertas)
 * Menggunakan atribut inline penuh agar kompatibel dengan React DOM maupun Satori/@vercel/og.
 */
export function UinpoLogoMark({
  size = 44,
  variant = "light",
  className,
}: UinpoLogoMarkProps) {
  const primaryStroke = variant === "dark" ? "#FFFFFF" : "#08275E";
  const accentYellow = "#FFC20E";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="150 40 780 660"
      width={size}
      height={Math.round((size * 660) / 780)}
      className={className}
      role="img"
      aria-label="Logo UINPO MENFESS"
    >
      {/* Arch / mosque silhouette */}
      <path
        d="M300 410V310C300 190 390 115 500 65C610 115 700 190 700 310V410"
        fill="none"
        stroke={primaryStroke}
        strokeWidth="34"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M350 315C350 235 415 180 500 140C585 180 650 235 650 315"
        fill="none"
        stroke={primaryStroke}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M500 182V300M477 225L500 195L523 225M455 300L470 275H530L545 300"
        fill="none"
        stroke={primaryStroke}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M430 300H570"
        fill="none"
        stroke={primaryStroke}
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Envelope */}
      <rect
        x="265"
        y="340"
        width="470"
        height="285"
        rx="30"
        fill="none"
        stroke={primaryStroke}
        strokeWidth="26"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M280 365L500 525L720 365M280 610L435 470M720 610L565 470"
        fill="none"
        stroke={primaryStroke}
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Paper plane */}
      <path
        d="M690 215L900 145L820 365L775 290L690 215Z"
        fill={accentYellow}
        stroke={primaryStroke}
        strokeWidth="18"
        strokeLinejoin="round"
      />
      <path
        d="M775 290L900 145L755 245"
        fill="none"
        stroke={primaryStroke}
        strokeWidth="12"
        strokeLinejoin="round"
      />
      {/* Motion swoosh and accents */}
      <path
        d="M220 620C350 700 690 640 810 470"
        fill="none"
        stroke={accentYellow}
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M220 260L180 225M250 235L240 180"
        fill="none"
        stroke={accentYellow}
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
