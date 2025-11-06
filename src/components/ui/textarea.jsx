import React, { forwardRef } from "react";
import { cn } from "./utils";

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full min-h-[90px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none",
        "focus:ring-2 focus:ring-black/10 focus:border-slate-400",
        className
      )}
      {...props}
    />
  );
});
