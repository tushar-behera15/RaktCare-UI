"use client";

import { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface ScrollRevealProps {
    children: ReactNode;
    delay?: number;
    yOffset?: number;
    className?: string;
}

export function ScrollReveal({
    children,
    delay = 0,
    yOffset = 18,
    className = "",
}: ScrollRevealProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: yOffset }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay, ease: "easeOut" }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
