import React from 'react';
import { useMindly } from '../context/MindlyContext';

export const Toast = () => {
  const { activeToast } = useMindly();

  if (!activeToast) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce pointer-events-none">
      <div className="bg-inverse-surface text-inverse-on-surface px-5 py-2.5 rounded-full shadow-lg border-2 border-outline flex items-center gap-2 font-label-bold text-sm">
        <span
          className="material-symbols-outlined text-primary-fixed"
          style={{ fontVariationSettings: '"FILL" 1' }}
        >
          {activeToast.icon || 'check_circle'}
        </span>
        <span>{activeToast.message}</span>
      </div>
    </div>
  );
};
