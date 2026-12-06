import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Buttons look like stamped wooden trail signs: solid fill, ink border, hard offset shadow
 * that "presses" flat when tapped. Min height 44px for thumbs.
 */
export const buttonVariants = cva(
  "inline-flex min-h-11 select-none items-center justify-center gap-2 rounded-[var(--radius-control)] border-[1.5px] px-4 text-[15px] font-semibold transition-[transform,box-shadow] duration-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:h-[18px] [&_svg]:w-[18px]",
  {
    variants: {
      variant: {
        cta: "border-[var(--ink-900)] bg-cta text-cta-text shadow-[var(--shadow-paper)]",
        primary:
          "border-[var(--ink-900)] bg-primary text-primary-text shadow-[var(--shadow-paper)] dark:border-transparent",
        outline: "border-line-strong bg-transparent text-text hover:bg-raised",
        ghost: "border-transparent bg-transparent text-text hover:bg-raised",
        danger:
          "border-[var(--ink-900)] bg-danger text-danger-text shadow-[var(--shadow-paper)] dark:border-transparent",
      },
      size: {
        sm: "min-h-9 px-3 text-sm",
        md: "",
        lg: "min-h-13 px-6 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}

/** Small rounded label: status tags, filters, categories. */
export function Chip({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "good" | "info" | "warn" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "border-line-strong text-text",
    good: "border-success text-success",
    info: "border-info text-info",
    warn: "border-accent text-accent",
    danger: "border-danger text-danger",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border-[1.5px] border-dashed px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
