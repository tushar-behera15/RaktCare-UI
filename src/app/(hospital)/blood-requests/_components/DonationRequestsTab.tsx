"use client";

import { useState } from "react";
import axios from "axios";
import { Calendar, Loader2, MapPin, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BASE_URL } from "@/lib/api";
import { BLOOD_GROUPS, DonationCampaign } from "./types";

interface DonationRequestsTabProps {
    campaigns: DonationCampaign[];
    loading: boolean;
    onRefresh: () => void;
}

export function DonationRequestsTab({ campaigns, loading, onRefresh }: DonationRequestsTabProps) {
    const [createOpen, setCreateOpen] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState<DonationCampaign | null>(null);

    const [title, setTitle] = useState("");
    const [bloodGroup, setBloodGroup] = useState("ALL");
    const [targetDonors, setTargetDonors] = useState("10");
    const [urgency, setUrgency] = useState("medium");
    const [location, setLocation] = useState("");
    const [scheduleDate, setScheduleDate] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const res = await axios.post(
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
            toast.success(res.data?.message || "Donation request published!");
            setCreateOpen(false);
            setTitle("");
            setLocation("");
            setDescription("");
            onRefresh();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to create donation request.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold">Donor Recruitment Requests</h2>
                    <p className="text-xs text-muted-foreground">
                        Publish donation drives and track donor registrations separately from hospital blood transfers.
                    </p>
                </div>
                <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5 shrink-0">
                    <Plus className="h-4 w-4" /> Create Donation Request
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
            ) : campaigns.length === 0 ? (
                <Card className="p-10 text-center border-dashed">
                    <p className="text-sm font-semibold">No Donation Requests Published</p>
                    <p className="text-xs text-muted-foreground mt-1">
                        Publish a donor recruitment request to invite eligible donors.
                    </p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {campaigns.map((camp) => (
                        <Card key={camp._id} className="flex flex-col justify-between">
                            <CardContent className="p-5 space-y-4 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-600 font-black text-sm border border-red-500/20 shrink-0">
                                            {camp.bloodGroup}
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold line-clamp-1">{camp.title}</h3>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                <MapPin className="h-3 w-3 shrink-0" />
                                                <span className="line-clamp-1">{camp.location}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="uppercase text-[10px]">
                                        {camp.urgency}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs bg-muted/40 p-3 rounded-lg border">
                                    <div>
                                        <p className="text-[10px] text-muted-foreground">Target Donors</p>
                                        <p className="font-bold">{camp.targetDonors}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-muted-foreground">Registered</p>
                                        <p className="font-bold text-primary flex items-center gap-1">
                                            <Users className="h-3.5 w-3.5" /> {camp.registeredDonors?.length ?? 0}
                                        </p>
                                    </div>
                                </div>

                                <p className="text-[11px] text-muted-foreground flex items-center gap-1 pt-2 border-t">
                                    <Calendar className="h-3 w-3" /> Schedule: {new Date(camp.scheduleDate).toLocaleString()}
                                </p>
                            </CardContent>

                            <div className="px-5 pb-5 pt-0">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="w-full text-xs h-9"
                                    onClick={() => setSelectedCampaign(camp)}
                                >
                                    View Details
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Create Donation Campaign Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Create Donation Request</DialogTitle>
                        <DialogDescription className="text-xs">
                            Recruit voluntary donors for your hospital blood bank.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreate} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Campaign Title</Label>
                            <Input
                                placeholder="e.g., Weekend O- Donor Drive"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                                <Label>Blood Group</Label>
                                <select
                                    value={bloodGroup}
                                    onChange={(e) => setBloodGroup(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-xs"
                                >
                                    <option value="ALL">ALL</option>
                                    {BLOOD_GROUPS.map((bg) => (
                                        <option key={bg} value={bg}>{bg}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Donors Needed</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={targetDonors}
                                    onChange={(e) => setTargetDonors(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Urgency</Label>
                                <select
                                    value={urgency}
                                    onChange={(e) => setUrgency(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-xs"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label>Donation Location</Label>
                            <Input
                                placeholder="Hospital blood bank wing & city"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <Label>Schedule Date & Time</Label>
                            <Input
                                type="datetime-local"
                                value={scheduleDate}
                                onChange={(e) => setScheduleDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <Label>Description</Label>
                            <Textarea
                                placeholder="Details for donors..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        <DialogFooter>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish Donation Request"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Campaign Details Dialog */}
            <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base">{selectedCampaign?.title}</DialogTitle>
                        <DialogDescription className="text-xs">
                            {selectedCampaign?.hospitalId?.hospitalName || "Partner Hospital"}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedCampaign && (
                        <div className="space-y-2.5 text-xs">
                            <p><strong>Blood Group:</strong> {selectedCampaign.bloodGroup}</p>
                            <p><strong>Registered Donors:</strong> {selectedCampaign.registeredDonors?.length ?? 0} / {selectedCampaign.targetDonors}</p>
                            <p><strong>Location:</strong> {selectedCampaign.location}</p>
                            <p><strong>Schedule:</strong> {new Date(selectedCampaign.scheduleDate).toLocaleString()}</p>
                            {selectedCampaign.description && (
                                <p className="text-muted-foreground pt-2 border-t">{selectedCampaign.description}</p>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
