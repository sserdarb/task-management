import React from 'react';

interface IconProps {
    width?: number;
    height?: number;
    className?: string;
}

export const GoogleCalendarIcon: React.FC<IconProps> = ({ width = 24, height = 24, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="none" className={className}>
        <path d="M12 12H18V18H12V12Z" fill="#34A853"/>
        <path d="M12 6H18V12H12V6Z" fill="#4285F4"/>
        <path d="M6 12H12V18H6V12Z" fill="#FBBC04"/>
        <path d="M12 11.9999L6 12V6H12V11.9999Z" fill="#EA4335"/>
        <path d="M13 3V1H11V3H5V5H2V9H5V15H2V19H5V21H7V23H9V21H15V23H17V21H19V19H22V15H19V9H22V5H19V3H13ZM17 19H7V5H17V19Z" fill="#4A4A4A"/>
    </svg>
);