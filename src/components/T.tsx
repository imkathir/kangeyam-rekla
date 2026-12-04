import type { CSSProperties, ReactNode } from "react";
import { fmtDateEn, fmtDateTa } from "@/lib/format";

/**
 * Language-aware text. Both languages are rendered; CSS hides the one that is not
 * selected (see `.ta-only` / `.en-only` in globals.css, driven by `<html data-lang>`).
 * That keeps every component usable from both server and client code — no context needed.
 */

type Props = {
  ta: ReactNode;
  en: ReactNode;
  className?: string;
  taClass?: string;
  enClass?: string;
  /** Put both versions on one line (stacked by default). */
  inline?: boolean;
  style?: CSSProperties;
};

export function T({ ta, en, className = "", taClass = "", enClass = "", inline = false, style }: Props) {
  if (inline)
    return (
      <span className={className} style={style}>
        <span className={`ta-only ${taClass}`}>{ta}</span>
        <span className={`en-only ${enClass}`}>{en}</span>
      </span>
    );
  return (
    <span className={`flex flex-col leading-tight ${className}`} style={style}>
      <span className={`ta-only ${taClass}`}>{ta}</span>
      <span className={`en-only ${enClass}`}>{en}</span>
    </span>
  );
}

/** Tamil-only text. */
export function Ta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`ta-only font-tamil ${className}`}>{children}</span>;
}

/** English-only text. */
export function En({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`en-only ${className}`}>{children}</span>;
}

/** Renders both date formats and shows the matching one. */
export function Dates({ d, className = "" }: { d?: string | null; className?: string }) {
  return (
    <>
      <span className={`ta-only font-tamil ${className}`}>{fmtDateTa(d)}</span>
      <span className={`en-only ${className}`}>{fmtDateEn(d)}</span>
    </>
  );
}
