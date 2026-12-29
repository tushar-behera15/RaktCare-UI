"use client";

import { ShieldCheck, MapPin, BellRing, Activity, Hospital, Award } from "lucide-react";
import { ScrollReveal } from "@/components/animations/ScrollReveal";

const features = [
    {
        icon: MapPin,
        title: "Real-time Proximity Search",
        description: "Locate active donors nearest to your hospital or emergency location instantly.",
    },
    {
        icon: BellRing,
        title: "Urgent SMS & Email Alerts",
        description: "Automated notifications reach potential donors as soon as a request is verified.",
    },
    {
        icon: ShieldCheck,
        title: "Verified Donor Network",
        description: "All donors undergo basic verification to ensure eligibility and safe blood supply.",
    },
    {
        icon: Hospital,
        title: "Hospital Inventory Link",
        description: "Hospitals can track real-time stock levels of rare blood types (O-, AB-, etc.).",
    },
    {
        icon: Activity,
        title: "Emergency Escalation",
        description: "Priority routing for critical situations to minimize response time.",
    },
    {
        icon: Award,
        title: "Donor Badges & Recognition",
        description: "Reward repeat donors for their regular contributions and community impact.",
    },
];

export default function Features() {
    return (
        <section className="py-10 bg-muted/30 border-t">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
                    <span className="text-xs font-bold tracking-wider text-primary uppercase bg-primary/10 px-3 py-1 rounded-full">
                        Platform Advantages
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight mt-2">
                        Designed For Speed & Reliability
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Empowering healthcare networks with modern digital tools for blood management.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {features.map((feature, index) => {
                        const Icon = feature.icon;
                        return (
                            <ScrollReveal key={index} delay={index * 0.06}>
                                <div className="flex h-full gap-4 p-5 rounded-xl border bg-card hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="p-2.5 h-fit rounded-lg bg-primary/10 text-primary shrink-0">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-sm font-bold text-foreground">
                                            {feature.title}
                                        </h3>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            </ScrollReveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
