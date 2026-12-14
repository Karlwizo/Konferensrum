import {useEffect, useState} from 'react';

interface BookingState {
  isBooked: boolean;
  bookedAt: number | null;
}

const STORAGE_KEY = 'conference_room_board_state_v1';

function loadInitialState(): BookingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {isBooked: false, bookedAt: null};
    }
    const parsed = JSON.parse(raw) as Partial<BookingState>;
    return {
      isBooked: Boolean(parsed.isBooked),
      bookedAt: typeof parsed.bookedAt === 'number' ? parsed.bookedAt : null,
    };
  } catch {
    return {isBooked: false, bookedAt: null};
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('sv-SE', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDate(date: Date): string {
  const formatted = date.toLocaleDateString('sv-SE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours} tim ${minutes} min`;
  }
  return `${minutes} min`;
}

export default function App() {
  const [booking, setBooking] = useState<BookingState>(() => loadInitialState());
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(booking));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [booking]);

  const handleToggle = () => {
    setBooking((prev) => {
      if (prev.isBooked) {
        return {isBooked: false, bookedAt: null};
      }
      return {isBooked: true, bookedAt: Date.now()};
    });
  };

  const {isBooked, bookedAt} = booking;

  const bookedSinceText =
    isBooked && bookedAt ? formatTime(new Date(bookedAt)) : null;
  const elapsedText =
    isBooked && bookedAt
      ? formatDuration(now.getTime() - bookedAt)
      : null;

  return (
    <main
      className={`relative flex h-dvh w-screen flex-col justify-between overflow-hidden select-none px-8 py-7 sm:px-14 sm:py-10 lg:px-20 lg:py-12 transition-colors duration-300 ease-out motion-reduce:transition-none ${
        isBooked
          ? 'bg-[#B91C1C] text-white'
          : 'bg-[#0B6B42] text-white'
      }`}
    >
      {/* Subtle architectural radial sheen for depth without clutter */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${
          isBooked
            ? 'bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.10),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(0,0,0,0.22),transparent_60%)]'
            : 'bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.12),transparent_55%),radial-gradient(circle_at_85%_85%,rgba(0,0,0,0.18),transparent_60%)]'
        }`}
      />

      {/* Top Architectural Header (unboxed metadata, zero controls) */}
      <header className="relative z-10 flex items-baseline justify-between gap-6 border-b border-white/20 pb-5">
        <div className="flex items-baseline gap-3 text-base sm:text-xl font-semibold tracking-tight text-white/95">
          <span>Konferensrum</span>
          <span aria-hidden="true" className="text-white/50">
            ·
          </span>
          <span className="font-medium text-white/85">Drop-in</span>
        </div>

        <div className="flex items-baseline gap-3 text-right">
          <span className="hidden sm:inline text-base lg:text-lg font-medium text-white/85">
            {formatDate(now)}
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline text-white/50"
          >
            ·
          </span>
          <time
            dateTime={now.toISOString()}
            className="font-mono-tabular text-2xl sm:text-3xl font-semibold tracking-tight text-white"
          >
            {formatTime(now)}
          </time>
        </div>
      </header>

      {/* Center Landscape Stage: Status + Single Large Action Button */}
      <section className="relative z-10 flex flex-1 flex-col md:flex-row items-center justify-center md:justify-between gap-10 md:gap-14 py-6">
        {/* Left / Primary Status Readout */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-2xl">
          <h1 className="text-[clamp(4.25rem,11vw,8.75rem)] font-extrabold tracking-tight leading-[0.95] text-white [text-wrap:balance]">
            {isBooked ? 'Bokat' : 'Ledigt'}
          </h1>

          <p className="mt-4 sm:mt-5 text-lg sm:text-2xl lg:text-[1.65rem] font-medium text-white/95 leading-snug">
            {isBooked
              ? 'Rummet används just nu.'
              : 'Rummet är fritt att använda direkt.'}
          </p>

          {isBooked && bookedSinceText && elapsedText ? (
            <p className="mt-2.5 font-mono-tabular text-sm sm:text-base font-medium text-white/85">
              Bokat sedan {bookedSinceText} · {elapsedText}
            </p>
          ) : (
            <p className="mt-2.5 text-sm sm:text-base font-medium text-white/85">
              Tryck på Boka för att markera rummet som upptaget
            </p>
          )}
        </div>

        {/* Right / Single Huge Tactile Action Button */}
        <div className="flex shrink-0 items-center justify-center">
          <button
            type="button"
            onClick={handleToggle}
            aria-pressed={isBooked}
            className={`group relative flex min-h-[112px] min-w-[260px] sm:min-h-[136px] sm:min-w-[320px] lg:min-h-[156px] lg:min-w-[360px] cursor-pointer touch-manipulation items-center justify-center rounded-3xl px-12 py-8 text-[clamp(2rem,4.2vw,3.25rem)] font-bold tracking-tight whitespace-nowrap shadow-[0_20px_50px_rgba(0,0,0,0.28)] transition-transform duration-150 ease-out active:scale-[0.96] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-4 motion-reduce:transition-none ${
              isBooked
                ? 'bg-white text-[#991B1B] hover:bg-red-50 focus-visible:ring-offset-[#B91C1C]'
                : 'bg-white text-[#085232] hover:bg-emerald-50 focus-visible:ring-offset-[#0B6B42]'
            }`}
          >
            {isBooked ? 'Avboka' : 'Boka'}
          </button>
        </div>
      </section>

      {/* Quiet Bottom Baseline */}
      <footer className="relative z-10 flex items-center justify-between border-t border-white/20 pt-4 text-xs sm:text-sm font-medium text-white/80">
        <span>Obokningsbart rum · Ingen förhandsbokning krävs</span>
        <span className="hidden sm:inline">
          {isBooked
            ? 'Tryck på Avboka när mötet är slut'
            : 'Tillgängligt för spontana möten'}
        </span>
      </footer>
    </main>
  );
}
