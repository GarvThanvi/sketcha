"use client";

import { Fragment, type ReactNode } from "react";
import type { Tool } from "../../types/canvas";

type ToolbarProps = {
  tool: Tool;
  onSelectTool: (tool: Tool) => void;
};

type ToolItem = {
  value: Tool;
  label: string;
  shortcut?: string;
  icon: ReactNode;
};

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

const tools: ToolItem[] = [
  {
    value: "selection",
    label: "Select",
    icon: (
      <Icon>
        <path d="M4.04 4.6a.5.5 0 0 1 .56-.56l15 6.1a.5.5 0 0 1-.04.94l-5.9 1.83a1 1 0 0 0-.66.66l-1.83 5.9a.5.5 0 0 1-.94.04z" />
      </Icon>
    ),
  },
  {
    value: "Rectangle",
    label: "Rectangle",
    shortcut: "R",
    icon: (
      <Icon>
        <rect x="2.5" y="6" width="19" height="12" rx="2" />
      </Icon>
    ),
  },
  {
    value: "Square",
    label: "Square",
    shortcut: "S",
    icon: (
      <Icon>
        <rect x="4.5" y="4.5" width="15" height="15" rx="2" />
      </Icon>
    ),
  },
  {
    value: "Circle",
    label: "Circle",
    shortcut: "C",
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="8.5" />
      </Icon>
    ),
  },
  {
    value: "Line",
    label: "Line",
    shortcut: "L",
    icon: (
      <Icon>
        <path d="M6.5 17.5 17.5 6.5" />
        <circle cx="5" cy="19" r="1.75" />
        <circle cx="19" cy="5" r="1.75" />
      </Icon>
    ),
  },
  {
    value: "Text",
    label: "Text",
    shortcut: "T",
    icon: (
      <Icon>
        <path d="M5 7V5h14v2" />
        <path d="M12 5v14" />
        <path d="M9 19h6" />
      </Icon>
    ),
  },
];

export default function Toolbar({ tool, onSelectTool }: ToolbarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-8 z-10 flex justify-center">
      <div
        role="toolbar"
        aria-label="Drawing tools"
        className="pointer-events-auto flex animate-toolbar-rise items-center gap-0.5 rounded-[18px] border border-slate-900/8 bg-white/90 p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.6),0_1px_2px_rgb(15_23_42/0.05),0_12px_32px_-8px_rgb(15_23_42/0.18)] backdrop-blur-md backdrop-saturate-150 select-none"
      >
        {tools.map(({ value, label, shortcut, icon }) => {
          const isActive = tool === value;
          return (
            <Fragment key={value}>
              <button
                type="button"
                onClick={() => onSelectTool(value)}
                aria-pressed={isActive}
                aria-label={shortcut ? `${label} (${shortcut})` : label}
                className={`group relative grid size-[42px] cursor-pointer place-items-center rounded-xl transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-90 [&>svg]:size-5 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_14px_-4px_rgb(79_70_229/0.55)]"
                    : "text-slate-500 hover:bg-slate-900/5 hover:text-slate-900"
                }`}
              >
                {icon}
                <span
                  role="presentation"
                  className="pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 flex -translate-x-1/2 translate-y-1 items-center gap-2 rounded-lg bg-slate-900 py-1.5 pr-2 pl-2.5 text-xs font-medium whitespace-nowrap text-slate-50 opacity-0 shadow-lg transition duration-100 group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-250 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 after:absolute after:top-full after:left-1/2 after:-ml-[5px] after:border-[5px] after:border-transparent after:border-t-slate-900"
                >
                  {label}
                  {shortcut && (
                    <kbd className="grid h-[18px] min-w-[18px] place-items-center rounded bg-white/12 px-1 font-sans text-[11px] font-semibold text-slate-300">
                      {shortcut}
                    </kbd>
                  )}
                </span>
              </button>
              {value === "selection" && (
                <span className="mx-1.5 h-[22px] w-px bg-slate-900/10" aria-hidden />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
