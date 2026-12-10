interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-7 w-7' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M 15 24.2 A 8.2 8.2 0 1 1 22.7 13.1 C 23.4 15.5 20.6 16.3 16.3 16.2 Q 15.1 16.2 16.0 17.1 L 19.7 20.8"
        stroke="currentColor"
        strokeWidth="4.6"
        strokeLinecap="butt"
        strokeLinejoin="round"
      />
      <circle
        cx="23.4"
        cy="23.9"
        r="2.8"
        className="fill-[#EA580C] dark:fill-[#F97316]"
      />
    </svg>
  );
}
