import type { AIProviderId } from '../types/monitor';

interface ProviderIconProps {
  providerId: AIProviderId;
  className?: string;
}

export function ProviderIcon({ providerId, className = 'w-4 h-4' }: ProviderIconProps) {
  switch (providerId) {
    case 'chatgpt':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M12 3v9m0 0 7.8 4.5M12 12 4.2 16.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'claude':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.5 14.2 9.8 20.5 12l-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2L12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M6.2 6.2 9.4 9.4m5.2 5.2 3.2 3.2m0-11.6-3.2 3.2m-5.2 5.2-3.2 3.2"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3c.9 5 4 8.1 9 9-5 .9-8.1 4-9 9-.9-5-4-8.1-9-9 5-.9 8.1-4 9-9Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'deepseek':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 13.5C6 8.5 10.2 5.5 15 6c2.4.25 4.2 1.7 4.8 3.6-2.2.3-4.1 1.4-5.3 3.2-1.2 1.8-2.8 3.7-5.8 4.2-2.2.35-3.9-.8-4.2-3.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="14.5" cy="9.5" r="1.2" fill="currentColor" />
        </svg>
      );
  }
}
