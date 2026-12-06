export function BrandLogo({ size = 'md', showText = true }) {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 48 : 38;
  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="20" cy="20" r="20" fill="#605BFF" />
        <path
          d="M11 23.5L17.2 17.3L22.2 21.8L29 14.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="17.2" cy="17.3" r="2.2" fill="#FFFFFF" />
        <circle cx="22.2" cy="21.8" r="2.2" fill="#FFFFFF" />
        <circle cx="29" cy="14.5" r="2.2" fill="#FFD66B" />
      </svg>
      {showText && (
        <span
          className={`font-bold tracking-tight text-[#030229] ${
            size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[21px]'
          }`}
        >
          Sahulat
        </span>
      )}
    </div>
  );
}
