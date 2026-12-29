"use client";

import { UserPlus, Search, HeartHandshake } from "lucide-react";
import { BloodFlowBackground } from "@/components/animations/BloodFlowBackground";
import { ScrollReveal } from "@/components/animations/ScrollReveal";

const steps = [
    {
        number: "01",
        title: "Register & Create Profile",
        description: "Sign up as a blood donor or hospital. Specify blood group, location, and availability details.",
        icon: UserPlus,
    },
    {
        number: "02",
        title: "Instant Location Matching",
        description: "When an emergency request is raised, our system immediately alerts matching donors nearby.",
        icon: Search,
    },
    {
        number: "03",
        title: "Donate & Save Lives",
        description: "Connect directly, fulfill the blood donation, and track your lifesaving impact.",
        icon: HeartHandshake,
    },
];

export default function HowItWorks() {
    return (
        <section className="relative overflow-hidden py-10 bg-background">
            <BloodFlowBackground />
            <div className="container relative z-10 mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
                    <span className="text-xs font-bold tracking-wider text-primary uppercase bg-primary/10 px-3 py-1 rounded-full">
                        Simple Process
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight mt-2">
                        How RaktCare Works
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Connecting donors and recipients seamlessly in three easy steps.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <ScrollReveal key={index} delay={index * 0.12}>
                                <div className="relative flex h-full flex-col p-6 rounded-xl border bg-card/95 backdrop-blur-xs hover:-translate-y-0.5 hover:shadow-md hover:border-primary/30 transition-all duration-300">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold shadow-xs">
                                            <Icon className="h-5 w-5 fill-primary-foreground" />
                                        </div>
                                        <span className="text-3xl font-black text-muted-foreground/30">
                                            {step.number}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-foreground mb-1.5">
                                        {step.title}
                                    </h3>
                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        {step.description}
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
