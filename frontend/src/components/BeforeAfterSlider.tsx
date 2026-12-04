import { useState } from 'react';
import { Columns2, MoveHorizontal, Maximize2, X } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  beforeCaption?: string;
  afterCaption?: string;
  title?: string;
}

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeCaption = 'Before',
  afterCaption = 'After',
  title,
}: BeforeAfterSliderProps) {
  const [sliderPos, setSliderPos] = useState(50);
  const [mode, setMode] = useState<'slider' | 'side-by-side'>('slider');
  const [fullscreen, setFullscreen] = useState(false);

  const viewerContent = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title && <h4 className="font-serif text-lg font-semibold text-[#2C2520]">{title}</h4>}
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => setMode('slider')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'slider'
                ? 'bg-[#8B6F47] text-white'
                : 'bg-[#F2EDE4] text-[#2C2520] hover:bg-[#E6DDD0]'
            }`}
          >
            <MoveHorizontal className="h-3.5 w-3.5" />
            Slider
          </button>
          <button
            type="button"
            onClick={() => setMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'side-by-side'
                ? 'bg-[#8B6F47] text-white'
                : 'bg-[#F2EDE4] text-[#2C2520] hover:bg-[#E6DDD0]'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Side by Side
          </button>
          {!fullscreen && (
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E6DDD0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2C2520] hover:border-[#8B6F47]"
              aria-label="Open full-screen comparison"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {mode === 'slider' ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E6DDD0] bg-[#F2EDE4] select-none">
          <img
            src={afterUrl}
            alt={afterCaption}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={beforeUrl}
              alt={beforeCaption}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>

          {/* Divider line */}
          <div
            className="absolute inset-y-0 w-0.5 bg-white shadow-md pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#8B6F47] text-white shadow-lg">
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>

          {/* Labels */}
          <span className="absolute left-3 top-3 rounded-md bg-[#2C2520]/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            Before
          </span>
          <span className="absolute right-3 top-3 rounded-md bg-[#8B6F47]/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            After
          </span>

          <input
            type="range"
            min={0}
            max={100}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-label="Before and after comparison slider"
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-[#E6DDD0] bg-white">
            <div className="relative aspect-[4/3]">
              <img src={beforeUrl} alt={beforeCaption} className="h-full w-full object-cover" loading="lazy" />
              <span className="absolute left-3 top-3 rounded-md bg-[#2C2520]/80 px-2.5 py-1 text-xs font-semibold text-white">
                Before
              </span>
            </div>
            <p className="p-3 text-xs text-[#6E655E]">{beforeCaption}</p>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#E6DDD0] bg-white">
            <div className="relative aspect-[4/3]">
              <img src={afterUrl} alt={afterCaption} className="h-full w-full object-cover" loading="lazy" />
              <span className="absolute left-3 top-3 rounded-md bg-[#8B6F47]/90 px-2.5 py-1 text-xs font-semibold text-white">
                After
              </span>
            </div>
            <p className="p-3 text-xs text-[#6E655E]">{afterCaption}</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {viewerContent}
      {fullscreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-5xl rounded-2xl bg-[#FAF8F5] p-5 shadow-2xl">
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="absolute right-4 top-4 rounded-full bg-[#F2EDE4] p-2 text-[#2C2520] hover:bg-[#E6DDD0]"
              aria-label="Close full-screen viewer"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="pt-4">{viewerContent}</div>
          </div>
        </div>
      )}
    </>
  );
}
