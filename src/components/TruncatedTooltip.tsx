"use client";

import * as React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { cn } from "../lib/cn";

export interface TruncatedTooltipProps extends React.HTMLAttributes<HTMLElement> {
  /** The text content to display and check for truncation */
  text: string;
  /** Custom element tag to render as. Default: 'span' */
  as?: "span" | "div" | "p" | "h4" | "h3";
  /** Maximum width class (e.g. 'max-w-[200px]', 'max-w-xs'). Defaults to 'truncate block' */
  className?: string;
  /** Tooltip placement side */
  side?: "top" | "bottom" | "left" | "right";
  /** Optional custom tooltip content if different from text */
  tooltipContent?: React.ReactNode;
}

/**
 * Reusable TruncatedTooltip component.
 * Automatically detects if the text has overflowed (dots / ellipsis).
 * Displays a styled color-mode-aware tooltip ONLY when the text is actually truncated.
 */
export function TruncatedTooltip({
  text,
  as: Component = "span",
  className,
  side = "top",
  tooltipContent,
  ...props
}: TruncatedTooltipProps) {
  const [isTruncated, setIsTruncated] = React.useState(false);
  const textRef = React.useRef<HTMLElement>(null);

  const checkTruncation = React.useCallback(() => {
    const el = textRef.current;
    if (el) {
      setIsTruncated(el.scrollWidth > el.clientWidth);
    }
  }, []);

  React.useEffect(() => {
    checkTruncation();
    window.addEventListener("resize", checkTruncation);
    return () => window.removeEventListener("resize", checkTruncation);
  }, [checkTruncation, text]);

  const element = React.createElement(
    Component,
    {
      ...props,
      ref: textRef,
      onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
        checkTruncation();
        props.onMouseEnter?.(e);
      },
      className: cn(
        "truncate block min-w-0 print:whitespace-normal print:overflow-visible print:break-words",
        className,
      ),
    },
    text,
  );

  return (
    <Tooltip open={isTruncated ? undefined : false}>
      <TooltipTrigger asChild>{element}</TooltipTrigger>
      {isTruncated && (
        <TooltipContent
          side={side}
          className="max-w-xs sm:max-w-md break-words text-xs font-medium z-50 bg-popover text-popover-foreground border border-border/80 shadow-md dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800"
        >
          {tooltipContent ?? <p className="leading-snug">{text}</p>}
        </TooltipContent>
      )}
    </Tooltip>
  );
}

export default TruncatedTooltip;
