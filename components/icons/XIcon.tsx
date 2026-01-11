
import React from 'react';

interface IconProps {
    width?: number;
    height?: number;
    className?: string;
}

export const XIcon: React.FC<IconProps> = ({ width = 24, height = 24, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-x ${className || ''}`}>
        <path d="M18 6 6 18"></path>
        <path d="m6 6 12 12"></path>
    </svg>
);
