
import React from 'react';

interface IconProps {
    width?: number;
    height?: number;
    className?: string;
}

export const CogIcon: React.FC<IconProps> = ({ width = 18, height = 18, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-cog ${className || ''}`}>
        <path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"></path>
        <path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"></path>
        <path d="M12 2v2"></path>
        <path d="M12 22v-2"></path>
        <path d="m17 20.66-1-1.73"></path>
        <path d="m11 10.27 1 1.73"></path>
        <path d="m7 20.66 1-1.73"></path>
        <path d="m13 10.27-1 1.73"></path>
        <path d="M5 17H3"></path>
        <path d="M21 7h-2"></path>
        <path d="m7 3.34 1 1.73"></path>
        <path d="m13 13.73-1-1.73"></path>
        <path d="m17 3.34-1 1.73"></path>
        <path d="m11 13.73 1-1.73"></path>
        <path d="M5 7H3"></path>
        <path d="M21 17h-2"></path>
    </svg>
);
