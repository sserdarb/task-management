
import React from 'react';

interface IconProps {
    width?: number;
    height?: number;
    className?: string;
}

export const ChevronRightIcon: React.FC<IconProps> = ({ width = 24, height = 24, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-chevron-right ${className || ''}`}>
        <path d="m9 18 6-6-6-6"></path>
    </svg>
);
