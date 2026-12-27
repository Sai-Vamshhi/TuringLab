import React, { useState } from 'react';

interface AvatarProps {
  src: string;
  alt: string;
  initials: string;
  sizeClass?: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  initials,
  sizeClass = 'w-9 h-9',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-label={alt}
        className={`${sizeClass} rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant flex items-center justify-center font-body text-xs font-semibold shrink-0 ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-light-outline-variant shrink-0 ${className}`}
    />
  );
};
