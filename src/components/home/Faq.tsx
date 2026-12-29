"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
    {
        question: "Who can donate blood on RaktCare?",
        answer: "Any healthy individual between 18 and 65 years of age, weighing at least 50kg, and meeting standard medical eligibility criteria (no active infections, recent major surgeries, etc.) can register as a donor.",
    },
    {
        question: "How fast are emergency requests processed?",
        answer: "Emergency requests are broadcast immediately to nearby eligible donors via notification and SMS. Nearby donors usually respond within 10 to 20 minutes.",
    },
    {
        question: "Is my personal contact details kept secure?",
        answer: "Yes, your privacy is protected. Contact information is only shared when a donor explicitly accepts an emergency donation request.",
    },
    {
        question: "How often can I donate blood?",
        answer: "Men can donate whole blood every 3 months (90 days), and women can donate every 4 months (120 days). Platelet donations can be done more frequently as per medical guidelines.",
    },
    {
        question: "Can hospitals manage their blood inventory on RaktCare?",
        answer: "Yes, registered partner hospitals get a dedicated dashboard to list current blood unit stock, manage donor appointments, and issue urgent blood calls.",
    },
];

export default function Faq() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggle = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section className="py-10 bg-background border-t">
            <div className="container mx-auto px-4 max-w-3xl">
                <div className="text-center mb-8 space-y-2">
                    <span className="text-xs font-bold tracking-wider text-primary uppercase bg-primary/10 px-3 py-1 rounded-full">
                        Got Questions?
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight mt-2">
                        Frequently Asked Questions
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Everything you need to know about blood donation and requesting assistance.
                    </p>
                </div>

                <div className="space-y-3">
                    {faqs.map((faq, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div
                                key={index}
                                className="rounded-xl border bg-card overflow-hidden transition-colors"
                            >
                                <button
                                    type="button"
                                    onClick={() => toggle(index)}
                                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-xs md:text-sm text-foreground hover:text-primary transition-colors gap-3"
                                >
                                    <span className="flex items-center gap-2">
                                        <HelpCircle className="h-4 w-4 text-primary shrink-0" />
                                        {faq.question}
                                    </span>
                                    <ChevronDown
                                        className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180 text-primary" : ""
                                            }`}
                                    />
                                </button>
                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25 }}
                                        >
                                            <div className="px-4 pb-4 pt-1 text-xs text-muted-foreground leading-relaxed border-t border-border/50 bg-muted/10">
                                                {faq.answer}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
