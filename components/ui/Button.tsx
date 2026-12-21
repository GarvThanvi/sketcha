import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
}

export default function Button({
  icon,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm leading-none font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_14px_-4px_rgb(79_70_229/0.55)] transition duration-150 select-none hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-95 [&>svg]:size-4 [&>svg]:shrink-0 ${className}`}
      {...props}
    >
      {icon}
      <span className="block leading-none">{children}</span>
    </button>
  );
}
