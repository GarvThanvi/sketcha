"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Button from "../ui/Button";

interface ShareModalProps {
  boardToken: string;
  onClose: () => void;
}

type CopyStatus = "idle" | "copied" | "failed";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export default function ShareModal({ boardToken, onClose }: ShareModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resetTimerRef = useRef<number | undefined>(undefined);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");

  const shareUrl = `${window.location.origin}/board/${encodeURIComponent(boardToken)}`;

  useEffect(() => {
    dialogRef.current?.showModal();
    return () => window.clearTimeout(resetTimerRef.current);
  }, []);

  const close = () => dialogRef.current?.close();

  const handleCopy = async () => {
    window.clearTimeout(resetTimerRef.current);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus("copied");
      resetTimerRef.current = window.setTimeout(
        () => setCopyStatus("idle"),
        2000,
      );
    } catch {
      // The clipboard can be blocked, so select the link for a manual copy.
      setCopyStatus("failed");
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  const isCopied = copyStatus === "copied";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="share-title"
      aria-describedby="share-description"
      onClose={onClose}
      onMouseDown={(e) => {
        // The content fills the dialog, so only the backdrop targets it directly.
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md animate-toolbar-rise rounded-2xl border border-slate-900/8 bg-white p-0 text-slate-900 shadow-[0_24px_64px_-16px_rgb(15_23_42/0.35)] backdrop:bg-slate-900/30 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="share-title" className="text-lg font-semibold">
            Share this board
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="-mr-2 grid size-9 cursor-pointer place-items-center rounded-xl text-slate-500 transition duration-150 hover:bg-slate-900/5 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 [&>svg]:size-5"
          >
            <Icon>
              <path d="M6 6l12 12M18 6 6 18" />
            </Icon>
          </button>
        </div>

        <p id="share-description" className="mt-1 text-sm text-slate-600">
          Anyone with the link can edit this board.
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <input
            ref={inputRef}
            readOnly
            value={shareUrl}
            aria-label="Board link"
            onFocus={(e) => e.currentTarget.select()}
            className="h-10 min-w-0 shrink-0 rounded-xl border border-slate-900/10 bg-slate-50 px-3 text-sm text-ellipsis text-slate-700 focus-visible:outline-2 focus-visible:outline-indigo-500 sm:flex-1"
          />
          <Button
            onClick={handleCopy}
            className="sm:w-32"
            icon={
              <Icon>
                {isCopied ? (
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                ) : (
                  <>
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15H4V6a2 2 0 0 1 2-2h9v1" />
                  </>
                )}
              </Icon>
            }
          >
            {isCopied ? "Copied!" : "Copy link"}
          </Button>
        </div>

        <p
          role="status"
          className={
            copyStatus === "failed" ? "mt-3 text-sm text-red-600" : "sr-only"
          }
        >
          {isCopied && "Link copied to clipboard"}
          {copyStatus === "failed" &&
            "Couldn’t copy automatically. Copy the selected link instead."}
        </p>
      </div>
    </dialog>
  );
}
