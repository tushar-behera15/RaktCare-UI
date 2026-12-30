"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Loader2, MapPin, RefreshCw, ShieldAlert, Users } from "lucide-react";
import { toast } from "sonner";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BASE_URL } from "@/lib/api";
import { useSession } from "@/providers/session-provider";
import { DonorCard } from "./_components/DonorCard";
import { PrivacySafeDonor, SentInvitationItem } from "./_components/types";

const BLOOD_GROUPS = ["ALL", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export default function FindDonorsPage() {
    const { user, loading: sessionLoading } = useSession();
    const isHospital = user?.role === "hospital";

    const [bloodGroup, setBloodGroup] = useState("ALL");
    const [location, setLocation] = useState("");
    const [availableOnly, setAvailableOnly] = useState(true);
    const [eligibleOnly, setEligibleOnly] = useState(true);

    const [donors, setDonors] = useState<PrivacySafeDonor[]>([]);
    const [invitations, setInvitations] = useState<SentInvitationItem[]>([]);
    const [loading, setLoading] = useState(true);

    const [inviteTarget, setInviteTarget] = useState<PrivacySafeDonor | null>(null);
    const [inviteMessage, setInviteMessage] = useState("");
    const [preferredDate, setPreferredDate] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchData = useCallback(async () => {
        if (!isHospital) {
            setLoading(false);
            return;
        }
        try {
            const params: Record<string, string> = {};
            if (bloodGroup !== "ALL") params.bloodGroup = bloodGroup;
            if (location.trim()) params.location = location.trim();
            if (availableOnly) params.availableOnly = "true";
            if (eligibleOnly) params.eligibleOnly = "true";

            const [donorRes, invRes] = await Promise.allSettled([
                axios.get(`${BASE_URL}/hospital/donors/find`, { params, withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/donors/invitations`, { withCredentials: true }),
            ]);

            if (donorRes.status === "fulfilled" && Array.isArray(donorRes.value.data?.data)) {
                setDonors(donorRes.value.data.data);
            } else {
                setDonors([]);
            }

            if (invRes.status === "fulfilled" && Array.isArray(invRes.value.data?.data)) {
                setInvitations(invRes.value.data.data);
            }
        } finally {
            setLoading(false);
        }
    }, [isHospital, bloodGroup, location, availableOnly, eligibleOnly]);

    useEffect(() => {
        if (sessionLoading) return;
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchData();
        });
        return () => {
            active = false;
        };
    }, [sessionLoading, fetchData]);

    const handleSendInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inviteTarget) return;

        try {
            setSubmitting(true);
            const res = await axios.post(
                `${BASE_URL}/hospital/donors/invite`,
                {
                    donorId: inviteTarget._id,
                    message: inviteMessage.trim(),
                    preferredDate: preferredDate ? new Date(preferredDate).toISOString() : undefined,
                },
                { withCredentials: true }
            );
            toast.success(res.data?.message || "Invitation sent!");
            setInviteTarget(null);
            setInviteMessage("");
            setPreferredDate("");
            void fetchData();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to send invitation.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                <section className="border-b bg-gradient-to-b from-primary/10 via-background to-background py-10">
                    <div className="container mx-auto px-4 max-w-6xl text-center space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/20">
                            <Users className="h-4 w-4" /> Consented Donor Network
                        </span>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                            Find & Invite Eligible Donors
                        </h1>
                        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
                            Discover consented donors by blood group and location. Donor contact details remain private until they accept your invitation.
                        </p>
                    </div>
                </section>

                <section className="py-8 bg-muted/10">
                    <div className="container mx-auto px-4 max-w-6xl space-y-6">
                        {!sessionLoading && !isHospital ? (
                            <Card className="p-10 text-center space-y-3">
                                <ShieldAlert className="h-8 w-8 text-destructive mx-auto" />
                                <h2 className="text-lg font-bold">Hospital Authorization Required</h2>
                                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                                    Only verified hospital accounts can search consented donors and send donation invitations.
                                </p>
                            </Card>
                        ) : (
                            <>
                                {/* Filters */}
                                <Card className="p-4 space-y-3">
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                                        <div className="relative md:col-span-5">
                                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Filter by city or state..."
                                                value={location}
                                                onChange={(e) => setLocation(e.target.value)}
                                                className="pl-9 h-9 text-xs"
                                            />
                                        </div>

                                        <div className="md:col-span-3 flex items-center gap-4 text-xs">
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={availableOnly}
                                                    onChange={() => setAvailableOnly((p) => !p)}
                                                    className="accent-primary"
                                                />
                                                Available Only
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={eligibleOnly}
                                                    onChange={() => setEligibleOnly((p) => !p)}
                                                    className="accent-primary"
                                                />
                                                Eligible Only
                                            </label>
                                        </div>

                                        <div className="md:col-span-4 flex justify-end">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setLoading(true);
                                                    void fetchData();
                                                }}
                                                disabled={loading}
                                                className="text-xs gap-1.5"
                                            >
                                                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                                                Refresh
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t">
                                        {BLOOD_GROUPS.map((bg) => (
                                            <button
                                                key={bg}
                                                onClick={() => setBloodGroup(bg)}
                                                className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 transition-all ${
                                                    bloodGroup === bg
                                                        ? "bg-primary text-primary-foreground border-primary"
                                                        : "bg-card text-foreground hover:border-primary/40"
                                                }`}
                                            >
                                                {bg}
                                            </button>
                                        ))}
                                    </div>
                                </Card>

                                {loading ? (
                                    <div className="flex justify-center py-16">
                                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    </div>
                                ) : donors.length === 0 ? (
                                    <Card className="p-10 text-center border-dashed">
                                        <p className="text-sm font-semibold">No Matching Consented Donors Found</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Try adjusting the blood group, location, or eligibility filters.
                                        </p>
                                    </Card>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                        {donors.map((donor) => (
                                            <DonorCard
                                                key={donor._id}
                                                donor={donor}
                                                onInvite={(d) => {
                                                    setInviteTarget(d);
                                                    setInviteMessage(
                                                        `Urgent ${d.bloodGroup} blood donation needed at our hospital blood bank.`
                                                    );
                                                }}
                                            />
                                        ))}
                                    </div>
                                )}

                                {/* Sent Invitations Summary */}
                                {invitations.length > 0 && (
                                    <Card className="p-5 space-y-3">
                                        <h2 className="text-sm font-bold">Sent Invitations ({invitations.length})</h2>
                                        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                                            {invitations.slice(0, 6).map((inv) => (
                                                <div key={inv._id} className="rounded-lg border p-3 flex items-center justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <p className="font-semibold truncate">
                                                            {inv.donorDisplayName} ({inv.bloodGroup})
                                                        </p>
                                                        <p className="text-muted-foreground truncate">{inv.donorCity}</p>
                                                    </div>
                                                    <Badge variant="outline" className="capitalize text-[10px] shrink-0">
                                                        {inv.status}
                                                    </Badge>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                )}
                            </>
                        )}
                    </div>
                </section>
            </main>

            <Dialog open={!!inviteTarget} onOpenChange={() => setInviteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base">
                            Send Donation Invitation
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Invite {inviteTarget?.displayName} ({inviteTarget?.bloodGroup}) without viewing private contact details.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSendInvite} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Preferred Donation Date (Optional)</Label>
                            <Input
                                type="datetime-local"
                                value={preferredDate}
                                onChange={(e) => setPreferredDate(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Invitation Message</Label>
                            <Textarea
                                value={inviteMessage}
                                onChange={(e) => setInviteMessage(e.target.value)}
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Invitation"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Footer />
        </div>
    );
}
