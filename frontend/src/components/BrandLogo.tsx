import { useState } from 'react';

interface BrandLogoProps {
  className?: string;
  imgClassName?: string;
  showText?: boolean;
  subtitle?: string;
}

export function BrandLogo({
  className = '',
  imgClassName = 'h-10 w-auto',
  showText = true,
  subtitle = 'INTERIOR SOLUTIONS',
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {!imgFailed ? (
        <img
          src="/assets/jm-logo.webp"
          alt="JM INTERIOR Logo"
          onError={() => setImgFailed(true)}
          className={`${imgClassName} aspect-[3/2] object-cover rounded-md shadow-sm`}
        />
      ) : (
        <div
          className={`${imgClassName} flex items-center justify-center rounded-md bg-[#2C2520] text-[#FAF8F5] font-serif font-semibold tracking-wider text-base border border-[#8B6F47]/40 shrink-0`}
          aria-label="JM INTERIOR"
        >
          JM
        </div>
      )}
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="font-serif text-xl font-bold tracking-wide text-[#2C2520]">
            JM INTERIOR
          </span>
          {subtitle && (
            <span className="text-[10px] font-medium tracking-[0.2em] text-[#8B6F47] mt-0.5 uppercase">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
