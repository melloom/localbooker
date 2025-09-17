import React from 'react';

interface ElegantHeaderProps {
  businessData: any;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export const ElegantHeader: React.FC<ElegantHeaderProps> = ({
  businessData,
  customColors
}) => {
  return (
    <>
      {/* Editorial-Style Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50/80 via-white/60 to-amber-50/40"></div>
      
      {/* Magazine-Style Decorative Elements */}
      {/* Top Left Corner - Editorial Style */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-amber-200/30 to-orange-200/20 transform -translate-x-16 -translate-y-16 rotate-45"></div>
      
      {/* Top Right Corner - Different Shape */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-rose-200/30 to-pink-200/20 transform translate-x-12 -translate-y-12 rotate-12"></div>
      
      {/* Bottom Left - Geometric Pattern */}
      <div className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-br from-emerald-200/30 to-teal-200/20 transform -translate-x-10 translate-y-10 -rotate-12"></div>
      
      {/* Bottom Right - Different Geometric */}
      <div className="absolute bottom-0 right-0 w-28 h-28 bg-gradient-to-br from-purple-200/30 to-indigo-200/20 transform translate-x-14 translate-y-14 rotate-45"></div>
      
      {/* Editorial Border Lines - More Sophisticated */}
      <div className="absolute top-1/3 left-0 w-40 h-0.5 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent"></div>
      <div className="absolute top-1/3 right-0 w-40 h-0.5 bg-gradient-to-l from-transparent via-rose-400/60 to-transparent"></div>
      <div className="absolute bottom-1/3 left-0 w-32 h-0.5 bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent"></div>
      <div className="absolute bottom-1/3 right-0 w-32 h-0.5 bg-gradient-to-l from-transparent via-purple-400/60 to-transparent"></div>
      
      {/* Editorial Corner Accents - More Refined */}
      <div className="absolute top-12 left-12 w-3 h-3 bg-amber-500/40 transform rotate-45"></div>
      <div className="absolute top-12 right-12 w-2 h-2 bg-rose-500/40 transform rotate-45"></div>
      <div className="absolute bottom-12 left-12 w-2 h-2 bg-emerald-500/40 transform rotate-45"></div>
      <div className="absolute bottom-12 right-12 w-3 h-3 bg-purple-500/40 transform rotate-45"></div>
      
      {/* Magazine-Style Center Accents */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-px h-16 bg-gradient-to-b from-transparent via-rose-500/50 to-transparent"></div>
      
      {/* Editorial Text Accents */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-amber-600/20 font-serif text-xs tracking-widest uppercase">
        Premium Service
      </div>
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-rose-600/20 font-serif text-xs tracking-widest uppercase">
        Excellence Guaranteed
      </div>
    </>
  );
}; 