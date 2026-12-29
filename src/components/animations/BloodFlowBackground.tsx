"use client";

import { useId } from "react";

export function BloodFlowBackground({ className = "" }: { className?: string }) {
    const uid = useId().replace(/:/g, "");
    const flowGradId = `blood-flow-${uid}`;

    return (
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}>
            <svg
                viewBox="0 0 1200 400"
                preserveAspectRatio="none"
                className="h-full w-full opacity-35"
            >
                <defs>
                    <linearGradient id={flowGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#e11d48" stopOpacity="0.05" />
                        <stop offset="50%" stopColor="#fb7185" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#e11d48" stopOpacity="0.05" />
                    </linearGradient>
                </defs>

                <path
                    d="M-50 120 C 260 40, 460 220, 760 120 S 1080 40, 1250 140"
                    fill="none"
                    stroke={`url(#${flowGradId})`}
                    strokeWidth="2"
                    className="animate-rakt-flow"
                />
                <path
                    d="M-50 280 C 220 340, 520 180, 820 270 S 1100 340, 1250 240"
                    fill="none"
                    stroke={`url(#${flowGradId})`}
                    strokeWidth="1.5"
                    className="animate-rakt-flow"
                    style={{ animationDelay: "-2.5s" }}
                />
            </svg>
        </div>
    );
}
