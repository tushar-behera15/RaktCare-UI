"use client";

import { useState } from "react";
import axios from "axios";
import { Building2, CalendarCheck, Check, Loader2, Mail, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BASE_URL } from "@/lib/api";
import { DonorInvitationItem } from "./types";

interface InvitationsCardProps {
    invitations: DonorInvitationItem[];
    onResponded: () => void;
}

export function InvitationsCard({ invitations, onResponded }: InvitationsCardProps) {
    const [respondingId, setRespondingId] = useState<string | null>(null);

    const handleRespond = async (id: string, action: "accept" | "decline") => {
        try {
            setRespondingId(id);
            const res = await axios.patch(
                `${BASE_URL}/donor/invitations/${id}/respond`,
                { action },
                { withCredentials: true }
            );
            toast.success(res.data?.message || `Invitation ${action}ed.`);
            onResponded();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || `Failed to ${action} invitation.`);
        } finally {
            setRespondingId(null);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" /> Hospital Invitations ({invitations.length})
                </CardTitle>
                <CardDescription className="text-xs">
                    Direct donation invitations from verified hospitals. Accepting books an appointment subject to on-site medical screening.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {invitations.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                        No donation invitations received yet.
                    </div>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                        {invitations.map((inv) => (
                            <div key={inv._id} className="rounded-xl border p-4 space-y-3 bg-muted/20">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="text-sm font-bold flex items-center gap-1.5">
                                            <Building2 className="h-3.5 w-3.5 text-primary" />
                                            {inv.hospitalId?.hospitalName || "Partner Hospital"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {[inv.hospitalId?.city, inv.hospitalId?.state].filter(Boolean).join(", ")}
                                        </p>
                                    </div>
                                    <Badge variant="outline" className="capitalize text-[10px]">
                                        {inv.status}
                                    </Badge>
                                </div>

                                <p className="text-xs text-foreground">{inv.message}</p>

                                {inv.preferredDate && (
                                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                                        <CalendarCheck className="h-3 w-3" />
                                        Preferred: {new Date(inv.preferredDate).toLocaleString()}
                                    </p>
                                )}

                                {inv.status === "pending" && (
                                    <div className="flex items-center gap-2 pt-1">
                                        <Button
                                            size="sm"
                                            className="flex-1 h-8 text-xs gap-1"
                                            disabled={respondingId === inv._id}
                                            onClick={() => void handleRespond(inv._id, "accept")}
                                        >
                                            {respondingId === inv._id ? (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            ) : (
                                                <Check className="h-3.5 w-3.5" />
                                            )}
                                            Accept & Book
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-8 text-xs gap-1"
                                            disabled={respondingId === inv._id}
                                            onClick={() => void handleRespond(inv._id, "decline")}
                                        >
                                            <X className="h-3.5 w-3.5" /> Decline
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
