import React, { useState } from 'react';
import { PORTRAIT_HEIC_PATH, PORTRAIT_JPG_PATH } from '../lib/chiaraProfile';

interface ChiaraPortraitProps {
  className?: string;
}

export const ChiaraPortrait: React.FC<ChiaraPortraitProps> = ({ className = '' }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`rounded-2xl border-2 border-[#2D1E17] bg-[#F2EDE6] p-2 shadow-[0_12px_28px_-12px_rgba(45,30,23,0.28)] ${className}`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-xl border border-[#8C6239]/45 bg-[#FAF8F5] p-4 text-center">
          <div>
            <p className="font-serif text-lg font-semibold text-[#2D1E17]">
              Chiara Geslin
            </p>
            <p className="mt-1 text-xs text-[#5C4D44]">Paris · Brand &amp; Marketing</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border-2 border-[#2D1E17] bg-[#F2EDE6] p-2 shadow-[0_12px_28px_-12px_rgba(45,30,23,0.28)] ${className}`}
    >
      <picture className="block h-full w-full overflow-hidden rounded-xl border border-[#8C6239]/50 bg-[#FAF8F5]">
        <source srcSet={PORTRAIT_HEIC_PATH} type="image/heic" />
        <img
          src={PORTRAIT_JPG_PATH}
          alt="Portrait of Chiara Geslin in a blue and white striped shirt"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover object-top"
        />
      </picture>
    </div>
  );
};
