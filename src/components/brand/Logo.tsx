import React from "react";

/**
 * Travelify brand mark: a location pin fused with a paper plane, drawn on a
 * warm travel gradient (sunset coral to ocean teal). Home-made SVG, no
 * external assets. Scales cleanly at any size.
 */
export function Logo({
  size = 32,
  className,
  title = "Travelify",
}: {
  size?: number;
  className?: string;
  title?: string;
}) {
  // Unique gradient ids so multiple logos on one page don't clash.
  const id = React.useId();
  const gradPin = `tl-pin-${id}`;
  const gradPlane = `tl-plane-${id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <linearGradient id={gradPin} x1="12" y1="4" x2="52" y2="60"
          gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF8A3D" />
          <stop offset="0.5" stopColor="#FF5E7E" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={gradPlane} x1="20" y1="18" x2="46" y2="40"
          gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E0F7FA" />
        </linearGradient>
      </defs>

      {/* Location pin body */}
      <path
        d="M32 3C20.4 3 11 12.1 11 23.4c0 8.1 5.1 15 10.9 20.4 3.3 3.1 6.6 5.6 8.3 8.7.8 1.4 1.3 2.9 1.8 4.5.5-1.6 1-3.1 1.8-4.5 1.7-3.1 5-5.6 8.3-8.7C47.9 38.4 53 31.5 53 23.4 53 12.1 43.6 3 32 3Z"
        fill={`url(#${gradPin})`}
      />

      {/* Paper plane inside the pin */}
      <path
        d="M44 17 20.5 26.3c-1.1.4-1.1 2 0 2.4l8.6 3 3 8.6c.4 1.1 2 1.1 2.4 0L46 17.9c.4-1 -.6-2.3-2-1.9Z"
        fill={`url(#${gradPlane})`}
      />
      {/* Plane fold line */}
      <path
        d="m29.4 31.7 10.8-10.1"
        stroke="#FF5E7E"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}

export default Logo;
