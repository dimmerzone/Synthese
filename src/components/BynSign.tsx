import React from 'react';

interface BynSignProps {
  className?: string;
}

export const BynSign: React.FC<BynSignProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center justify-center font-display font-bold relative select-none ${className}`}>
      <span className="relative inline-block leading-none">
        Б
        <span className="absolute left-[-15%] right-[-15%] top-[50%] -translate-y-1/2 h-[1.8px] bg-current rounded-full pointer-events-none" />
      </span>
    </span>
  );
};
