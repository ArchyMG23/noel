import { useEffect, useRef, useState, type CSSProperties } from 'react';

interface FallingParticle {
  id: number;
  kind: 'flake' | 'heart';
  left: string;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  color: string;
}

interface RisingHeart {
  id: number;
  left: string;
  size: number;
  delay: number;
  sway: string;
  color: string;
}

interface GarlandBulb {
  id: number;
  colorClass: 'bulb-red' | 'bulb-gold' | 'bulb-green';
  offsetY: number;
  delay: number;
}

// 30 falling snowflakes and hearts total (18 flakes + 12 hearts)
const FALLING_PARTICLES: FallingParticle[] = Array.from({ length: 30 }, (_, i) => {
  const isHeart = i % 5 === 0 || i % 5 === 3;
  const leftPct = ((i * 37 + 9) % 94) + 3;
  const size = isHeart ? 12 + (i % 4) * 3 : 10 + (i % 4) * 3;
  const duration = 12 + (i % 7) * 2.1;
  const delay = -((i * 1.9) % 16);
  const opacity = isHeart ? 0.34 + (i % 3) * 0.08 : 0.3 + (i % 4) * 0.09;
  const color = isHeart
    ? i % 2 === 0
      ? '#D4AF37'
      : '#FFBCC8'
    : '#FFF8EE';

  return {
    id: i,
    kind: isHeart ? 'heart' : 'flake',
    left: `${leftPct}%`,
    size,
    opacity,
    duration,
    delay,
    color,
  };
});

// 30 rising hearts lasting 4 seconds on click
const RISING_HEARTS: RisingHeart[] = Array.from({ length: 30 }, (_, i) => {
  const leftPct = ((i * 31 + 7) % 90) + 5;
  const size = 18 + (i % 4) * 6;
  const delay = (i % 6) * 0.08;
  const swayPx = (i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 8);
  const colors = ['#D4AF37', '#FFF8EE', '#F06A82', '#E63950'];

  return {
    id: i,
    left: `${leftPct}%`,
    size,
    delay,
    sway: `${swayPx}px`,
    color: colors[i % colors.length],
  };
});

// 9 miniature garland bulbs alternating red, gold, green along a curved drape
const GARLAND_BULBS: GarlandBulb[] = [
  { id: 0, colorClass: 'bulb-red', offsetY: 2, delay: 0.0 },
  { id: 1, colorClass: 'bulb-gold', offsetY: 11, delay: 0.45 },
  { id: 2, colorClass: 'bulb-green', offsetY: 17, delay: 0.9 },
  { id: 3, colorClass: 'bulb-red', offsetY: 20, delay: 1.35 },
  { id: 4, colorClass: 'bulb-gold', offsetY: 21, delay: 0.25 },
  { id: 5, colorClass: 'bulb-green', offsetY: 20, delay: 0.7 },
  { id: 6, colorClass: 'bulb-red', offsetY: 17, delay: 1.15 },
  { id: 7, colorClass: 'bulb-gold', offsetY: 11, delay: 1.6 },
  { id: 8, colorClass: 'bulb-green', offsetY: 2, delay: 0.55 },
];

export default function App() {
  const [revealed, setRevealed] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [burstActive, setBurstActive] = useState(false);
  const [photoMissing, setPhotoMissing] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOpenGift = () => {
    setRevealed(true);
    setBurstKey((prev) => prev + 1);
    setBurstActive(true);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      setBurstActive(false);
      timerRef.current = null;
    }, 4500);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#3B0A14] to-[#7A0F22] text-[#FFF8EE]">
      {/* Falling snowflakes & hearts background (max 30, behind content, non-blocking) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      >
        {FALLING_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="falling-item leading-none"
            style={{
              left: p.left,
              fontSize: `${p.size}px`,
              opacity: p.opacity,
              color: p.color,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          >
            {p.kind === 'heart' ? '♥' : '❄'}
          </span>
        ))}
      </div>

      {/* 30 rising hearts lasting 4 seconds on gift reveal */}
      {burstActive && (
        <div
          key={burstKey}
          aria-hidden="true"
          className="fixed inset-0 z-20 overflow-hidden pointer-events-none select-none"
        >
          {RISING_HEARTS.map((heart) => (
            <span
              key={heart.id}
              className="rising-heart leading-none"
              style={
                {
                  left: heart.left,
                  fontSize: `${heart.size}px`,
                  color: heart.color,
                  animationDelay: `${heart.delay}s`,
                  '--sway': heart.sway,
                  textShadow: '0 2px 10px rgba(212, 175, 55, 0.35)',
                } as CSSProperties
              }
            >
              ♥
            </span>
          ))}
        </div>
      )}

      {/* Main centered single-column layout (max-width 480px, 20px side margins, 32px block gap) */}
      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center justify-center px-[20px] pt-[12px] pb-[48px] gap-[32px]">
        {/* 1. CSS Garland: evergreen cord with gently twinkling red, gold, and green bulbs */}
        <header className="w-full pt-[4px]" aria-hidden="true">
          <div className="relative mx-auto w-full h-[54px]">
            {/* Curved pine-green garland cord */}
            <div className="w-full h-[30px] rounded-b-[100%] border-b-[4px] border-[#14452F] shadow-[0_3px_8px_rgba(0,0,0,0.35)]" />
            {/* Bulbs hanging along the arc */}
            <div className="absolute inset-x-[6px] top-[8px] flex items-start justify-between">
              {GARLAND_BULBS.map((bulb) => (
                <div
                  key={bulb.id}
                  className="flex flex-col items-center"
                  style={{ transform: `translateY(${bulb.offsetY}px)` }}
                >
                  <span className="block h-[6px] w-[8px] rounded-t-[2px] bg-[#14452F]" />
                  <span
                    className={`block h-[14px] w-[11px] rounded-b-full rounded-t-[4px] ${bulb.colorClass}`}
                    style={{ animationDelay: `${bulb.delay}s` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* 2. Title: "Joyeux Noël, mon amour", gold, 48px */}
        <h1
          className="font-display text-center text-[48px] leading-[1.16] font-normal text-[#D4AF37] gold-title-glow"
          style={{ textWrap: 'balance' }}
        >
          Joyeux Noël, mon amour
        </h1>

        {/* 3. Photo: width 100%, height auto (never cropped), rounded 24px, 4px gold border, soft gold glow */}
        <div className="w-full">
          {!photoMissing ? (
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-18_at_08.50.56_6276d70d.jpeg"
              alt="Joyeux Noël, mon amour"
              onError={() => setPhotoMissing(true)}
              referrerPolicy="no-referrer"
              className="block w-full h-auto rounded-[24px] border-4 border-[#D4AF37] photo-gold-glow"
            />
          ) : (
            <div className="flex w-full flex-col items-center justify-center gap-4 rounded-[24px] border-4 border-[#D4AF37] bg-gradient-to-b from-[#4d0d1a] to-[#310710] px-6 py-16 text-center photo-gold-glow">
              <svg
                width="52"
                height="52"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-[#D4AF37] opacity-90"
              >
                <path
                  d="M12 20.5C12 20.5 3.5 15.1 3.5 9.1C3.5 6.3 5.7 4 8.4 4C10.1 4 11.4 4.9 12 6.2C12.6 4.9 13.9 4 15.6 4C18.3 4 20.5 6.3 20.5 9.1C20.5 15.1 12 20.5 12 20.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="font-body text-[20px] leading-[1.5] text-[#FFF8EE]/90">
                La photo n’a pas pu être chargée.
              </p>
            </div>
          )}
        </div>

        {/* 4. Centered romantic text, Cormorant Garamond, >= 20px */}
        <p className="font-body text-center text-[22px] leading-[1.6] tracking-[0.015em] text-[#FFF8EE]">
          Mon plus beau cadeau cette année, c’est toi. Merci pour ton sourire, ta patience et ton amour.
        </p>

        {/* 5. Rounded green button with gold border */}
        <button
          type="button"
          onClick={handleOpenGift}
          className="gift-button font-body inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-full px-8 py-3.5 text-[22px] font-semibold tracking-[0.01em] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#590B1A]"
        >
          Ouvre ton cadeau 🎁
        </button>

        {/* 6. Revealed message fading in on click */}
        {revealed && (
          <section
            aria-live="polite"
            className="animate-message-reveal w-full border-y border-[#D4AF37]/40 py-5 text-center"
          >
            <p className="font-body italic text-[23px] leading-[1.55] tracking-[0.01em] text-[#FFF8EE]">
              Je t’aime, aujourd’hui et tous les jours qui viennent
            </p>
          </section>
        )}

        {/* 7. Signature: "Ton homme", gold, 36px */}
        <footer className="pt-2 text-center">
          <p className="font-display text-[36px] leading-[1.2] text-[#D4AF37] gold-title-glow">
            Ton homme
          </p>
        </footer>
      </main>
    </div>
  );
}
