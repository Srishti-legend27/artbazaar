import React, { createContext, useContext } from "react";
import { cn } from "./utils";

const DialogCtx = createContext({ open: false, onOpenChange: () => {} });

export function Dialog({ open, onOpenChange, children }) {
  return (
    <DialogCtx.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogCtx.Provider>
  );
}

export function DialogTrigger({ asChild, children }) {
  const { onOpenChange } = useContext(DialogCtx);
  const child = React.Children.only(children);
  const props = { onClick: () => onOpenChange?.(true) };
  return asChild ? React.cloneElement(child, props) : <button {...props}>{children}</button>;
}

export function DialogContent({ className, children }) {
  const { open, onOpenChange } = useContext(DialogCtx);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => onOpenChange?.(false)}
      />
      <div
        className={cn(
          "relative z-10 w-[90%] max-w-xl rounded-2xl bg-white p-4 shadow-2xl",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ className, ...props }) {
  return <div className={cn("mb-2", className)} {...props} />;
}
export function DialogTitle({ className, ...props }) {
  return <h2 className={cn("text-xl font-semibold", className)} {...props} />;
}
export const DialogDescription = (p) => null; // not used
