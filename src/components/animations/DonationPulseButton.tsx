"use client";

import { ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";

interface DonationPulseButtonProps extends ComponentProps<typeof Button> {
    pulse?: boolean;
}

export function DonationPulseButton({
    children,
    className = "",
    pulse = true,
    onClick,
    ...props
}: DonationPulseButtonProps) {
    const [rippleKey, setRippleKey] = useState(0);

    const handleClick: NonNullable<ComponentProps<typeof Button>["onClick"]> = (e) => {
        setRippleKey((k) => k + 1);
        onClick?.(e);
    };

    return (
        <Button
            onClick={handleClick}
            className={`group relative overflow-hidden bg-gradient-to-r from-rose-600 via-primary to-rose-700 text-primary-foreground shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-500/25 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 animate-rakt-gradient ${className}`}
            {...props}
        >
            {pulse && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25"
                />
            )}
            {rippleKey > 0 && (
                <span
                    key={rippleKey}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] bg-white/25 animate-ping opacity-0"
                    style={{ animationDuration: "500ms", animationIterationCount: 1 }}
                />
            )}
            <span className="relative z-10 inline-flex items-center">{children}</span>
        </Button>
    );
}
