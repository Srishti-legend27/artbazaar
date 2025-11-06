import React, { createContext, useContext, useState } from "react";
import { cn } from "./utils";

const SheetCtx = createContext(null);

export function Sheet({ defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <SheetCtx.Provider value={{ open, setOpen }}>{children}</SheetCtx.Provider>
  );
}

export function SheetTrigger({ asChild, children }) {
  const { setOpen } = useContext(SheetCtx);
  const child = React.Children.only(children);
  const props = { onClick: () => setOpen(true) };
  return asChild ? React.cloneElement(child, props) : <button {...props}>{children}</button>;
}

export function SheetContent({ className, side = "right", children }) {
  const { open, setOpen } = useContext(SheetCtx);
  if (!open) return null;

  const sides = {
    right: "right-0 top-0 h-full w-[420px] sm:w-[480px]",
    left: "left-0 top-0 h-full w-[420px] sm:w-[480px]",
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setOpen(false)} />
      <div
        className={cn(
          "fixed z-50 bg-white shadow-2xl border-l p-4 overflow-auto",
          sides[side],
          className
        )}
      >
        {children}
      </div>
    </>
  );
}

export const SheetHeader = (p) => <div className="mb-2" {...p} />;
export const SheetTitle = (p) => <h3 className="text-lg font-semibold" {...p} />;
