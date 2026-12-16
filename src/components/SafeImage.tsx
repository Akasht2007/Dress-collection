import React, { useEffect, useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  backdropClass?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  backdropClass = 'bg-pastel-blush',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center ${backdropClass}`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          className="text-fk-ink-muted mb-2 opacity-70"
          aria-hidden="true"
        >
          <path d="M9 3h6l1 4 3 14H5L8 7l1-4z" />
          <path d="M8 7c1.5 1.2 6.5 1.2 8 0" />
        </svg>
        <span className="font-display text-[13px] font-medium text-fk-ink/80 max-w-[18ch] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
