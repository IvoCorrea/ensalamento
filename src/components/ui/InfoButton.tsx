"use client";

import { useState, useRef, useEffect } from "react";

interface InfoButtonProps {
  text: string;
  title?: string;
  align?: "left" | "right" | "center";
  variant?: "light" | "dark";
}

export default function InfoButton({
  text,
  title,
  align = "left",
  variant = "light",
}: InfoButtonProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const alignClass =
    align === "right"
      ? "right-0"
      : align === "center"
      ? "left-1/2 -translate-x-1/2"
      : "left-0";

  return (
    <span
      ref={ref}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label="Informações"
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-black transition-all cursor-pointer select-none ${
          variant === "dark"
            ? "bg-slate-800 text-blue-300 border border-slate-700 hover:bg-slate-700 hover:text-white"
            : "bg-slate-100 text-slate-600 border border-slate-300 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300"
        }`}
      >
        i
      </button>

      {open && (
        <span
          role="tooltip"
          className={`block absolute z-50 top-full mt-2 w-72 sm:w-80 p-3 rounded-xl bg-slate-900 text-slate-100 text-xs font-normal leading-relaxed shadow-xl border border-slate-700 ${alignClass}`}
        >
          {title && (
            <span className="block font-extrabold text-white mb-1 text-[11px] uppercase tracking-wider">
              {title}
            </span>
          )}
          <span className="block text-slate-200 font-normal">{text}</span>
        </span>
      )}
    </span>
  );
}
