import { BrandLogo } from './BrandLogo';

export function LoadingScreen({ message = 'Crafting your space...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF8F5]">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <BrandLogo imgClassName="h-16 w-16" />
        <div className="h-0.5 w-32 overflow-hidden rounded-full bg-[#E6DDD0]">
          <div className="h-full w-1/2 animate-[pulse_1.2s_ease-in-out_infinite] bg-[#8B6F47]" />
        </div>
        <p className="text-sm text-[#6E655E] tracking-wide">{message}</p>
      </div>
    </div>
  );
}
