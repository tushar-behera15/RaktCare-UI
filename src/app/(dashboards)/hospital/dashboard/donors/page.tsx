"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Mail, MapPin, ShieldCheck, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/PageHeader";
import { BloodGroupBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";

interface SentInvite {
    _id: string;
    bloodGroup: string;
    message: string;
    preferredDate?: string;
    status: string;
    donorDisplayName: string;
    donorCity: string;
}

export default function HospitalDonorsPage() {
    const [invitations, setInvitations] = useState<SentInvite[]>([]);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);

    const fetchInvitations = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital/donors/invitations`, {
                withCredentials: true,
            });
            setInvitations(Array.isArray(res.data?.data) ? res.data.data : []);
        } catch {
            setInvitations([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchInvitations();
        });
        return () => {
            active = false;
        };
    }, [fetchInvitations]);

    const filtered =
        statusFilter === "ALL" ? invitations : invitations.filter((i) => i.status === statusFilter);

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Donor Management"
                description="Track sent donation invitations and donor responses while preserving donor contact privacy."
                actions={
                    <Link href="/find-donors">
                        <Button size="sm" className="gap-1.5">
                            <UserPlus className="h-4 w-4" /> Find & Invite Donors
                        </Button>
                    </Link>
                }
            />

            <div className="flex flex-wrap gap-2">
                {["ALL", "pending", "accepted", "declined", "completed"].map((st) => (
                    <Button
                        key={st}
                        size="sm"
                        variant={statusFilter === st ? "default" : "outline"}
                        className="text-xs capitalize h-8"
                        onClick={() => setStatusFilter(st)}
                    >
                        {st}
                    </Button>
                ))}
            </div>

            {loading ? (
                <LoadingSkeleton rows={4} />
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No Donor Invitations Found"
                    description="Invite consenting donors from the Find Donors directory to track responses here."
                />
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((inv) => (
                        <Card key={inv._id}>
                            <CardContent className="p-5 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <BloodGroupBadge bloodGroup={inv.bloodGroup} />
                                        <div>
                                            <p className="text-sm font-bold flex items-center gap-1">
                                                {inv.donorDisplayName}
                                                <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                                            </p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                <MapPin className="h-3 w-3" /> {inv.donorCity || "Private"}
                                            </p>
                                        </div>
                                    </div>
                                    <StatusBadge status={inv.status} />
                                </div>

                                <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                                    <Mail className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                    <span>{inv.message}</span>
                                </p>

                                {inv.preferredDate && (
                                    <p className="text-[11px] text-muted-foreground border-t pt-2">
                                        Preferred: {new Date(inv.preferredDate).toLocaleString()}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
