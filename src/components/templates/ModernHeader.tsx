import React from 'react';

interface ModernHeaderProps {
  businessData: any;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export const ModernHeader: React.FC<ModernHeaderProps> = ({
  businessData,
  customColors
}) => {
  return (
    <>
      <div className="absolute inset-0 bg-black/5"></div>
      {/* Animated floating shapes */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-white/20 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
      <div className="absolute top-20 right-20 w-16 h-16 bg-white/15 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
      <div className="absolute bottom-20 left-20 w-24 h-24 bg-white/25 rounded-full animate-bounce" style={{ animationDelay: '1s' }}></div>
      <div className="absolute bottom-10 right-10 w-12 h-12 bg-white/20 rounded-full animate-bounce" style={{ animationDelay: '1.5s' }}></div>
      
      {/* Animated gradient lines */}
      <div className="absolute top-1/4 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
      <div className="absolute bottom-1/4 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      {/* Modern geometric shapes */}
      <div className="absolute top-1/3 left-1/4 w-8 h-8 bg-white/20 transform rotate-45 animate-spin" style={{ animationDuration: '20s' }}></div>
      <div className="absolute bottom-1/3 right-1/4 w-6 h-6 bg-white/15 transform rotate-45 animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }}></div>
    </>
  );
}; 