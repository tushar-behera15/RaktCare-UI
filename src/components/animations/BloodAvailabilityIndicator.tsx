"use client";

import { Badge } from "@/components/ui/badge";

export type AvailabilityStatus = "available" | "low" | "critical" | "unavailable";

interface BloodAvailabilityIndicatorProps {
    units?: number;
    status?: AvailabilityStatus;
    label?: string;
    className?: string;
}

export function getAvailabilityStatus(units: number): AvailabilityStatus {
    if (units >= 5) return "available";
    if (units > 0) return "low";
    return "critical";
}

const STATUS_CONFIG: Record<
    AvailabilityStatus,
    { label: string; badgeClass: string; dotClass: string; pulse?: boolean }
> = {
    available: {
        label: "In Stock",
        badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
        dotClass: "bg-emerald-500",
    },
    low: {
        label: "Low Stock",
        badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
        dotClass: "bg-amber-500",
    },
    critical: {
        label: "Out of Stock",
        badgeClass: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
        dotClass: "bg-red-500",
        pulse: true,
    },
    unavailable: {
        label: "Unavailable",
        badgeClass: "bg-muted text-muted-foreground border-border",
        dotClass: "bg-muted-foreground",
    },
};

export function BloodAvailabilityIndicator({
    units,
    status,
    label,
    className = "",
}: BloodAvailabilityIndicatorProps) {
    const resolvedStatus: AvailabilityStatus =
        status ?? (typeof units === "number" ? getAvailabilityStatus(units) : "unavailable");
    const config = STATUS_CONFIG[resolvedStatus];

    return (
        <Badge
            variant="outline"
            className={`inline-flex items-center gap-1.5 font-bold text-[11px] px-2.5 py-0.5 shrink-0 ${config.badgeClass} ${className}`}
        >
            <span className="relative flex h-2 w-2">
                {config.pulse && (
                    <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${config.dotClass}`} />
                )}
                <span className={`relative inline-flex rounded-full h-2 w-2 ${config.dotClass}`} />
            </span>
            <span>{label ?? config.label}</span>
        </Badge>
    );
}
