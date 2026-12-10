import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

/**
 * Single-slot non-overlapping notification banner that auto-dismisses
 * cleanly after ~4s for success alerts (and ~6.5s for errors) while keeping
 * a manual close button.
 */
export default function ToastBanner({ notification, onDismiss, durationMs = 4000 }) {
  useEffect(() => {
    if (!notification) return undefined;
    const ms = notification.type === 'error' ? Math.max(durationMs, 6500) : durationMs;
    const timer = setTimeout(() => {
      if (onDismiss) onDismiss();
    }, ms);
    return () => clearTimeout(timer);
  }, [notification, durationMs, onDismiss]);

  if (!notification || !notification.text) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto animate-in fade-in slide-in-from-bottom-2 duration-150"
    >
      <div
        className={`px-4 py-3 rounded-lg border shadow-lg text-xs font-medium flex items-center justify-between gap-3 ${
          isSuccess
            ? 'bg-[#1C2927] border-[#0F9F8F] text-[#E5F5F1]'
            : 'bg-[#1C2927] border-[#EF4444] text-[#E5F5F1]'
        }`}
      >
        <div className="flex items-center space-x-2.5 min-w-0">
          {isSuccess ? (
            <CheckCircle2 className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0" />
          )}
          <span className="leading-snug break-words">{notification.text}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close notification"
          className="p-1 rounded text-[#A7B8B3] hover:text-[#E5F5F1] hover:bg-[#16211F] transition-colors cursor-pointer flex-shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
