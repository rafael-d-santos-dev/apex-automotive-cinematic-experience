interface ApexLogoProps {
  variant?: 'full' | 'mark' | 'favicon';
  tone?: 'auto' | 'dark-bg' | 'light-bg' | 'monochrome';
  className?: string;
  decorative?: boolean;
  label?: string;
}

export function ApexLogo({
  variant = 'full',
  tone = 'auto',
  className = '',
  decorative = false,
  label = 'APEX',
}: ApexLogoProps) {
  const primaryColor =
    tone === 'dark-bg'
      ? '#F4F5F7'
      : tone === 'light-bg'
        ? '#050507'
        : 'currentColor';

  const accentColor = tone === 'monochrome' ? 'currentColor' : '#D91E2A';

  const a11yProps = decorative
    ? ({ 'aria-hidden': true } as const)
    : ({ role: 'img', 'aria-label': label } as const);

  if (variant === 'favicon') {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        {...a11yProps}
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="6"
          fill="#050507"
          stroke="#262B36"
          strokeWidth="1"
        />
        <g transform="translate(4 6.5) scale(0.6667)">
          <path
            d="M 2 26 L 15.8 2 H 20.2 L 26.6 13.1 L 21.3 14.7 L 18 9 L 8.2 26 Z"
            fill="#F4F5F7"
          />
          <path
            d="M 13.8 21.4 L 29 16.9 L 34 26 H 27.8 L 25 21.15 L 11.6 25.2 Z"
            fill="#D91E2A"
          />
        </g>
      </svg>
    );
  }

  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 36 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        {...a11yProps}
      >
        <path
          d="M 2 26 L 15.8 2 H 20.2 L 26.8 13.5 L 21.5 15.1 L 18 9 L 8.2 26 Z"
          fill={primaryColor}
        />
        <path
          d="M 13.8 21.4 L 28.8 16.9 L 34 26 H 27.8 L 25 21.15 L 11.6 25.2 Z"
          fill={accentColor}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 125 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...a11yProps}
    >
      {/* Symbol: Clipped Apex Monolith */}
      <path
        d="M 2 26 L 15.8 2 H 20.2 L 26.8 13.5 L 21.5 15.1 L 18 9 L 8.2 26 Z"
        fill={primaryColor}
      />
      <path
        d="M 13.8 21.4 L 28.8 16.9 L 34 26 H 27.8 L 25 21.15 L 11.6 25.2 Z"
        fill={accentColor}
      />

      {/* Custom Geometric Vector Wordmark: APEX */}
      {/* A */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 44 23 L 51.2 5 H 54.8 L 62 23 H 58.6 L 56.9 18.6 H 49.1 L 47.4 23 Z M 50.2 15.8 H 55.8 L 53 8.6 Z"
        fill={primaryColor}
      />
      {/* P */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 67 23 V 5 H 77.5 C 80.5 5 82 6.8 82 9.8 V 10.8 C 82 13.8 80.5 15.6 77.5 15.6 H 70.2 V 23 Z M 70.2 7.8 V 12.8 H 76.8 C 78.2 12.8 78.9 12.0 78.9 10.6 V 10.0 C 78.9 8.6 78.2 7.8 76.8 7.8 Z"
        fill={primaryColor}
      />
      {/* E */}
      <path
        d="M 87 23 V 5 H 101 V 7.8 H 90.2 V 12.5 H 99.2 V 15.3 H 90.2 V 20.2 H 101 V 23 Z"
        fill={primaryColor}
      />
      {/* X */}
      <path
        d="M 106 5 H 109.7 L 114.5 11.5 L 119.3 5 H 123 L 116.35 14 L 123 23 H 119.3 L 114.5 16.5 L 109.7 23 H 106 L 112.65 14 Z"
        fill={primaryColor}
      />
    </svg>
  );
}
