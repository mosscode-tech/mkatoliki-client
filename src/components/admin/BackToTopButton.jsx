import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTopButton({ threshold = 300, disabled = false }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > threshold);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  if (!visible) return null;

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={scrollToTop}
      aria-label="Back to top"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <ArrowUp className="h-4 w-4" />
      <span>Top</span>
    </button>
  );
}