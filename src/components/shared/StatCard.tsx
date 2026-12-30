"use client";

import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: LucideIcon;
    iconClassName?: string;
    iconBgClassName?: string;
}

export function StatCard({
    title,
    value,
    subtitle,
    icon: Icon,
    iconClassName = "text-primary",
    iconBgClassName = "bg-primary/10",
}: StatCardProps) {
    return (
        <Card className="bg-card shadow-xs">
            <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1 min-w-0">
                    <p className="text-xs font-medium text-muted-foreground truncate">{title}</p>
                    <p className="text-2xl font-bold tracking-tight">{value}</p>
                    {subtitle && <p className="text-[11px] text-muted-foreground truncate">{subtitle}</p>}
                </div>
                <div className={`rounded-xl p-2.5 shrink-0 ${iconBgClassName}`}>
                    <Icon className={`h-5 w-5 ${iconClassName}`} />
                </div>
            </CardContent>
        </Card>
    );
}
