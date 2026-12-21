"use client";

import Button from "../ui/Button";

interface ShareButtonProps {
  handleShareClick: () => void;
}

export default function ShareButton({ handleShareClick }: ShareButtonProps) {
  return (
    <div className="pointer-events-none fixed top-5 right-5 z-10">
      <Button
        className="pointer-events-auto animate-toolbar-rise"
        onClick={handleShareClick}
        icon={
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="18" cy="5" r="2.5" />
            <circle cx="6" cy="12" r="2.5" />
            <circle cx="18" cy="19" r="2.5" />
            <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
          </svg>
        }
      >
        Share
      </Button>
    </div>
  );
}
