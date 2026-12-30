"use client";

import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
    return (
        <Card className="p-10 text-center border-dashed">
            <div className="flex flex-col items-center justify-center space-y-3">
                <div className="rounded-full bg-muted p-3 text-muted-foreground">
                    <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-base font-bold">{title}</h3>
                <p className="text-xs text-muted-foreground max-w-md">{description}</p>
                {action}
            </div>
        </Card>
    );
}

export function LoadingSkeleton({
    rows = 6,
    variant = "cards",
}: {
    rows?: number;
    variant?: "cards" | "list" | "profile";
}) {
    if (variant === "profile") {
        return (
            <div className="space-y-6">
                <div className="h-24 w-full animate-pulse rounded-xl border bg-card p-6">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-muted" />
                        <div className="space-y-2 flex-1">
                            <div className="h-5 w-44 rounded bg-muted" />
                            <div className="h-3.5 w-64 rounded bg-muted/70" />
                        </div>
                    </div>
                </div>
                <div className="h-40 w-full animate-pulse rounded-xl border bg-card p-6" />
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="h-48 animate-pulse rounded-xl border bg-card" />
                    <div className="h-48 animate-pulse rounded-xl border bg-card" />
                    <div className="h-48 animate-pulse rounded-xl border bg-card" />
                    <div className="h-48 animate-pulse rounded-xl border bg-card" />
                </div>
            </div>
        );
    }

    if (variant === "list") {
        return (
            <div className="space-y-3">
                {Array.from({ length: rows }).map((_, idx) => (
                    <div key={idx} className="animate-pulse rounded-xl border bg-card p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-4">
                            <div className="h-4 w-48 rounded bg-muted" />
                            <div className="h-5 w-16 rounded-full bg-muted" />
                        </div>
                        <div className="h-3 w-3/4 rounded bg-muted/70" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: rows }).map((_, idx) => (
                <div key={idx} className="animate-pulse rounded-xl border bg-card p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-muted shrink-0" />
                            <div className="space-y-2">
                                <div className="h-4 w-32 rounded bg-muted" />
                                <div className="h-3 w-24 rounded bg-muted/70" />
                            </div>
                        </div>
                        <div className="h-5 w-16 rounded-full bg-muted" />
                    </div>
                    <div className="h-12 w-full rounded-lg bg-muted/60" />
                    <div className="flex items-center justify-between pt-2 border-t">
                        <div className="h-3 w-24 rounded bg-muted/70" />
                        <div className="h-8 w-24 rounded-md bg-muted" />
                    </div>
                </div>
            ))}
        </div>
    );
}
