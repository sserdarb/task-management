
import React from 'react';

interface IconProps {
    width?: number;
    height?: number;
    className?: string;
}

export const SendIcon: React.FC<IconProps> = ({ width = 16, height = 16, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m22 2-7 20-4-9-9-4Z"></path>
        <path d="M22 2 11 13"></path>
    </svg>
);
