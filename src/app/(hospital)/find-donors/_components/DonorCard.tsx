"use client";

import { CheckCircle2, Droplet, MapPin, Send, ShieldCheck, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PrivacySafeDonor } from "./types";

interface DonorCardProps {
    donor: PrivacySafeDonor;
    onInvite: (donor: PrivacySafeDonor) => void;
}

export function DonorCard({ donor, onInvite }: DonorCardProps) {
    return (
        <Card className="h-full flex flex-col justify-between border hover:border-primary/40 hover:shadow-md transition-all">
            <CardContent className="p-5 space-y-4 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black text-base shrink-0">
                            {donor.bloodGroup}
                        </div>
                        <div>
                            <h3 className="text-sm font-bold flex items-center gap-1.5">
                                {donor.displayName}
                                <ShieldCheck className="h-3.5 w-3.5 text-blue-500" aria-label="Consented Donor" />
                            </h3>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <MapPin className="h-3 w-3 shrink-0" />
                                {[donor.city, donor.state].filter(Boolean).join(", ") || "Location Private"}
                            </p>
                        </div>
                    </div>

                    <Badge
                        variant="outline"
                        className={
                            donor.isAvailableForDonation
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 text-[10px]"
                                : "text-muted-foreground text-[10px]"
                        }
                    >
                        {donor.isAvailableForDonation ? "Available" : "Unavailable"}
                    </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-muted/40 p-3 rounded-lg border">
                    <div>
                        <p className="text-[10px] text-muted-foreground">Preliminary Check</p>
                        <p className={`font-bold flex items-center gap-1 ${donor.preliminaryEligible ? "text-emerald-600" : "text-amber-600"}`}>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {donor.preliminaryEligible ? "Eligible" : "Needs Review"}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] text-muted-foreground">Past Donations</p>
                        <p className="font-bold flex items-center gap-1">
                            <Droplet className="h-3.5 w-3.5 text-primary" /> {donor.donationCount}
                        </p>
                    </div>
                </div>

                <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                    Contact details protected; invite via platform.
                </p>
            </CardContent>

            <div className="px-5 pb-5 pt-0">
                <Button
                    size="sm"
                    className="w-full text-xs font-bold h-9 gap-1.5"
                    onClick={() => onInvite(donor)}
                >
                    <Send className="h-3.5 w-3.5" /> Send Donation Invitation
                </Button>
            </div>
        </Card>
    );
}
