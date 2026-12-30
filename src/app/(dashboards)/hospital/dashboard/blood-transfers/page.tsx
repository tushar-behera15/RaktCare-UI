"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { ArrowsUpFromLine, CheckCircle2, HandHeart, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/PageHeader";
import { BloodGroupBadge, StatusBadge, UrgencyBadge } from "@/components/shared/StatusBadge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";

interface TransferOffer {
    _id: string;
    offeringHospitalId?: { _id?: string; hospitalName?: string };
    unitsOffered: number;
    status: string;
    completedAt?: string;
}

interface TransferRecord {
    _id: string;
    requestingHospitalId?: { _id?: string; hospitalName?: string; city?: string };
    bloodGroup: string;
    component: string;
    unitsRequired: number;
    unitsFulfilled: number;
    urgency: string;
    reason: string;
    requiredDate: string;
    status: string;
    offers: TransferOffer[];
}

export default function BloodTransfersPage() {
    const [tab, setTab] = useState<"incoming" | "outgoing">("incoming");
    const [incoming, setIncoming] = useState<TransferRecord[]>([]);
    const [outgoing, setOutgoing] = useState<TransferRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [actingId, setActingId] = useState<string | null>(null);

    const fetchTransfers = useCallback(async () => {
        try {
            const [inRes, outRes] = await Promise.allSettled([
                axios.get(`${BASE_URL}/hospital/transfer-requests`, { params: { scope: "incoming" }, withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/transfer-requests`, { params: { scope: "mine" }, withCredentials: true }),
            ]);
            setIncoming(inRes.status === "fulfilled" && Array.isArray(inRes.value.data?.data) ? inRes.value.data.data : []);
            setOutgoing(outRes.status === "fulfilled" && Array.isArray(outRes.value.data?.data) ? outRes.value.data.data : []);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchTransfers();
        });
        return () => {
            active = false;
        };
    }, [fetchTransfers]);

    const handleQuickOffer = async (req: TransferRecord) => {
        const remaining = req.unitsRequired - req.unitsFulfilled;
        if (remaining <= 0) return;
        try {
            setActingId(req._id);
            await axios.post(
                `${BASE_URL}/hospital/transfer-requests/${req._id}/offer`,
                { unitsOffered: 1, remarks: "Offered via Hospital Transfers console" },
                { withCredentials: true }
            );
            toast.success("1 unit offered from your available inventory.");
            void fetchTransfers();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Unable to offer blood.");
        } finally {
            setActingId(null);
        }
    };

    const handleCompleteOffer = async (reqId: string, offerId: string) => {
        try {
            setActingId(offerId);
            await axios.patch(
                `${BASE_URL}/hospital/transfer-requests/${reqId}/offers/${offerId}/complete`,
                {},
                { withCredentials: true }
            );
            toast.success("Transfer verified & inventory updated.");
            void fetchTransfers();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to complete transfer.");
        } finally {
            setActingId(null);
        }
    };

    const list = tab === "incoming" ? incoming : outgoing;

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Blood Transfers"
                description="Coordinate incoming partner requests and outgoing transfer fulfillments with stock reservation."
                actions={
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setLoading(true);
                            void fetchTransfers();
                        }}
                        disabled={loading}
                        className="gap-1.5"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
                    </Button>
                }
            />

            <Tabs value={tab} onValueChange={(v) => setTab(v as "incoming" | "outgoing")}>
                <TabsList>
                    <TabsTrigger value="incoming">Incoming Requests ({incoming.length})</TabsTrigger>
                    <TabsTrigger value="outgoing">Outgoing Requests ({outgoing.length})</TabsTrigger>
                </TabsList>
            </Tabs>

            {loading ? (
                <LoadingSkeleton rows={4} />
            ) : list.length === 0 ? (
                <EmptyState
                    icon={ArrowsUpFromLine}
                    title={`No ${tab} blood transfers`}
                    description="Hospital-to-hospital transfer requests and dispatch updates appear here."
                />
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {list.map((tr) => {
                        const remaining = Math.max(0, tr.unitsRequired - tr.unitsFulfilled);
                        return (
                            <Card key={tr._id}>
                                <CardContent className="p-5 space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <BloodGroupBadge bloodGroup={tr.bloodGroup} />
                                            <div>
                                                <p className="text-sm font-bold">{tr.component}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {tr.requestingHospitalId?.hospitalName || "Partner Hospital"}
                                                    {tr.requestingHospitalId?.city ? ` · ${tr.requestingHospitalId.city}` : ""}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <UrgencyBadge urgency={tr.urgency} />
                                            <StatusBadge status={tr.status} />
                                        </div>
                                    </div>

                                    <p className="text-xs text-muted-foreground">{tr.reason}</p>
                                    <p className="text-xs font-medium">
                                        Progress: {tr.unitsFulfilled} / {tr.unitsRequired} units ({remaining} remaining)
                                    </p>

                                    {tab === "incoming" && remaining > 0 && tr.status !== "cancelled" && (
                                        <Button
                                            size="sm"
                                            className="w-full text-xs h-8 gap-1.5"
                                            disabled={actingId === tr._id}
                                            onClick={() => void handleQuickOffer(tr)}
                                        >
                                            <HandHeart className="h-3.5 w-3.5" /> Offer 1 Unit From Stock
                                        </Button>
                                    )}

                                    {tab === "outgoing" && tr.offers?.length > 0 && (
                                        <div className="space-y-2 border-t pt-2.5">
                                            <p className="text-[11px] font-bold uppercase text-muted-foreground">
                                                Partner Offers ({tr.offers.length})
                                            </p>
                                            {tr.offers.map((offer) => (
                                                <div key={offer._id} className="flex items-center justify-between rounded-lg border p-2 text-xs">
                                                    <span>
                                                        {offer.offeringHospitalId?.hospitalName || "Partner"} — {offer.unitsOffered} unit(s)
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        <StatusBadge status={offer.status} />
                                                        {offer.status !== "completed" && offer.status !== "rejected" && (
                                                            <Button
                                                                size="sm"
                                                                className="h-7 text-[11px] gap-1"
                                                                disabled={actingId === offer._id}
                                                                onClick={() => void handleCompleteOffer(tr._id, offer._id)}
                                                            >
                                                                <CheckCircle2 className="h-3 w-3" /> Complete
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
