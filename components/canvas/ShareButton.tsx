"use client";

interface ShareButtonProps {
  handleShareClick: () => void;
}

export default function ShareButton({ handleShareClick }: ShareButtonProps) {
  return (
    <div className="pointer-events-none fixed top-5 right-5 z-10">
      <button
        type="button"
        aria-label="Share"
        className="pointer-events-auto flex h-10 animate-toolbar-rise cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm leading-none font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_14px_-4px_rgb(79_70_229/0.55)] transition duration-150 select-none hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-95"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 shrink-0"
          aria-hidden
        >
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
        </svg>
        <button className="block leading-none" onClick={handleShareClick}>
          Share
        </button>
      </button>
    </div>
  );
}
