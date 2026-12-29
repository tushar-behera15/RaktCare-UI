"use client";

import { useId } from "react";

interface AnimatedBloodDropProps {
    size?: "sm" | "md" | "lg";
    className?: string;
}

const SIZE_CLASSES = {
    sm: "h-10 w-10",
    md: "h-14 w-14",
    lg: "h-20 w-20",
};

export function AnimatedBloodDrop({ size = "md", className = "" }: AnimatedBloodDropProps) {
    const uid = useId().replace(/:/g, "");
    const clipId = `drop-clip-${uid}`;
    const bodyGradId = `drop-body-${uid}`;
    const waveGradId = `drop-wave-${uid}`;

    return (
        <div
            aria-hidden="true"
            className={`relative inline-flex items-center justify-center shrink-0 ${SIZE_CLASSES[size]} ${className}`}
        >
            <div className="absolute inset-1 rounded-full bg-rose-500/25 blur-md pointer-events-none" />
            <svg viewBox="0 0 80 100" className="relative h-full w-full animate-rakt-heartbeat drop-shadow-sm">
                <defs>
                    <clipPath id={clipId}>
                        <path d="M40 6 C40 6 10 42 10 64 C10 81 23.4 94 40 94 C56.6 94 70 81 70 64 C70 42 40 6 40 6 Z" />
                    </clipPath>
                    <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fb7185" />
                        <stop offset="50%" stopColor="#e11d48" />
                        <stop offset="100%" stopColor="#9f1239" />
                    </linearGradient>
                    <linearGradient id={waveGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#fda4af" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#be123c" stopOpacity="0.9" />
                    </linearGradient>
                </defs>

                {/* Outer Drop */}
                <path
                    d="M40 6 C40 6 10 42 10 64 C10 81 23.4 94 40 94 C56.6 94 70 81 70 64 C70 42 40 6 40 6 Z"
                    fill={`url(#${bodyGradId})`}
                />

                {/* Internal Liquid Wave */}
                <g clipPath={`url(#${clipId})`}>
                    <g className="animate-rakt-wave">
                        <path
                            d="M0 58 Q 20 50 40 58 T 80 58 T 120 58 T 160 58 L 160 100 L 0 100 Z"
                            fill={`url(#${waveGradId})`}
                        />
                    </g>
                </g>

                {/* Specular Highlight */}
                <path
                    d="M27 46 C23 54 22 64 25 72"
                    stroke="#fff1f2"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.45"
                />
            </svg>
        </div>
    );
}
