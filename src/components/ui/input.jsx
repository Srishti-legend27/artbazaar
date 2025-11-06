import React, { forwardRef } from "react";
import { cn } from "./utils";

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm shadow-sm outline-none",
        "focus:ring-2 focus:ring-black/10 focus:border-slate-400",
        className
      )}
      {...props}
    />
  );
});
