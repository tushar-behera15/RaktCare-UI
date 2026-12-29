"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
    {
        name: "Dr. Rajesh Kumar",
        role: "Chief Medical Officer, City Hospital",
        content: "RaktCare eliminated our emergency blood shortage delays. We matched an AB negative donor within 12 minutes during a critical surgery.",
        stars: 5,
        location: "New Delhi",
    },
    {
        name: "Ananya Sharma",
        role: "Regular O- Negative Donor",
        content: "Being able to see when my donation directly saves someone's life gives me immense joy. The platform notification system is seamless.",
        stars: 5,
        location: "Mumbai",
    },
    {
        name: "Vikram Patel",
        role: "Blood Recipient Family",
        content: "When my father needed urgent platelets, RaktCare connected us with 3 voluntary donors within minutes. Eternally grateful!",
        stars: 5,
        location: "Bengaluru",
    },
];

export default function Testimonials() {
    return (
        <section className="py-10 bg-muted/20 border-t">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
                    <span className="text-xs font-bold tracking-wider text-primary uppercase bg-primary/10 px-3 py-1 rounded-full">
                        Community Impact
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight mt-2">
                        Stories of Hope & Lives Saved
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Hear from the doctors, donors, and families using RaktCare.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {testimonials.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.35, delay: index * 0.1 }}
                            className="flex flex-col justify-between p-5 rounded-xl border bg-card relative shadow-xs"
                        >
                            <Quote className="absolute top-4 right-4 h-6 w-6 text-muted-foreground/15" />
                            <div className="space-y-3">
                                <div className="flex gap-1 text-amber-500">
                                    {Array.from({ length: item.stars }).map((_, i) => (
                                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                                    ))}
                                </div>
                                <p className="text-xs leading-relaxed text-foreground italic">
                                    &ldquo;{item.content}&rdquo;
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t flex items-center justify-between">
                                <div>
                                    <h4 className="text-xs font-bold text-foreground">{item.name}</h4>
                                    <p className="text-[11px] text-muted-foreground">{item.role}</p>
                                </div>
                                <span className="text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground font-medium">
                                    {item.location}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
