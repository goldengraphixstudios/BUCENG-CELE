"use client";

import { ReactNode } from "react";

interface CollapsibleProps {
  open: boolean;
  children: ReactNode;
}

export default function Collapsible({ open, children }: CollapsibleProps) {
  return (
    <div
      className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-out ${
        open ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0"
      }`}
    >
      <div className="pt-3">{children}</div>
    </div>
  );
}
