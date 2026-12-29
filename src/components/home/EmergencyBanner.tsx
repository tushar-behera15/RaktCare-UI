"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, Phone, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedBloodDrop } from "@/components/animations/AnimatedBloodDrop";
import { HeartbeatLine } from "@/components/animations/HeartbeatLine";

export default function EmergencyBanner() {
    return (
        <section className="py-8 bg-background">
            <div className="container mx-auto px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                    className="relative overflow-hidden rounded-2xl bg-linear-to-r from-primary via-primary/95 to-primary/90 p-6 md:p-8 text-primary-foreground shadow-lg"
                >
                    {/* Background Graphic */}
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-20 pointer-events-none">
                        <AnimatedBloodDrop size="lg" />
                    </div>
                    <HeartbeatLine className="absolute bottom-0 left-0 opacity-30" height={28} />

                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                        <div className="space-y-2 text-center md:text-left max-w-xl">
                            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-xs">
                                <AlertCircle className="h-3.5 w-3.5" /> 24/7 Emergency Blood Hotline
                            </div>
                            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                                In Urgent Need of Blood?
                            </h2>
                            <p className="text-xs md:text-sm text-primary-foreground/90 leading-relaxed">
                                Submit a request immediately. Our network alerts all matching donors within 5 km within seconds.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                            <Button
                                size="lg"
                                className="bg-white text-primary hover:bg-white/90 font-bold shadow-md h-10 px-5 text-sm"
                            >
                                <Link href="/blood-request" className="flex">
                                    Request Blood Now <ArrowRight className="ml-1.5 h-4 w-4" />
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                size="lg"
                                className="border-white/40 bg-white/10 text-white hover:bg-white/20 font-semibold h-10 px-4 text-sm backdrop-blur-xs"
                            >
                                <Link href="tel:18001234567" className="flex">
                                    <Phone className="mr-1.5 h-4 w-4" /> Call Hotline
                                </Link>
                            </Button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
