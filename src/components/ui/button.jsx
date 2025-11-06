import React, { forwardRef } from "react";
import { cn } from "./utils";

export function Button(
  { asChild, className, variant = "default", size = "default", ...props },
  ref
) {
  const base =
    "inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium transition-all border shadow-sm hover:shadow";
  const variants = {
    default: "bg-black text-white border-black/10 hover:bg-black/90",
    secondary: "bg-white text-black border-slate-200 hover:bg-slate-50",
    outline: "bg-transparent text-black border-slate-300 hover:bg-slate-50",
    destructive: "bg-red-600 text-white border-red-700 hover:bg-red-700",
    ghost: "bg-transparent border-transparent hover:bg-slate-100",
  };
  const sizes = {
    default: "h-10",
    sm: "h-8 text-xs px-3",
    lg: "h-12 text-base px-5",
    icon: "h-9 w-9 p-0",
  };
  const Cmp = asChild ? "span" : "button";
  return (
    <Cmp
      ref={ref}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
export default forwardRef(Button);
