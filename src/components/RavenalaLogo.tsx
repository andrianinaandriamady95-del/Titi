/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface RavenalaLogoProps {
  className?: string;
  strokeWidth?: number;
}

export const RavenalaLogo: React.FC<RavenalaLogoProps> = ({ 
  className = "w-6 h-6",
  strokeWidth = 2
}) => {
  return (
    <svg 
      viewBox="0 0 24 24" 
      className={className} 
      fill="none" 
      stroke="currentColor" 
      strokeWidth={strokeWidth} 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      {/* Symmetrical fan leaves representing Madagascar's famous Ravenala (Traveller's Palm) */}
      <path d="M12 22V13" strokeWidth={strokeWidth + 0.5} />
      
      {/* Left side fronds */}
      <path d="M12 13C12 13 9 9 3 10" />
      <path d="M12 13C12 13 7 7 4 5" />
      <path d="M12 13C12 13 6 5 8 2.5" />
      <path d="M12 13C12 13 9.5 4 12 1.5" strokeWidth={strokeWidth + 0.2} />
      
      {/* Right side fronds */}
      <path d="M12 13C12 13 15 9 21 10" />
      <path d="M12 13C12 13 17 7 20 5" />
      <path d="M12 13C12 13 18 5 16 2.5" />
    </svg>
  );
};
