"use client";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
    Heart,
    ShieldCheck,
    Users,
    Building2,
    Activity,
    Target,
    Eye,
    CheckCircle2,
    DropletIcon,
    ArrowRight
} from "lucide-react";
import { FloatingBloodCells } from "@/components/animations/FloatingBloodCells";
import { HeartbeatLine } from "@/components/animations/HeartbeatLine";
import { BloodFlowBackground } from "@/components/animations/BloodFlowBackground";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { DonationPulseButton } from "@/components/animations/DonationPulseButton";

export default function AboutPage() {
    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                {/* Hero Header */}
                <section className="relative isolate overflow-hidden border-b bg-muted/30 py-16 md:py-24">
                    <FloatingBloodCells className="z-1" />
                    <div className="container relative z-10 mx-auto px-4 text-center max-w-4xl space-y-6">
                        <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                            About RaktCare
                        </Badge>
                        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
                            Bridging the Gap Between <span className="text-primary">Donors & Lives</span>
                        </h1>
                        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                            RaktCare is a modern healthcare technology platform designed to streamline blood donation, real-time requests, and hospital inventory management to ensure no life is lost due to a lack of blood.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4 pt-2">
                            <DonationPulseButton size="lg" className="gap-2">
                                <Link href="/auth/signup" className="flex items-center gap-2">
                                    Become a Donor <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </Link>
                            </DonationPulseButton>
                            <Link href="/contact">
                                <Button size="lg" variant="outline">
                                    Contact Us
                                </Button>
                            </Link>
                        </div>
                    </div>
                    <HeartbeatLine className="relative z-10 mt-10 opacity-70" height={34} />
                </section>

                {/* Mission & Vision Section */}
                <section className="py-16 md:py-20 border-b">
                    <div className="container mx-auto px-4 max-w-6xl">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                            {/* Mission */}
                            <ScrollReveal delay={0.05}>
                                <div className="h-full p-8 rounded-2xl border bg-card shadow-xs space-y-4 relative overflow-hidden group hover:-translate-y-0.5 hover:shadow-md hover:border-primary/50 transition-all duration-300">
                                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Target className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-2xl font-bold">Our Mission</h2>
                                    <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                                        To create a seamless, transparent, and technology-driven ecosystem that connects voluntary blood donors, patients in critical need, and healthcare facilities in real-time. We aim to eliminate delays in emergency blood procurement.
                                    </p>
                                </div>
                            </ScrollReveal>

                            {/* Vision */}
                            <ScrollReveal delay={0.12}>
                                <div className="h-full p-8 rounded-2xl border bg-card shadow-xs space-y-4 relative overflow-hidden group hover:-translate-y-0.5 hover:shadow-md hover:border-primary/50 transition-all duration-300">
                                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Eye className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-2xl font-bold">Our Vision</h2>
                                    <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                                        A world where emergency blood supply is accessible within minutes, powered by community solidarity and smart digital matching. We strive to make voluntary blood donation a continuous national habit.
                                    </p>
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>

                {/* Core Values */}
                <section className="relative overflow-hidden py-16 md:py-20 bg-muted/20 border-b">
                    <BloodFlowBackground />
                    <div className="container relative z-10 mx-auto px-4 max-w-6xl space-y-12">
                        <div className="text-center space-y-3 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-extrabold tracking-tight">Our Core Values</h2>
                            <p className="text-muted-foreground text-sm md:text-base">
                                The foundational principles driving our technology, operations, and community engagement.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <ScrollReveal delay={0.05}>
                                <div className="h-full p-6 rounded-xl border bg-card/95 backdrop-blur-xs text-center space-y-3 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="mx-auto h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <Heart className="h-5 w-5 fill-primary animate-rakt-heartbeat" />
                                    </div>
                                    <h3 className="font-bold text-base">Empathy First</h3>
                                    <p className="text-xs text-muted-foreground">Every blood request represents a human life; we treat every notification with urgency and dignity.</p>
                                </div>
                            </ScrollReveal>

                            <ScrollReveal delay={0.1}>
                                <div className="h-full p-6 rounded-xl border bg-card/95 backdrop-blur-xs text-center space-y-3 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="mx-auto h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <ShieldCheck className="h-5 w-5" />
                                    </div>
                                    <h3 className="font-bold text-base">Trust & Safety</h3>
                                    <p className="text-xs text-muted-foreground">Verified donor profiles and hospital authentication ensure secure, safe blood coordination.</p>
                                </div>
                            </ScrollReveal>

                            <ScrollReveal delay={0.15}>
                                <div className="h-full p-6 rounded-xl border bg-card/95 backdrop-blur-xs text-center space-y-3 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="mx-auto h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <Activity className="h-5 w-5" />
                                    </div>
                                    <h3 className="font-bold text-base">Real-Time Speed</h3>
                                    <p className="text-xs text-muted-foreground">Instant notifications to nearby matching blood groups when emergency requests arise.</p>
                                </div>
                            </ScrollReveal>

                            <ScrollReveal delay={0.2}>
                                <div className="h-full p-6 rounded-xl border bg-card/95 backdrop-blur-xs text-center space-y-3 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="mx-auto h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                        <Users className="h-5 w-5" />
                                    </div>
                                    <h3 className="font-bold text-base">Community Driven</h3>
                                    <p className="text-xs text-muted-foreground">Empowering everyday heroes to donate blood and spread awareness in local neighborhoods.</p>
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>

                {/* Key Pillars */}
                <section className="py-16 md:py-20 border-b">
                    <div className="container mx-auto px-4 max-w-5xl space-y-12">
                        <div className="text-center space-y-3 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-extrabold tracking-tight">How RaktCare Serves Everyone</h2>
                            <p className="text-muted-foreground text-sm md:text-base">
                                Purpose-built tools tailored for donors, patients, and healthcare institutions.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <ScrollReveal delay={0.05}>
                                <div className="p-6 rounded-xl border bg-card flex flex-col md:flex-row gap-6 items-start md:items-center hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                        <DropletIcon className="h-6 w-6 fill-primary" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <h3 className="text-lg font-bold">For Donors</h3>
                                        <p className="text-xs md:text-sm text-muted-foreground">
                                            Easy signup, donation tracking, smart eligibility timers, and emergency alert notifications in your nearby radius.
                                        </p>
                                    </div>
                                    <Link href="/auth/signup" className="shrink-0">
                                        <Button variant="outline" size="sm">Join as Donor</Button>
                                    </Link>
                                </div>
                            </ScrollReveal>

                            <ScrollReveal delay={0.1}>
                                <div className="p-6 rounded-xl border bg-card flex flex-col md:flex-row gap-6 items-start md:items-center hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="h-12 w-12 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                        <Building2 className="h-6 w-6" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <h3 className="text-lg font-bold">For Hospitals & Blood Banks</h3>
                                        <p className="text-xs md:text-sm text-muted-foreground">
                                            Real-time inventory dashboards, instant broadcast of urgent blood needs, and efficient donor management.
                                        </p>
                                    </div>
                                    <Link href="/hospitals" className="shrink-0">
                                        <Button variant="outline" size="sm">View Hospitals</Button>
                                    </Link>
                                </div>
                            </ScrollReveal>

                            <ScrollReveal delay={0.15}>
                                <div className="p-6 rounded-xl border bg-card flex flex-col md:flex-row gap-6 items-start md:items-center hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                    <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <h3 className="text-lg font-bold">For Patients & Families</h3>
                                        <p className="text-xs md:text-sm text-muted-foreground">
                                            Post emergency requests instantly, view nearby available donors, and find verified hospitals with stock.
                                        </p>
                                    </div>
                                    <Link href="/find-blood" className="shrink-0">
                                        <Button variant="outline" size="sm">Find Blood</Button>
                                    </Link>
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
