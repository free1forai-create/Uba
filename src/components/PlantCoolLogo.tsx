interface PlantCoolLogoProps {
  size?: number;
  className?: string;
}

/**
 * Custom vector mascot logo for UBA AI:
 * A cheerful sprouting green plant wearing cool dark sunglasses.
 */
export function PlantCoolLogo({ size = 56, className = '' }: PlantCoolLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Warm cream circular crest */}
      <circle cx="48" cy="48" r="44" fill="#E8F0E1" stroke="#2E5639" strokeWidth="2.5" />

      {/* Subtle ambient leaf shadow */}
      <ellipse cx="48" cy="79" rx="22" ry="5" fill="#4B3321" fillOpacity="0.16" />

      {/* Small terracotta-brown clay pot base */}
      <path
        d="M34 65H62L58.5 78.5C58 80.2 56.5 81.4 54.7 81.4H41.3C39.5 81.4 38 80.2 37.5 78.5L34 65Z"
        fill="#6A4D35"
        stroke="#3B2718"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect
        x="31.5"
        y="61"
        width="33"
        height="6"
        rx="3"
        fill="#7C5C41"
        stroke="#3B2718"
        strokeWidth="1.8"
      />

      {/* Sprouting curved stem */}
      <path
        d="M48 61C48 53 48 48 48 42"
        stroke="#2E5639"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Left broad leaf */}
      <path
        d="M47 45C31 46 21 37 19 25C31 24 43 32 47 45Z"
        fill="#4F7D52"
        stroke="#1E3B27"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M42 41C34 36 28 32 23 28"
        stroke="#DCE5D5"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />

      {/* Right broad leaf */}
      <path
        d="M49 45C65 46 75 37 77 25C65 24 53 32 49 45Z"
        fill="#3A6A42"
        stroke="#1E3B27"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M54 41C62 36 68 32 73 28"
        stroke="#DCE5D5"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />

      {/* Cute sprout head bud where the sunglasses rest */}
      <path
        d="M48 16C41 20 35 28 35 37C35 45.5 40.8 52 48 52C55.2 52 61 45.5 61 37C61 28 55 20 48 16Z"
        fill="#669362"
        stroke="#1E3B27"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M48 16C47 11 49.5 8 53 7C53 11 51.5 14 48 16Z"
        fill="#84AE7B"
        stroke="#1E3B27"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Cool dark sunglasses */}
      <path
        d="M29 33.5H67"
        stroke="#1A1613"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Left lens */}
      <path
        d="M31.5 32.5H46.5V37.2C46.5 41.3 43.3 44.5 39 44.5C34.7 44.5 31.5 41.3 31.5 37.2V32.5Z"
        fill="#1E1A17"
        stroke="#120F0D"
        strokeWidth="1.6"
      />
      {/* Right lens */}
      <path
        d="M49.5 32.5H64.5V37.2C64.5 41.3 61.3 44.5 57 44.5C52.7 44.5 49.5 41.3 49.5 37.2V32.5Z"
        fill="#1E1A17"
        stroke="#120F0D"
        strokeWidth="1.6"
      />
      {/* Glossy sunlight glare on lenses */}
      <path
        d="M34.5 35.2L37.5 41"
        stroke="#F6F1E6"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M39 35.2L40.4 37.8"
        stroke="#F6F1E6"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M52.5 35.2L55.5 41"
        stroke="#F6F1E6"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M57 35.2L58.4 37.8"
        stroke="#F6F1E6"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />

      {/* Friendly confident buddy smile */}
      <path
        d="M44 47.4C45.3 48.9 47.2 49.3 49.2 49C50.7 48.8 51.9 48 52.5 47.1"
        stroke="#1E3B27"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
