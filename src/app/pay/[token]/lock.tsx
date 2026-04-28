import { Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { formatDuration } from "@/lib/format";

/** Why nothing else can pay this order now, and for how long. */
export function LockNotice({ msLeft }: { msLeft: number }) {
  return (
    <div className="flex gap-3 rounded-xl p-4 ring-1 ring-border">
      <Lock aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Cara bayar lain dikunci</p>
        <p>
          Hasil dari OVO belum pasti. Kunci ini mencegah Anda membayar dua kali.
        </p>
        <p className="font-medium tabular-nums">
          Kunci berakhir dalam <TimeLeft msLeft={msLeft} />
        </p>
      </div>
    </div>
  );
}

export function TimeLeft({ msLeft }: { msLeft: number }) {
  const seconds = useSecondsLeft(msLeft);
  return (
    // A timer is not read aloud each second.
    <span role="timer" className="inline-block">
      {formatDuration(seconds)}
    </span>
  );
}

/** Counts without the clock of the device, which may be wrong. */
function useSecondsLeft(msLeft: number) {
  const [seconds, setSeconds] = useState(Math.max(0, Math.ceil(msLeft / 1000)));
  const end = useRef(Infinity);

  useEffect(() => {
    // The answer was on its way for a while, so the earliest end is the best.
    end.current = Math.min(end.current, performance.now() + msLeft);
    const timer = setInterval(() => {
      const left = end.current - performance.now();
      setSeconds(Math.max(0, Math.ceil(left / 1000)));
    }, 250);
    return () => clearInterval(timer);
  }, [msLeft]);

  return seconds;
}
