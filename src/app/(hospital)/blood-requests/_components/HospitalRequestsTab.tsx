"use client";

import { useState } from "react";
import axios from "axios";
import { Building2, Calendar, CheckCircle2, Droplet, HandHeart, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BASE_URL } from "@/lib/api";
import { BLOOD_COMPONENTS, BLOOD_GROUPS, BloodTransferRequest } from "./types";

interface HospitalRequestsTabProps {
    requests: BloodTransferRequest[];
    loading: boolean;
    currentHospitalId?: string;
    onRefresh: () => void;
}

export function HospitalRequestsTab({ requests, loading, currentHospitalId, onRefresh }: HospitalRequestsTabProps) {
    const [createOpen, setCreateOpen] = useState(false);
    const [detailRequest, setDetailRequest] = useState<BloodTransferRequest | null>(null);
    const [offerTarget, setOfferTarget] = useState<BloodTransferRequest | null>(null);

    const [bloodGroup, setBloodGroup] = useState<string>("O+");
    const [component, setComponent] = useState<string>("Whole Blood");
    const [unitsRequired, setUnitsRequired] = useState<string>("2");
    const [urgency, setUrgency] = useState<string>("high");
    const [requiredDate, setRequiredDate] = useState<string>("");
    const [reason, setReason] = useState<string>("");
    const [submitting, setSubmitting] = useState(false);

    const [unitsOffered, setUnitsOffered] = useState<string>("1");
    const [offerRemarks, setOfferRemarks] = useState<string>("");
    const [completingOfferId, setCompletingOfferId] = useState<string | null>(null);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const res = await axios.post(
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
            toast.success(res.data?.message || "Transfer request created.");
            setCreateOpen(false);
            setReason("");
            onRefresh();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to create transfer request.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleOffer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!offerTarget) return;
        try {
            setSubmitting(true);
            const res = await axios.post(
                `${BASE_URL}/hospital/transfer-requests/${offerTarget._id}/offer`,
                {
                    unitsOffered: Number(unitsOffered),
                    remarks: offerRemarks.trim() || undefined,
                },
                { withCredentials: true }
            );
            toast.success(res.data?.message || "Blood offer submitted.");
            setOfferTarget(null);
            setOfferRemarks("");
            onRefresh();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to submit blood offer.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCompleteOffer = async (requestId: string, offerId: string) => {
        try {
            setCompletingOfferId(offerId);
            const res = await axios.patch(
                `${BASE_URL}/hospital/transfer-requests/${requestId}/offers/${offerId}/complete`,
                {},
                { withCredentials: true }
            );
            toast.success(res.data?.message || "Transfer completed and inventory updated.");
            setDetailRequest(null);
            onRefresh();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to verify and complete transfer.");
        } finally {
            setCompletingOfferId(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold">Hospital-to-Hospital Blood Requests</h2>
                    <p className="text-xs text-muted-foreground">
                        Coordinate blood unit transfers with partner hospitals and track fulfillment progress.
                    </p>
                </div>
                <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5 shrink-0">
                    <Plus className="h-4 w-4" /> Create Request
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
            ) : requests.length === 0 ? (
                <Card className="p-10 text-center border-dashed">
                    <p className="text-sm font-semibold">No Hospital Transfer Requests</p>
                    <p className="text-xs text-muted-foreground mt-1">
                        Create a blood transfer request or wait for partner hospitals to broadcast needs.
                    </p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {requests.map((req) => {
                        const remaining = Math.max(0, req.unitsRequired - req.unitsFulfilled);
                        const progressPct = Math.min(
                            100,
                            Math.round((req.unitsFulfilled / Math.max(1, req.unitsRequired)) * 100)
                        );
                        return (
                            <Card key={req._id} className="flex flex-col justify-between">
                                <CardContent className="p-5 space-y-4 flex-1">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary font-black text-base border border-primary/20 shrink-0">
                                                {req.bloodGroup}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold line-clamp-1">{req.component}</p>
                                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <Building2 className="h-3 w-3 shrink-0" />
                                                    <span className="line-clamp-1">
                                                        {req.requestingHospitalId?.hospitalName || "Hospital"}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="uppercase text-[10px]">
                                            {req.urgency}
                                        </Badge>
                                    </div>

                                    <p className="text-xs text-muted-foreground line-clamp-2">{req.reason}</p>

                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span>
                                                Fulfilled: <strong>{req.unitsFulfilled}</strong> / {req.unitsRequired} units
                                            </span>
                                            <span className="text-muted-foreground">{remaining} remaining</span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all"
                                                style={{ width: `${progressPct}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-2 border-t">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" /> Due {new Date(req.requiredDate).toLocaleDateString()}
                                        </span>
                                        <Badge variant="secondary" className="capitalize text-[10px]">
                                            {req.status.replace("_", " ")}
                                        </Badge>
                                    </div>
                                </CardContent>

                                <div className="px-5 pb-5 pt-0 flex items-center gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 text-xs h-9"
                                        onClick={() => setDetailRequest(req)}
                                    >
                                        View Details
                                    </Button>
                                    {remaining > 0 &&
                                        req.status !== "cancelled" &&
                                        (!currentHospitalId || req.requestingHospitalId?._id !== currentHospitalId) && (
                                            <Button
                                                size="sm"
                                                className="flex-1 text-xs h-9 gap-1"
                                                onClick={() => {
                                                    setOfferTarget(req);
                                                    setUnitsOffered(String(Math.min(remaining, 1)));
                                                }}
                                            >
                                                <HandHeart className="h-3.5 w-3.5" /> Offer Blood
                                            </Button>
                                        )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Create Transfer Request Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Create Hospital Transfer Request</DialogTitle>
                        <DialogDescription className="text-xs">
                            Broadcast a blood unit requirement to partner hospitals.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Blood Group</Label>
                                <select
                                    value={bloodGroup}
                                    onChange={(e) => setBloodGroup(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                                >
                                    {BLOOD_GROUPS.map((bg) => (
                                        <option key={bg} value={bg}>{bg}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Component</Label>
                                <select
                                    value={component}
                                    onChange={(e) => setComponent(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                                >
                                    {BLOOD_COMPONENTS.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Units Required</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={unitsRequired}
                                    onChange={(e) => setUnitsRequired(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Urgency</Label>
                                <select
                                    value={urgency}
                                    onChange={(e) => setUrgency(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label>Deadline Date</Label>
                            <Input
                                type="date"
                                value={requiredDate}
                                onChange={(e) => setRequiredDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <Label>Reason</Label>
                            <Textarea
                                placeholder="Clinical reason for blood transfer..."
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                required
                            />
                        </div>

                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish Request"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Offer Blood Dialog */}
            <Dialog open={!!offerTarget} onOpenChange={() => setOfferTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Offer Blood Units</DialogTitle>
                        <DialogDescription className="text-xs">
                            Offer {offerTarget?.bloodGroup} ({offerTarget?.component}) from your verified inventory.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleOffer} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Units to Offer</Label>
                            <Input
                                type="number"
                                min={1}
                                max={offerTarget ? offerTarget.unitsRequired - offerTarget.unitsFulfilled : undefined}
                                value={unitsOffered}
                                onChange={(e) => setUnitsOffered(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Transfer Notes (Optional)</Label>
                            <Textarea
                                placeholder="Dispatch & cold-chain notes..."
                                value={offerRemarks}
                                onChange={(e) => setOfferRemarks(e.target.value)}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Blood Offer"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Transfer Details & Offers Dialog */}
            <Dialog open={!!detailRequest} onOpenChange={() => setDetailRequest(null)}>
                <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-base">
                            <Droplet className="h-4 w-4 text-primary" />
                            {detailRequest?.bloodGroup} ({detailRequest?.component}) Transfer Details
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Requested by {detailRequest?.requestingHospitalId?.hospitalName || "Hospital"}
                        </DialogDescription>
                    </DialogHeader>

                    {detailRequest && (
                        <div className="space-y-4 text-xs">
                            <div className="rounded-lg border bg-muted/30 p-3 space-y-1">
                                <p><strong>Reason:</strong> {detailRequest.reason}</p>
                                <p><strong>Progress:</strong> {detailRequest.unitsFulfilled} / {detailRequest.unitsRequired} units fulfilled</p>
                                <p><strong>Deadline:</strong> {new Date(detailRequest.requiredDate).toLocaleDateString()}</p>
                            </div>

                            <div className="space-y-2">
                                <p className="font-bold uppercase tracking-wider text-[11px] text-muted-foreground">
                                    Transfer Offers ({detailRequest.offers?.length || 0})
                                </p>
                                {(!detailRequest.offers || detailRequest.offers.length === 0) ? (
                                    <p className="text-muted-foreground">No offers submitted yet.</p>
                                ) : (
                                    detailRequest.offers.map((offer) => (
                                        <div key={offer._id} className="rounded-lg border p-3 flex items-center justify-between gap-2">
                                            <div>
                                                <p className="font-bold">
                                                    {offer.offeringHospitalId?.hospitalName || "Partner Hospital"}
                                                </p>
                                                <p className="text-muted-foreground">
                                                    {offer.unitsOffered} unit(s) · Status: {offer.status}
                                                </p>
                                            </div>
                                            {offer.status !== "completed" && (
                                                <Button
                                                    size="sm"
                                                    className="h-8 text-xs gap-1"
                                                    disabled={completingOfferId === offer._id}
                                                    onClick={() => void handleCompleteOffer(detailRequest._id, offer._id)}
                                                >
                                                    <CheckCircle2 className="h-3.5 w-3.5" /> Verify & Complete
                                                </Button>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
