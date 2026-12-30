"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Calendar, CheckCircle2, Edit3, HeartHandshake, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/PageHeader";
import { BloodGroupBadge, StatusBadge, UrgencyBadge } from "@/components/shared/StatusBadge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { BASE_URL } from "@/lib/api";

interface TransferOffer {
    _id: string;
    offeringHospitalId?: { hospitalName?: string; city?: string };
    unitsOffered: number;
    status: string;
    remarks?: string;
}

interface TransferRequestItem {
    _id: string;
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

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const COMPONENTS = ["Whole Blood", "PRBC", "FFP", "Platelets", "Cryoprecipitate"];

export default function MyBloodRequestsPage() {
    const [requests, setRequests] = useState<TransferRequestItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [createOpen, setCreateOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<TransferRequestItem | null>(null);
    const [cancelTarget, setCancelTarget] = useState<TransferRequestItem | null>(null);
    const [detailTarget, setDetailTarget] = useState<TransferRequestItem | null>(null);

    const [bloodGroup, setBloodGroup] = useState("O+");
    const [component, setComponent] = useState("Whole Blood");
    const [unitsRequired, setUnitsRequired] = useState("2");
    const [urgency, setUrgency] = useState("high");
    const [requiredDate, setRequiredDate] = useState("");
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchRequests = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital/transfer-requests`, {
                params: { scope: "mine" },
                withCredentials: true,
            });
            setRequests(Array.isArray(res.data?.data) ? res.data.data : []);
        } catch {
            toast.error("Failed to fetch your blood requests.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchRequests();
        });
        return () => {
            active = false;
        };
    }, [fetchRequests]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            await axios.post(
                `${BASE_URL}/hospital/transfer-requests`,
                {
                    bloodGroup,
                    component,
                    unitsRequired: Number(unitsRequired),
                    urgency,
                    requiredDate: new Date(requiredDate).toISOString(),
                    reason: reason.trim(),
                },
                { withCredentials: true }
            );
            toast.success("Blood request published.");
            setCreateOpen(false);
            setReason("");
            void fetchRequests();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to publish request.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editTarget) return;
        try {
            setSubmitting(true);
            await axios.patch(
                `${BASE_URL}/hospital/transfer-requests/${editTarget._id}`,
                {
                    unitsRequired: Number(unitsRequired),
                    urgency,
                    requiredDate: requiredDate ? new Date(requiredDate).toISOString() : undefined,
                    reason: reason.trim(),
                },
                { withCredentials: true }
            );
            toast.success("Blood request updated.");
            setEditTarget(null);
            void fetchRequests();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to update request.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancel = async () => {
        if (!cancelTarget) return;
        try {
            setSubmitting(true);
            const res = await axios.patch(
                `${BASE_URL}/hospital/transfer-requests/${cancelTarget._id}/cancel`,
                {},
                { withCredentials: true }
            );
            toast.success(res.data?.message || "Request cancelled.");
            setCancelTarget(null);
            void fetchRequests();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to cancel request.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleOfferAction = async (reqId: string, offerId: string, action: "approved" | "rejected" | "complete") => {
        try {
            setSubmitting(true);
            if (action === "complete") {
                await axios.patch(
                    `${BASE_URL}/hospital/transfer-requests/${reqId}/offers/${offerId}/complete`,
                    {},
                    { withCredentials: true }
                );
                toast.success("Transfer verified and inventory updated.");
            } else {
                await axios.patch(
                    `${BASE_URL}/hospital/transfer-requests/${reqId}/offers/${offerId}/status`,
                    { status: action },
                    { withCredentials: true }
                );
                toast.success(`Offer ${action}.`);
            }
            setDetailTarget(null);
            void fetchRequests();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to process offer.");
        } finally {
            setSubmitting(false);
        }
    };

    const filtered = statusFilter === "ALL" ? requests : requests.filter((r) => r.status === statusFilter);

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="My Blood Requests"
                description="Publish, edit, cancel, and fulfill your hospital's blood transfer requirements."
                actions={
                    <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
                        <Plus className="h-4 w-4" /> Create Request
                    </Button>
                }
            />

            <div className="flex flex-wrap gap-2">
                {["ALL", "open", "partially_fulfilled", "fulfilled", "cancelled"].map((st) => (
                    <Button
                        key={st}
                        size="sm"
                        variant={statusFilter === st ? "default" : "outline"}
                        className="text-xs capitalize h-8"
                        onClick={() => setStatusFilter(st)}
                    >
                        {st.replace(/_/g, " ")}
                    </Button>
                ))}
            </div>

            {loading ? (
                <LoadingSkeleton rows={4} />
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={HeartHandshake}
                    title="No Blood Requests Found"
                    description="Publish a blood requirement when your hospital needs units from the partner network."
                />
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((req) => {
                        const pct = Math.min(100, Math.round((req.unitsFulfilled / Math.max(1, req.unitsRequired)) * 100));
                        return (
                            <Card key={req._id} className="flex flex-col justify-between">
                                <CardContent className="p-5 space-y-3 flex-1">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <BloodGroupBadge bloodGroup={req.bloodGroup} />
                                            <span className="text-xs font-semibold">{req.component}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <UrgencyBadge urgency={req.urgency} />
                                            <StatusBadge status={req.status} />
                                        </div>
                                    </div>

                                    <p className="text-xs text-muted-foreground line-clamp-2">{req.reason}</p>

                                    <div className="space-y-1 text-xs">
                                        <div className="flex justify-between">
                                            <span>{req.unitsFulfilled} / {req.unitsRequired} units</span>
                                            <span className="text-muted-foreground">{req.offers?.length || 0} offers</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                                            <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>

                                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                                        <Calendar className="h-3 w-3" /> Due {new Date(req.requiredDate).toLocaleDateString()}
                                    </p>
                                </CardContent>

                                <div className="px-5 pb-4 flex flex-wrap gap-2">
                                    <Button size="sm" variant="outline" className="flex-1 text-xs h-8" onClick={() => setDetailTarget(req)}>
                                        Offers ({req.offers?.length || 0})
                                    </Button>
                                    {req.status !== "fulfilled" && req.status !== "cancelled" && (
                                        <>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-8 px-2.5"
                                                onClick={() => {
                                                    setEditTarget(req);
                                                    setUnitsRequired(String(req.unitsRequired));
                                                    setUrgency(req.urgency);
                                                    setRequiredDate(req.requiredDate.slice(0, 10));
                                                    setReason(req.reason);
                                                }}
                                            >
                                                <Edit3 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-8 px-2.5 text-destructive"
                                                onClick={() => setCancelTarget(req)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Create / Edit Dialog */}
            <Dialog open={createOpen || !!editTarget} onOpenChange={(o) => { if (!o) { setCreateOpen(false); setEditTarget(null); } }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{editTarget ? "Edit Blood Request" : "Create Blood Request"}</DialogTitle>
                        <DialogDescription className="text-xs">Specify blood group, component, and deadline.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={editTarget ? handleUpdate : handleCreate} className="space-y-3 text-xs">
                        {!editTarget && (
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label>Blood Group</Label>
                                    <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-xs">
                                        {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <Label>Component</Label>
                                    <select value={component} onChange={(e) => setComponent(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-xs">
                                        {COMPONENTS.map((c) => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Units Required</Label>
                                <Input type="number" min={1} value={unitsRequired} onChange={(e) => setUnitsRequired(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label>Urgency</Label>
                                <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-xs">
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Deadline Date</Label>
                            <Input type="date" value={requiredDate} onChange={(e) => setRequiredDate(e.target.value)} required />
                        </div>
                        <div className="space-y-1">
                            <Label>Clinical Reason</Label>
                            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} required />
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : editTarget ? "Save Changes" : "Publish Request"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Offers Review Dialog */}
            <Dialog open={!!detailTarget} onOpenChange={() => setDetailTarget(null)}>
                <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-base">Received Blood Offers</DialogTitle>
                        <DialogDescription className="text-xs">
                            {detailTarget?.bloodGroup} ({detailTarget?.component}) — {detailTarget?.unitsFulfilled}/{detailTarget?.unitsRequired} fulfilled
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2.5 text-xs">
                        {(!detailTarget?.offers || detailTarget.offers.length === 0) ? (
                            <p className="text-muted-foreground">No offers received yet.</p>
                        ) : (
                            detailTarget.offers.map((offer) => (
                                <div key={offer._id} className="rounded-lg border p-3 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <p className="font-bold">{offer.offeringHospitalId?.hospitalName || "Partner Hospital"}</p>
                                        <StatusBadge status={offer.status} />
                                    </div>
                                    <p className="text-muted-foreground">{offer.unitsOffered} unit(s) offered</p>
                                    {offer.status === "pending" && (
                                        <div className="flex gap-2">
                                            <Button size="sm" className="h-7 text-xs" disabled={submitting} onClick={() => void handleOfferAction(detailTarget._id, offer._id, "approved")}>
                                                Approve & Reserve
                                            </Button>
                                            <Button size="sm" variant="outline" className="h-7 text-xs" disabled={submitting} onClick={() => void handleOfferAction(detailTarget._id, offer._id, "rejected")}>
                                                Reject
                                            </Button>
                                        </div>
                                    )}
                                    {offer.status === "approved" && (
                                        <Button size="sm" className="h-7 text-xs gap-1" disabled={submitting} onClick={() => void handleOfferAction(detailTarget._id, offer._id, "complete")}>
                                            <CheckCircle2 className="h-3.5 w-3.5" /> Verify Receipt & Complete
                                        </Button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={!!cancelTarget}
                onOpenChange={(o) => { if (!o) setCancelTarget(null); }}
                title="Cancel Blood Request"
                description="Cancelling this request will release any reserved blood units from partner hospitals. This cannot be undone."
                confirmLabel="Cancel Request"
                destructive
                loading={submitting}
                onConfirm={() => void handleCancel()}
            />
        </div>
    );
}
