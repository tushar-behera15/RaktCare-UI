"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Calendar, HeartHandshake, Loader2, MapPin, Plus, Users } from "lucide-react";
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
import { BASE_URL } from "@/lib/api";

interface Campaign {
    _id: string;
    title: string;
    bloodGroup: string;
    targetDonors: number;
    registeredDonors: string[];
    urgency: string;
    location: string;
    scheduleDate: string;
    description?: string;
    status: "open" | "closed" | "completed";
}

const BLOOD_GROUPS = ["ALL", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function HospitalDonationRequestsPage() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [hospitalId, setHospitalId] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);

    const [title, setTitle] = useState("");
    const [bloodGroup, setBloodGroup] = useState("ALL");
    const [targetDonors, setTargetDonors] = useState("10");
    const [urgency, setUrgency] = useState("medium");
    const [location, setLocation] = useState("");
    const [scheduleDate, setScheduleDate] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchCampaigns = useCallback(async () => {
        try {
            const meRes = await axios.get(`${BASE_URL}/hospital/settings/me`, { withCredentials: true });
            const hId = meRes.data?.data?.hospital?._id || "";
            setHospitalId(hId);

            const campRes = await axios.get(`${BASE_URL}/hospital/donation-campaigns`, {
                params: hId ? { hospitalId: hId } : undefined,
            });
            setCampaigns(Array.isArray(campRes.data?.data) ? campRes.data.data : []);
        } catch {
            setCampaigns([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchCampaigns();
        });
        return () => {
            active = false;
        };
    }, [fetchCampaigns]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            await axios.post(
                `${BASE_URL}/hospital/donation-campaigns`,
                {
                    title: title.trim(),
                    bloodGroup,
                    targetDonors: Number(targetDonors),
                    urgency,
                    location: location.trim(),
                    scheduleDate: new Date(scheduleDate).toISOString(),
                    description: description.trim(),
                },
                { withCredentials: true }
            );
            toast.success("Donation request published to donor portal.");
            setCreateOpen(false);
            setTitle("");
            setLocation("");
            setDescription("");
            void fetchCampaigns();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to publish donation request.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = async (id: string) => {
        try {
            await axios.patch(
                `${BASE_URL}/hospital/donation-campaigns/${id}`,
                { status: "closed" },
                { withCredentials: true }
            );
            toast.success("Donation request closed.");
            void fetchCampaigns();
        } catch {
            toast.error("Failed to close donation request.");
        }
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Donation Requests"
                description={`Publish donor recruitment opportunities to the donor-facing Donate Blood page${hospitalId ? "" : ""}.`}
                actions={
                    <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
                        <Plus className="h-4 w-4" /> Create Donation Request
                    </Button>
                }
            />

            {loading ? (
                <LoadingSkeleton rows={3} />
            ) : campaigns.length === 0 ? (
                <EmptyState
                    icon={HeartHandshake}
                    title="No Donation Requests Published"
                    description="Create a donor recruitment request to invite eligible donors."
                />
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {campaigns.map((camp) => (
                        <Card key={camp._id} className="flex flex-col justify-between">
                            <CardContent className="p-5 space-y-3 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                    <BloodGroupBadge bloodGroup={camp.bloodGroup} />
                                    <div className="flex gap-1.5">
                                        <UrgencyBadge urgency={camp.urgency} />
                                        <StatusBadge status={camp.status} />
                                    </div>
                                </div>
                                <h3 className="text-sm font-bold">{camp.title}</h3>
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" /> {camp.location}
                                </p>
                                <div className="flex items-center justify-between text-xs pt-2 border-t">
                                    <span className="flex items-center gap-1 font-medium">
                                        <Users className="h-3.5 w-3.5 text-primary" /> {camp.registeredDonors?.length ?? 0} / {camp.targetDonors} donors
                                    </span>
                                    <span className="text-muted-foreground flex items-center gap-1">
                                        <Calendar className="h-3 w-3" /> {new Date(camp.scheduleDate).toLocaleDateString()}
                                    </span>
                                </div>
                            </CardContent>
                            {camp.status === "open" && (
                                <div className="px-5 pb-4">
                                    <Button size="sm" variant="outline" className="w-full text-xs h-8" onClick={() => void handleClose(camp._id)}>
                                        Close Recruitment
                                    </Button>
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
            )}

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Create Donation Request</DialogTitle>
                        <DialogDescription className="text-xs">Published immediately to the Donor Donate Blood page.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Title</Label>
                            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Urgent O- Donor Drive" required />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                                <Label>Blood Group</Label>
                                <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-xs">
                                    {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Target Donors</Label>
                                <Input type="number" min={1} value={targetDonors} onChange={(e) => setTargetDonors(e.target.value)} required />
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
                            <Label>Location</Label>
                            <Input value={location} onChange={(e) => setLocation(e.target.value)} required />
                        </div>
                        <div className="space-y-1">
                            <Label>Schedule Date & Time</Label>
                            <Input type="datetime-local" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} required />
                        </div>
                        <div className="space-y-1">
                            <Label>Description</Label>
                            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish Request"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
