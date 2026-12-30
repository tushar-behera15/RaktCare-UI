"use client";

import { Badge } from "@/components/ui/badge";

const STATUS_STYLES: Record<string, string> = {
    open: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    published: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    pending: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    partially_fulfilled: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    approved: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    accepted: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    fulfilled: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    cleared: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    donated: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    attended: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    cancelled: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
    rejected: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
    declined: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
    deferred: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
    closed: "border-border bg-muted text-muted-foreground",
    draft: "border-border bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: string }) {
    const key = status.toLowerCase();
    const style = STATUS_STYLES[key] || "border-border bg-muted text-foreground";
    return (
        <Badge variant="outline" className={`capitalize text-[10px] font-semibold ${style}`}>
            {status.replace(/_/g, " ")}
        </Badge>
    );
}

export function BloodGroupBadge({ bloodGroup }: { bloodGroup: string }) {
    return (
        <Badge
            variant="outline"
            className="border-primary/30 bg-primary/10 text-primary font-black text-xs px-2 py-0.5"
        >
            {bloodGroup}
        </Badge>
    );
}

const URGENCY_STYLES: Record<string, string> = {
    critical: "border-red-500/40 bg-red-500/15 text-red-600 dark:text-red-400",
    high: "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    medium: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    low: "border-border bg-muted text-muted-foreground",
};

export function UrgencyBadge({ urgency }: { urgency: string }) {
    const style = URGENCY_STYLES[urgency.toLowerCase()] || URGENCY_STYLES.medium;
    return (
        <Badge variant="outline" className={`uppercase text-[10px] font-bold ${style}`}>
            {urgency}
        </Badge>
    );
}
