
import React from 'react';

interface IconProps {
    width?: number;
    height?: number;
    className?: string;
}

export const SearchIcon: React.FC<IconProps> = ({ width = 24, height = 24, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-search ${className || ''}`}>
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" x2="16.65" y1="21" y2="16.65"></line>
    </svg>
);
