import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ text = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-pageBg p-6">
        <div className="relative">
          <Loader2 className="w-10 h-10 text-brand animate-spin mb-4 drop-shadow-[0_0_12px_rgba(232,255,71,0.45)]" />
        </div>
        <p className="text-sm font-medium text-textMuted tracking-wide">{text}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <Loader2 className="w-8 h-8 text-lavender animate-spin mb-3 drop-shadow-[0_0_10px_rgba(181,140,255,0.45)]" />
      <p className="text-xs font-medium text-textMuted tracking-wide">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
