"use client";

import { useEffect, useId } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

interface BloodCellSpec {
    id: number;
    size: number;
    top: string;
    left: string;
    rotate: number;
    duration: number;
    delay: number;
    dx: number;
    dy: number;
    tier: "near" | "mid" | "far";
    opacity: number;
}

const BLOOD_CELLS: BloodCellSpec[] = [
    { id: 1, size: 72, top: "8%", left: "5%", rotate: -18, duration: 13, delay: 0, dx: 14, dy: -20, tier: "near", opacity: 0.36 },
    { id: 2, size: 46, top: "20%", left: "86%", rotate: 24, duration: 11, delay: -3, dx: -12, dy: -16, tier: "mid", opacity: 0.32 },
    { id: 3, size: 88, top: "64%", left: "3%", rotate: 12, duration: 16, delay: -5, dx: 16, dy: -22, tier: "far", opacity: 0.24 },
    { id: 4, size: 52, top: "74%", left: "44%", rotate: -28, duration: 12, delay: -2, dx: -12, dy: -14, tier: "mid", opacity: 0.3 },
    { id: 5, size: 58, top: "14%", left: "48%", rotate: 15, duration: 14, delay: -6, dx: 10, dy: -18, tier: "mid", opacity: 0.26 },
    { id: 6, size: 76, top: "76%", left: "87%", rotate: -12, duration: 15, delay: -4, dx: -14, dy: -18, tier: "near", opacity: 0.32 },
    { id: 7, size: 38, top: "46%", left: "92%", rotate: 32, duration: 10, delay: -1, dx: -8, dy: -12, tier: "mid", opacity: 0.32 },
    { id: 8, size: 32, top: "38%", left: "16%", rotate: -8, duration: 9, delay: -2, dx: 8, dy: -14, tier: "near", opacity: 0.34 },
    { id: 9, size: 64, top: "30%", left: "66%", rotate: 20, duration: 17, delay: -7, dx: -10, dy: -16, tier: "far", opacity: 0.2 },
];

const PLASMA_PARTICLES = [
    { id: 1, top: "18%", left: "22%", size: 5, duration: 8, delay: 0 },
    { id: 2, top: "42%", left: "36%", size: 4, duration: 10, delay: -2 },
    { id: 3, top: "68%", left: "28%", size: 6, duration: 9, delay: -4 },
    { id: 4, top: "28%", left: "74%", size: 4, duration: 11, delay: -1 },
    { id: 5, top: "58%", left: "62%", size: 5, duration: 8.5, delay: -3 },
    { id: 6, top: "82%", left: "72%", size: 4, duration: 9.5, delay: -5 },
];

export function FloatingBloodCells({ className = "" }: { className?: string }) {
    const uid = useId().replace(/:/g, "");
    const prefersReducedMotion = useReducedMotion();

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const cursorPctX = useMotionValue(50);
    const cursorPctY = useMotionValue(40);

    const springX = useSpring(mouseX, { stiffness: 45, damping: 20 });
    const springY = useSpring(mouseY, { stiffness: 45, damping: 20 });
    const smoothPctX = useSpring(cursorPctX, { stiffness: 60, damping: 25 });
    const smoothPctY = useSpring(cursorPctY, { stiffness: 60, damping: 25 });

    const nearX = useTransform(springX, (v) => v * 16);
    const nearY = useTransform(springY, (v) => v * 16);
    const midX = useTransform(springX, (v) => v * 9);
    const midY = useTransform(springY, (v) => v * 9);
    const farX = useTransform(springX, (v) => v * 4);
    const farY = useTransform(springY, (v) => v * 4);

    const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${smoothPctX}% ${smoothPctY}%, rgba(225, 29, 72, 0.09), transparent 70%)`;

    useEffect(() => {
        if (prefersReducedMotion) return;
        const isCoarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
        const isLowPower = typeof navigator !== "undefined" && (navigator.hardwareConcurrency ?? 4) <= 2;
        if (isCoarse || isLowPower) return;

        const handleMouseMove = (e: MouseEvent) => {
            const nx = (e.clientX / window.innerWidth - 0.5) * 2;
            const ny = (e.clientY / window.innerHeight - 0.5) * 2;
            mouseX.set(nx);
            mouseY.set(ny);
            cursorPctX.set((e.clientX / window.innerWidth) * 100);
            cursorPctY.set((e.clientY / window.innerHeight) * 100);
        };

        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [mouseX, mouseY, cursorPctX, cursorPctY, prefersReducedMotion]);

    const renderTier = (tier: BloodCellSpec["tier"], tx: typeof nearX, ty: typeof nearY) => {
        const items = BLOOD_CELLS.filter((c) => c.tier === tier);
        return (
            <motion.div
                className="absolute inset-0"
                style={prefersReducedMotion ? undefined : { x: tx, y: ty }}
            >
                {items.map((cell) => {
                    const gradId = `rbc-grad-${uid}-${cell.id}`;
                    const dimpleId = `rbc-dimple-${uid}-${cell.id}`;
                    return (
                        <div
                            key={cell.id}
                            className="animate-rakt-float absolute"
                            style={
                                {
                                    top: cell.top,
                                    left: cell.left,
                                    width: cell.size,
                                    height: cell.size,
                                    opacity: cell.opacity,
                                    "--cell-rot": `${cell.rotate}deg`,
                                    "--cell-dur": `${cell.duration}s`,
                                    "--cell-dx": `${cell.dx}px`,
                                    "--cell-dy": `${cell.dy}px`,
                                    animationDelay: `${cell.delay}s`,
                                    filter: tier === "far" ? "blur(1.2px)" : undefined,
                                } as React.CSSProperties
                            }
                        >
                            <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-sm">
                                <defs>
                                    <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
                                        <stop offset="0%" stopColor="#fb7185" />
                                        <stop offset="45%" stopColor="#e11d48" />
                                        <stop offset="100%" stopColor="#881337" />
                                    </radialGradient>
                                    <radialGradient id={dimpleId} cx="55%" cy="55%" r="50%">
                                        <stop offset="0%" stopColor="#4c0519" stopOpacity="0.7" />
                                        <stop offset="70%" stopColor="#9f1239" stopOpacity="0.22" />
                                        <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
                                    </radialGradient>
                                </defs>
                                <ellipse cx="50" cy="50" rx="44" ry="38" fill={`url(#${gradId})`} />
                                <ellipse cx="50" cy="50" rx="22" ry="17" fill={`url(#${dimpleId})`} />
                                <ellipse
                                    cx="35"
                                    cy="33"
                                    rx="11"
                                    ry="5"
                                    fill="#fff1f2"
                                    opacity="0.28"
                                    transform="rotate(-22 35 33)"
                                />
                            </svg>
                        </div>
                    );
                })}
            </motion.div>
        );
    };

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
        >
            {/* Ambient breathing crimson aura */}
            <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-rose-500/10 blur-3xl animate-rakt-heartbeat" />
            <div
                className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl animate-rakt-heartbeat"
                style={{ animationDelay: "-1.2s" }}
            />

            {/* Subtle cursor-tracked crimson glow */}
            {!prefersReducedMotion && (
                <motion.div className="absolute inset-0" style={{ background: spotlightBg }} />
            )}

            {/* Multi-depth parallax blood cells */}
            {renderTier("far", farX, farY)}
            {renderTier("mid", midX, midY)}
            {renderTier("near", nearX, nearY)}

            {/* Subtle plasma micro-particles */}
            {PLASMA_PARTICLES.map((p) => (
                <span
                    key={p.id}
                    className="animate-rakt-float absolute rounded-full bg-rose-400/35"
                    style={
                        {
                            top: p.top,
                            left: p.left,
                            width: p.size,
                            height: p.size,
                            "--cell-dur": `${p.duration}s`,
                            "--cell-dx": "6px",
                            "--cell-dy": "-16px",
                            animationDelay: `${p.delay}s`,
                        } as React.CSSProperties
                    }
                />
            ))}
        </div>
    );
}
