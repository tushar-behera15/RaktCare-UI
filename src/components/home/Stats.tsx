"use client";

import { Users, HeartPulse, Building2, Clock } from "lucide-react";
import { AnimatedCounter } from "@/components/animations/AnimatedCounter";
import { ScrollReveal } from "@/components/animations/ScrollReveal";

const stats = [
    {
        icon: Users,
        value: "5,000+",
        label: "Registered Donors",
        description: "Ready to save lives in your city",
    },
    {
        icon: HeartPulse,
        value: "1,200+",
        label: "Lives Saved",
        description: "Through timely blood donations",
    },
    {
        icon: Building2,
        value: "150+",
        label: "Partner Hospitals",
        description: "Connected to our network",
    },
    {
        icon: Clock,
        value: "< 15 Min",
        label: "Average Response Time",
        description: "For critical emergency requests",
    },
];

export default function Stats() {
    return (
        <section className="py-8 border-y bg-muted/40">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;
                        const isHeartbeat = stat.icon === HeartPulse;
                        return (
                            <ScrollReveal key={index} delay={index * 0.08}>
                                <div className="flex h-full flex-col items-center text-center p-4 rounded-xl bg-card border shadow-xs hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
                                    <div className="p-2.5 rounded-lg bg-primary/10 text-primary mb-2">
                                        <Icon className={`h-5 w-5 ${isHeartbeat ? "animate-rakt-heartbeat" : ""}`} />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
                                        <AnimatedCounter value={stat.value} />
                                    </h3>
                                    <p className="text-sm font-semibold text-foreground mt-0.5">
                                        {stat.label}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {stat.description}
                                    </p>
                                </div>
                            </ScrollReveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
