"use client";

import Link from "next/link";
import { CalendarCheck2, CheckCircle2, Clock, Droplet, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DonorMeUser, DonorProfileData } from "./types";

interface EligibilityCardProps {
    user: DonorMeUser | null;
    donor: DonorProfileData | null;
    loading: boolean;
}

export function EligibilityCard({ user, donor, loading }: EligibilityCardProps) {
    if (loading) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="h-20 animate-pulse rounded-lg bg-muted" />
                </CardContent>
            </Card>
        );
    }

    if (!user || user.role !== "donor") {
        return (
            <Card className="border-primary/20 bg-primary/5">
                <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5">
                    <div className="space-y-1">
                        <h2 className="text-base font-bold flex items-center gap-2">
                            <Droplet className="h-4 w-4 text-primary fill-primary" /> Sign in as a Donor to Book
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Log in to your donor account to check your 90-day eligibility and schedule a blood donation appointment.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <Link href="/auth/login">
                            <Button size="sm">Login</Button>
                        </Link>
                        <Link href="/auth/signup">
                            <Button size="sm" variant="outline">Become Donor</Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        );
    }

    let nextEligibleDate: Date | null = null;
    let isCooldownActive = false;

    if (donor?.lastDonationDate) {
        const last = new Date(donor.lastDonationDate);
        const next = new Date(last);
        next.setDate(next.getDate() + 90);
        if (new Date() < next) {
            isCooldownActive = true;
            nextEligibleDate = next;
        }
    }

    return (
        <Card className="border-primary/20">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                    <CalendarCheck2 className="h-4 w-4 text-primary" /> Donor Eligibility Status
                </CardTitle>
                <Badge
                    variant="outline"
                    className={
                        isCooldownActive
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-600"
                            : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600"
                    }
                >
                    {isCooldownActive ? "Cooldown Active" : "Eligible to Donate"}
                </Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-muted-foreground">Blood Group</p>
                    <p className="text-lg font-black text-primary mt-0.5">{user.bloodGroup || "Not set"}</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-muted-foreground">Total Donations</p>
                    <p className="text-lg font-bold mt-0.5">{donor?.donationCount ?? 0}</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-muted-foreground">Last Donation</p>
                    <p className="font-semibold mt-1">
                        {donor?.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString() : "Never"}
                    </p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-muted-foreground">Status</p>
                    {isCooldownActive && nextEligibleDate ? (
                        <p className="font-semibold text-amber-600 flex items-center gap-1 mt-1">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            After {nextEligibleDate.toLocaleDateString()}
                        </p>
                    ) : donor ? (
                        <p className="font-semibold text-emerald-600 flex items-center gap-1 mt-1">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Ready Now
                        </p>
                    ) : (
                        <p className="font-semibold text-amber-600 flex items-center gap-1 mt-1">
                            <ShieldAlert className="h-3.5 w-3.5 shrink-0" /> Complete Profile
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
