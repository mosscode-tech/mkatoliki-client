import React from "react";
import { ShieldCheck, LogOut, Loader2 } from "lucide-react";

export default function AdminHeader({
  email,
  saving,
  savingLabel,
  disabled,
  onLogout,
}) {
  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-gray-800 sm:mt-0" />
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
              Admin Dashboard
            </h1>
            <p className="truncate text-xs text-gray-500 sm:text-sm">
              Signed in as {email}.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={onLogout}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <LogOut className="h-4 w-4" /> Log Out
        </button>
      </div>

      {saving && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900"
        >
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <span>{savingLabel}</span>
        </div>
      )}
    </>
  );
}