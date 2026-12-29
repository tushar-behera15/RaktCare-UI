"use client";

import { useId } from "react";

interface HeartbeatLineProps {
    className?: string;
    height?: number;
}

const ECG_PATH =
    "M0 32 L110 32 Q122 32 128 27 Q134 22 140 32 L158 32 L166 36 L176 11 L186 50 L196 25 L204 32 L222 32 Q234 24 248 32 L410 32 Q422 32 428 27 Q434 22 440 32 L458 32 L466 36 L476 11 L486 50 L496 25 L504 32 L522 32 Q534 24 548 32 L600 32";

export function HeartbeatLine({ className = "", height = 44 }: HeartbeatLineProps) {
    const uid = useId().replace(/:/g, "");
    const gradId = `ecg-grad-${uid}`;
    const maskId = `ecg-mask-${uid}`;
    const maskGradId = `ecg-mask-grad-${uid}`;
    const glowId = `ecg-glow-${uid}`;

    return (
        <div aria-hidden="true" className={`pointer-events-none w-full overflow-hidden select-none ${className}`}>
            <svg
                viewBox="0 0 600 60"
                preserveAspectRatio="none"
                style={{ height }}
                className="w-full"
            >
                <defs>
                    <linearGradient id={maskGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="black" />
                        <stop offset="10%" stopColor="white" />
                        <stop offset="90%" stopColor="white" />
                        <stop offset="100%" stopColor="black" />
                    </linearGradient>
                    <mask id={maskId}>
                        <rect x="0" y="0" width="600" height="60" fill={`url(#${maskGradId})`} />
                    </mask>

                    <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#e11d48" stopOpacity="0.45" />
                        <stop offset="50%" stopColor="#fb7185" stopOpacity="1" />
                        <stop offset="100%" stopColor="#e11d48" stopOpacity="0.45" />
                    </linearGradient>

                    <filter id={glowId} x="-10%" y="-40%" width="120%" height="180%">
                        <feGaussianBlur stdDeviation="1.8" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <g mask={`url(#${maskId})`}>
                    {/* Persistent base ECG trace */}
                    <path
                        d={ECG_PATH}
                        fill="none"
                        stroke="#e11d48"
                        strokeOpacity="0.2"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Normalized pathLength=600 ensures dasharray (160 + 440 = 600) loops with zero seam */}
                    <path
                        d={ECG_PATH}
                        pathLength={600}
                        fill="none"
                        stroke={`url(#${gradId})`}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter={`url(#${glowId})`}
                        className="animate-rakt-ecg"
                    />
                </g>
            </svg>
        </div>
    );
}
