"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Calendar, Loader2, MapPin, Plus, Tent, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";

interface CampRegistration {
    _id: string;
    status: "registered" | "attended" | "donated" | "absent";
    unitsCollected: number;
    donorId?: {
        userId?: { fullName?: string; bloodGroup?: string; city?: string };
    };
}

interface BloodCamp {
    _id: string;
    title: string;
    description: string;
    location: string;
    city: string;
    startDate: string;
    endDate: string;
    targetDonors: number;
    status: "draft" | "published" | "completed" | "cancelled";
    registrations: CampRegistration[];
}

export default function HospitalCampsPage() {
    const [camps, setCamps] = useState<BloodCamp[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [manageCamp, setManageCamp] = useState<BloodCamp | null>(null);

    const [title, setTitle] = useState("");
    const [location, setLocation] = useState("");
    const [city, setCity] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [targetDonors, setTargetDonors] = useState("25");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchCamps = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital/camps`, { withCredentials: true });
            setCamps(Array.isArray(res.data?.data) ? res.data.data : []);
        } catch {
            setCamps([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchCamps();
        });
        return () => {
            active = false;
        };
    }, [fetchCamps]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            await axios.post(
                `${BASE_URL}/hospital/camps`,
                {
                    title: title.trim(),
                    location: location.trim(),
                    city: city.trim(),
                    startDate: new Date(startDate).toISOString(),
                    endDate: new Date(endDate).toISOString(),
                    targetDonors: Number(targetDonors),
                    description: description.trim(),
                    status: "published",
                },
                { withCredentials: true }
            );
            toast.success("Blood camp created and published.");
            setCreateOpen(false);
            setTitle("");
            setLocation("");
            setCity("");
            setDescription("");
            void fetchCamps();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to create blood camp.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCampStatus = async (campId: string, status: BloodCamp["status"]) => {
        try {
            await axios.patch(
                `${BASE_URL}/hospital/camps/${campId}`,
                { status },
                { withCredentials: true }
            );
            toast.success(`Camp marked ${status}.`);
            void fetchCamps();
        } catch {
            toast.error("Failed to update camp status.");
        }
    };

    const handleAttendance = async (campId: string, regId: string, status: CampRegistration["status"]) => {
        try {
            await axios.patch(
                `${BASE_URL}/hospital/camps/${campId}/registrations/${regId}`,
                { status, unitsCollected: status === "donated" ? 1 : 0 },
                { withCredentials: true }
            );
            toast.success("Attendance updated.");
            setManageCamp(null);
            void fetchCamps();
        } catch {
            toast.error("Failed to update attendance.");
        }
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Camp Management"
                description="Create, publish, and track blood donation camps and donor attendance."
                actions={
                    <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
                        <Plus className="h-4 w-4" /> Create Blood Camp
                    </Button>
                }
            />

            {loading ? (
                <LoadingSkeleton rows={3} />
            ) : camps.length === 0 ? (
                <EmptyState
                    icon={Tent}
                    title="No Blood Camps Organized"
                    description="Create a blood camp to mobilize community donors and track attendance."
                />
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {camps.map((camp) => {
                        const donatedCount = camp.registrations.filter((r) => r.status === "donated").length;
                        return (
                            <Card key={camp._id} className="flex flex-col justify-between">
                                <CardContent className="p-5 space-y-3 flex-1">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="text-sm font-bold">{camp.title}</h3>
                                        <StatusBadge status={camp.status} />
                                    </div>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" /> {camp.location}, {camp.city}
                                    </p>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" /> {new Date(camp.startDate).toLocaleDateString()} – {new Date(camp.endDate).toLocaleDateString()}
                                    </p>
                                    <div className="flex items-center justify-between text-xs pt-2 border-t">
                                        <span className="flex items-center gap-1">
                                            <Users className="h-3.5 w-3.5 text-primary" /> {camp.registrations.length} / {camp.targetDonors} registered
                                        </span>
                                        <span className="text-emerald-600 font-semibold">{donatedCount} donated</span>
                                    </div>
                                </CardContent>
                                <div className="px-5 pb-4 flex gap-2">
                                    <Button size="sm" variant="outline" className="flex-1 text-xs h-8" onClick={() => setManageCamp(camp)}>
                                        Registrations ({camp.registrations.length})
                                    </Button>
                                    {camp.status === "published" && (
                                        <Button size="sm" variant="outline" className="text-xs h-8" onClick={() => void handleCampStatus(camp._id, "completed")}>
                                            Complete
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Create Blood Camp</DialogTitle>
                        <DialogDescription className="text-xs">Schedule a community blood donation camp.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Camp Title</Label>
                            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Venue / Address</Label>
                                <Input value={location} onChange={(e) => setLocation(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label>City</Label>
                                <Input value={city} onChange={(e) => setCity(e.target.value)} required />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Start Date</Label>
                                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label>End Date</Label>
                                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Target Donors</Label>
                            <Input type="number" min={1} value={targetDonors} onChange={(e) => setTargetDonors(e.target.value)} required />
                        </div>
                        <div className="space-y-1">
                            <Label>Description</Label>
                            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish Camp"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={!!manageCamp} onOpenChange={() => setManageCamp(null)}>
                <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-base">{manageCamp?.title} — Registrations</DialogTitle>
                        <DialogDescription className="text-xs">Track donor attendance and completed donations.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2 text-xs">
                        {(!manageCamp?.registrations || manageCamp.registrations.length === 0) ? (
                            <p className="text-muted-foreground">No donor registrations yet.</p>
                        ) : (
                            manageCamp.registrations.map((reg) => (
                                <div key={reg._id} className="flex items-center justify-between rounded-lg border p-3 gap-2">
                                    <div>
                                        <p className="font-bold">{reg.donorId?.userId?.fullName || "Donor"}</p>
                                        <p className="text-muted-foreground">{reg.donorId?.userId?.bloodGroup || "N/A"}</p>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <StatusBadge status={reg.status} />
                                        <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => void handleAttendance(manageCamp._id, reg._id, "attended")}>
                                            Attended
                                        </Button>
                                        <Button size="sm" className="h-7 text-[11px]" onClick={() => void handleAttendance(manageCamp._id, reg._id, "donated")}>
                                            Donated
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
