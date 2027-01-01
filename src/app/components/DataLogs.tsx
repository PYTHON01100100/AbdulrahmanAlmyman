"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export interface DataLog {
  timestamp: string; // YYYY.MM.DD_HH:MM
  text: string;
  href?: string; // optional source link
  mount?: string; // hidden article: a [ MOUNT_&_READ ] button opens it
}

const PAGE_SIZE = 5;

// Terminal feedback shown before a hidden log opens (1.2 s in total).
const MOUNT_STEPS = [
  "EXTRACTING year_2026.tar.gz...",
  "MOUNTING /dev/memory_2026... [OK]",
];
const STEP_MS = 600;

function MountButton({ target }: { target: string }) {
  const router = useRouter();
  const [step, setStep] = useState(-1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const mount = () => {
    if (step >= 0) return;
    setStep(0);
    timers.current.push(
      setTimeout(() => setStep(1), STEP_MS),
      setTimeout(() => router.push(target), STEP_MS * MOUNT_STEPS.length),
    );
  };

  return (
    <>
      {" "}
      <button
        type="button"
        onClick={mount}
        className="underline cursor-pointer"
        aria-label="Mount and read the hidden 2026 log"
      >
        [ MOUNT_&amp;_READ ]
      </button>
      {step >= 0 && (
        <span className="block mt-1 text-terminal-comment" aria-live="polite">
          {MOUNT_STEPS.slice(0, step + 1).map((line) => (
            <span key={line} className="block">
              &gt; {line}
            </span>
          ))}
          <span className="nier-blink">_</span>
        </span>
      )}
    </>
  );
}

export default function DataLogs({ logs }: { logs: DataLog[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const shown = logs.slice(0, visible);
  const hasMore = visible < logs.length;

  return (
    <ul className="ml-6 mt-4 mb-4 max-w-[560px] nier-box p-3 text-sm">
      {shown.map((log) => (
        <li key={log.timestamp + log.text} className="nier-row mb-2 px-1">
          <span className="text-terminal-comment">
            TIMESTAMP: [{log.timestamp}]
          </span>
          <br />
          &gt; {log.text}
          {log.href && (
            <>
              {" "}
              <a
                href={log.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                [ SOURCE ]
              </a>
            </>
          )}
          {log.mount && <MountButton target={log.mount} />}
        </li>
      ))}
      <li className="mt-3 flex items-center justify-between gap-2 text-terminal-comment">
        <span>
          &gt; {shown.length}/{logs.length} logs
          <span className="nier-blink">_</span>
        </span>
        {hasMore ? (
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="nier-box px-2 py-0.5 cursor-pointer"
          >
            [ LOAD MORE ]
          </button>
        ) : (
          logs.length > PAGE_SIZE && (
            <button
              type="button"
              onClick={() => setVisible(PAGE_SIZE)}
              className="nier-box px-2 py-0.5 cursor-pointer"
            >
              [ COLLAPSE ]
            </button>
          )
        )}
      </li>
    </ul>
  );
}
