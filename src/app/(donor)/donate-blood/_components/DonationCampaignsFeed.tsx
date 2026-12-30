"use client";

import { useState } from "react";
import axios from "axios";
import { Calendar, Loader2, MapPin, Megaphone, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BASE_URL } from "@/lib/api";
import { OpenDonationCampaign } from "./types";

interface DonationCampaignsFeedProps {
    campaigns: OpenDonationCampaign[];
    isDonorAuthenticated: boolean;
    onRegistered: () => void;
}

export function DonationCampaignsFeed({
    campaigns,
    isDonorAuthenticated,
    onRegistered,
}: DonationCampaignsFeedProps) {
    const [registeringId, setRegisteringId] = useState<string | null>(null);

    const handleRegister = async (campaignId: string) => {
        if (!isDonorAuthenticated) {
            toast.error("Please log in as a donor to register for a donation drive.");
            return;
        }
        try {
            setRegisteringId(campaignId);
            const res = await axios.post(
                `${BASE_URL}/donor/donation-campaigns/${campaignId}/register`,
                {},
                { withCredentials: true }
            );
            toast.success(res.data?.message || "Registered for donation drive!");
            onRegistered();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to register for donation drive.");
        } finally {
            setRegisteringId(null);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-primary" /> Hospital Donation Opportunities ({campaigns.length})
                </CardTitle>
                <CardDescription className="text-xs">
                    Join organized hospital donor drives to support community blood supply.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {campaigns.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                        No open donation drives right now. You can still book an appointment at any donation centre above.
                    </div>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {campaigns.map((camp) => (
                            <div key={camp._id} className="rounded-xl border p-4 space-y-3 bg-card flex flex-col justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-bold line-clamp-1">{camp.title}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {camp.hospitalId?.hospitalName || "Partner Hospital"}
                                            </p>
                                        </div>
                                        <Badge variant="outline" className="text-[10px] font-bold">
                                            {camp.bloodGroup}
                                        </Badge>
                                    </div>

                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <MapPin className="h-3 w-3 shrink-0" /> {camp.location}
                                    </p>
                                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" /> {new Date(camp.scheduleDate).toLocaleDateString()}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Users className="h-3 w-3" /> {camp.registeredDonors?.length ?? 0} / {camp.targetDonors}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="w-full text-xs h-8"
                                    disabled={registeringId === camp._id}
                                    onClick={() => void handleRegister(camp._id)}
                                >
                                    {registeringId === camp._id ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        "Register & Schedule"
                                    )}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
