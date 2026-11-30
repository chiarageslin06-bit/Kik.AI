import React, { useState } from 'react';
import { PORTRAIT_JPG_PATH } from '../lib/chiaraProfile';

interface ChiaraPortraitProps {
  className?: string;
}

export const ChiaraPortrait: React.FC<ChiaraPortraitProps> = ({ className = '' }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`box-border rounded-xl sm:rounded-2xl border-2 border-[#2D1E17] bg-[#F2EDE6] p-1.5 sm:p-2 shadow-[0_12px_28px_-12px_rgba(45,30,23,0.28)] ${className}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg sm:rounded-xl border border-[#8C6239]/50 bg-[#FAF8F5]">
        {hasError ? (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
            <div>
              <p className="font-serif text-lg font-semibold text-[#2D1E17]">
                Chiara Geslin
              </p>
              <p className="mt-1 text-xs text-[#5C4D44]">Paris · Brand &amp; Marketing</p>
            </div>
          </div>
        ) : (
          <img
            src={PORTRAIT_JPG_PATH}
            alt="Portrait of Chiara Geslin in a blue and white striped shirt"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="absolute inset-0 block h-full w-full object-cover object-top"
          />
        )}
      </div>
    </div>
  );
};
