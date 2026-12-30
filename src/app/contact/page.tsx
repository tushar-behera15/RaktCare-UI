"use client";

import { useState } from "react";
import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Phone,
    Mail,
    MapPin,
    Clock,
    Send,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { FloatingBloodCells } from "@/components/animations/FloatingBloodCells";
import { HeartbeatLine } from "@/components/animations/HeartbeatLine";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { DonationPulseButton } from "@/components/animations/DonationPulseButton";

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        subject: "General Inquiry",
        message: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate contact submission
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitted(true);
            toast.success("Thank you! Your message has been sent successfully.");
        }, 1000);
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                {/* Header Banner */}
                <section className="relative isolate overflow-hidden border-b bg-muted/30 py-12 md:py-16">
                    <FloatingBloodCells className="z-1" />
                    <div className="container relative z-10 mx-auto px-4 text-center max-w-3xl space-y-4">
                        <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                            Get In Touch
                        </Badge>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                            We&apos;re Here to <span className="text-primary">Help You</span>
                        </h1>
                        <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                            Have questions about blood donation, hospital registration, or emergency support? Reach out to our dedicated team anytime.
                        </p>
                    </div>
                    <HeartbeatLine className="relative z-10 mt-8 opacity-70" height={32} />
                </section>

                {/* Emergency Contact Bar */}
                <section className="bg-primary/5 border-b py-4">
                    <div className="container mx-auto px-4 max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 animate-rakt-heartbeat">
                                <AlertCircle className="h-5 w-5" />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Emergency Blood Requirement?</h4>
                                <p className="text-sm font-semibold text-foreground">Immediate 24/7 Helpline: <span className="text-primary font-bold">1800-123-4567</span></p>
                            </div>
                        </div>
                        <Button size="sm" onClick={() => (window.location.href = "tel:18001234567")} className="bg-primary hover:bg-primary/90">
                            Call Emergency Support
                        </Button>
                    </div>
                </section>

                {/* Main Content Grid */}
                <section className="py-12 md:py-16 border-b">
                    <div className="container mx-auto px-4 max-w-6xl">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
                            {/* Contact Details & Info (5 cols) */}
                            <div className="lg:col-span-5 space-y-8">
                                <ScrollReveal delay={0.05}>
                                    <div className="space-y-3">
                                        <h2 className="text-2xl font-bold tracking-tight">Contact Information</h2>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            Feel free to contact us through any of the channels below or fill out the form and we will respond promptly.
                                        </p>
                                    </div>
                                </ScrollReveal>

                                <div className="space-y-6">
                                    <ScrollReveal delay={0.08}>
                                        <div className="flex items-start gap-4 p-4 rounded-xl border bg-card hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                                                <Phone className="h-5 w-5" />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-sm font-bold">Phone Numbers</h4>
                                                <p className="text-xs text-muted-foreground">Support: +91 (800) 123-4567</p>
                                                <p className="text-xs text-muted-foreground">Toll-Free Helpline: 1800-123-4567</p>
                                            </div>
                                        </div>
                                    </ScrollReveal>

                                    <ScrollReveal delay={0.12}>
                                        <div className="flex items-start gap-4 p-4 rounded-xl border bg-card hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                                                <Mail className="h-5 w-5" />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-sm font-bold">Email Addresses</h4>
                                                <p className="text-xs text-muted-foreground">General Enquiries: info@raktcare.org</p>
                                                <p className="text-xs text-muted-foreground">Support: support@raktcare.org</p>
                                            </div>
                                        </div>
                                    </ScrollReveal>

                                    <ScrollReveal delay={0.16}>
                                        <div className="flex items-start gap-4 p-4 rounded-xl border bg-card hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                                                <MapPin className="h-5 w-5" />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-sm font-bold">Headquarters</h4>
                                                <p className="text-xs text-muted-foreground">
                                                    Healthcare Technology Hub, Building 4B, Digital Park, Cyber City, India
                                                </p>
                                            </div>
                                        </div>
                                    </ScrollReveal>

                                    <ScrollReveal delay={0.2}>
                                        <div className="flex items-start gap-4 p-4 rounded-xl border bg-card hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 transition-all duration-300">
                                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                                                <Clock className="h-5 w-5" />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-sm font-bold">Operating Hours</h4>
                                                <p className="text-xs text-muted-foreground">Emergency Operations: 24/7 / 365 Days</p>
                                                <p className="text-xs text-muted-foreground">Office Desk: Mon - Sat (9:00 AM - 6:00 PM)</p>
                                            </div>
                                        </div>
                                    </ScrollReveal>
                                </div>
                            </div>

                            {/* Contact Form (7 cols) */}
                            <div className="lg:col-span-7">
                                <ScrollReveal delay={0.1}>
                                    <div className="p-6 md:p-8 rounded-2xl border bg-card shadow-xs space-y-6">
                                    <div className="space-y-1.5">
                                        <h3 className="text-xl font-bold">Send Us a Message</h3>
                                        <p className="text-xs text-muted-foreground">
                                            Fill in your details below and our support team will get back to you within 24 hours.
                                        </p>
                                    </div>

                                    {submitted ? (
                                        <div className="p-8 border border-emerald-500/30 bg-emerald-500/10 rounded-xl text-center space-y-4">
                                            <div className="h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                                                <CheckCircle2 className="h-6 w-6" />
                                            </div>
                                            <h4 className="text-lg font-bold text-foreground">Message Sent Successfully!</h4>
                                            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                                                Thank you for contacting RaktCare. A support representative has received your request and will contact you shortly.
                                            </p>
                                            <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                                                Send Another Message
                                            </Button>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleSubmit} className="space-y-4">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="name" className="text-xs font-semibold">Your Name *</Label>
                                                    <Input
                                                        id="name"
                                                        name="name"
                                                        placeholder="John Doe"
                                                        required
                                                        value={formData.name}
                                                        onChange={handleChange}
                                                        className="text-xs"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="email" className="text-xs font-semibold">Email Address *</Label>
                                                    <Input
                                                        id="email"
                                                        name="email"
                                                        type="email"
                                                        placeholder="john@example.com"
                                                        required
                                                        value={formData.email}
                                                        onChange={handleChange}
                                                        className="text-xs"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="phone" className="text-xs font-semibold">Phone Number</Label>
                                                    <Input
                                                        id="phone"
                                                        name="phone"
                                                        type="tel"
                                                        placeholder="+91 9876543210"
                                                        value={formData.phone}
                                                        onChange={handleChange}
                                                        className="text-xs"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="subject" className="text-xs font-semibold">Subject *</Label>
                                                    <select
                                                        id="subject"
                                                        name="subject"
                                                        value={formData.subject}
                                                        onChange={handleChange}
                                                        className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                                    >
                                                        <option value="General Inquiry">General Inquiry</option>
                                                        <option value="Donor Support">Donor Support</option>
                                                        <option value="Hospital Partnership">Hospital Partnership</option>
                                                        <option value="Technical Issue">Technical Issue / Bug</option>
                                                        <option value="Feedback">Feedback</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="message" className="text-xs font-semibold">Your Message *</Label>
                                                <Textarea
                                                    id="message"
                                                    name="message"
                                                    rows={5}
                                                    placeholder="How can we help you?"
                                                    required
                                                    value={formData.message}
                                                    onChange={handleChange}
                                                    className="text-xs resize-none"
                                                />
                                            </div>

                                            <DonationPulseButton
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full gap-2"
                                            >
                                                {isSubmitting ? (
                                                    "Sending..."
                                                ) : (
                                                    <>
                                                        <Send className="h-4 w-4" /> Send Message
                                                    </>
                                                )}
                                            </DonationPulseButton>
                                        </form>
                                    )}
                                    </div>
                                </ScrollReveal>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
