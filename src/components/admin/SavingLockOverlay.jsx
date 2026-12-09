import React, { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function SavingLockOverlay({ active, label }) {
  useEffect(() => {
    if (!active) return;
    function handleBeforeUnload(e) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [active]);

  if (!active) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="fixed inset-0 z-40 flex items-center justify-center bg-gray-950/40 backdrop-blur-[1px]"
    >
      <div className="mx-4 flex max-w-sm items-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-lg">
        <Loader2 className="h-5 w-5 shrink-0 animate-spin text-gray-900" />
        <div>
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          <p className="text-xs text-gray-500">
            Please wait. Other actions are temporarily locked.
          </p>
        </div>
      </div>
    </div>
  );
}