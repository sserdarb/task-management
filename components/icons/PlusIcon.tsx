
import React from 'react';

interface IconProps {
    width?: number;
    height?: number;
    className?: string;
}

export const PlusIcon: React.FC<IconProps> = ({ width = 20, height = 20, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-plus ${className || ''}`}>
        <path d="M5 12h14"></path>
        <path d="M12 5v14"></path>
    </svg>
);
