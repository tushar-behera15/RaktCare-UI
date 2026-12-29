"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface AnimatedCounterProps {
    value: string;
    duration?: number;
    className?: string;
}

export function AnimatedCounter({ value, duration = 1200, className = "" }: AnimatedCounterProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const isInView = useInView(ref, { once: true, amount: 0.3 });
    const prefersReducedMotion = useReducedMotion();

    const parsed = useMemo(() => {
        const match = value.match(/^([^\d]*)([\d,]+)(.*)$/);
        if (!match) return null;
        const prefix = match[1] || "";
        const rawNumber = match[2] || "0";
        const suffix = match[3] || "";
        const target = parseInt(rawNumber.replace(/,/g, ""), 10);
        const hasComma = rawNumber.includes(",");
        return { prefix, target, suffix, hasComma };
    }, [value]);

    const [displayCount, setDisplayCount] = useState<number>(parsed ? parsed.target : 0);

    useEffect(() => {
        if (!parsed || !isInView || prefersReducedMotion) return;

        let frameId = 0;
        const start = performance.now();

        const tick = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayCount(Math.round(parsed.target * eased));

            if (progress < 1) {
                frameId = requestAnimationFrame(tick);
            }
        };

        frameId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frameId);
    }, [parsed, isInView, duration, prefersReducedMotion]);

    if (!parsed) {
        return (
            <span ref={ref} className={className}>
                {value}
            </span>
        );
    }

    const formatted = parsed.hasComma ? displayCount.toLocaleString("en-US") : String(displayCount);

    return (
        <span ref={ref} className={className}>
            {parsed.prefix}
            {isInView ? formatted : parsed.hasComma ? parsed.target.toLocaleString("en-US") : parsed.target}
            {parsed.suffix}
        </span>
    );
}
