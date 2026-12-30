"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Award, CheckCircle2, Droplet, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { BloodGroupBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState, LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";

interface DonationRecordApp {
    _id: string;
    appointmentDate: string;
    status: string;
    screeningPassed?: boolean;
    testedSafe?: boolean;
    approvedForStock?: boolean;
    remarks?: string;
    donorId?: {
        userId?: { fullName?: string; bloodGroup?: string };
    };
}

export default function DonationRecordsPage() {
    const [records, setRecords] = useState<DonationRecordApp[]>([]);
    const [loading, setLoading] = useState(true);
    const [certificateTarget, setCertificateTarget] = useState<DonationRecordApp | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchRecords = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital/appointments/all`, {
                withCredentials: true,
            });
            setRecords(Array.isArray(res.data?.data) ? res.data.data : []);
        } catch {
            setRecords([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchRecords();
        });
        return () => {
            active = false;
        };
    }, [fetchRecords]);

    const handleVerifyAndComplete = async (rec: DonationRecordApp) => {
        try {
            setUpdatingId(rec._id);
            await axios.patch(
                `${BASE_URL}/hospital/appointment/status/${rec._id}`,
                {
                    status: "completed",
                    screeningPassed: true,
                    testedSafe: true,
                    approvedForStock: true,
                    remarks: "Medical screening passed, tested safe, and approved for inventory.",
                },
                { withCredentials: true }
            );
            toast.success("Donation verified, completed, and inventory updated.");
            void fetchRecords();
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to verify donation.");
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Donation Records"
                description="Verify medical screening, safety testing, and stock approval before completing donations."
            />

            {loading ? (
                <LoadingSkeleton rows={4} />
            ) : records.length === 0 ? (
                <EmptyState
                    icon={Droplet}
                    title="No Donation Records"
                    description="Scheduled and completed donor appointments appear here for screening & verification."
                />
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {records.map((rec) => (
                        <Card key={rec._id}>
                            <CardContent className="p-5 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="text-sm font-bold">{rec.donorId?.userId?.fullName || "Donor"}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(rec.appointmentDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {rec.donorId?.userId?.bloodGroup && (
                                            <BloodGroupBadge bloodGroup={rec.donorId.userId.bloodGroup} />
                                        )}
                                        <StatusBadge status={rec.status} />
                                    </div>
                                </div>

                                <div className="space-y-1 text-xs text-muted-foreground bg-muted/30 rounded-lg border p-2.5">
                                    <p className="flex items-center gap-1.5">
                                        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                                        Screening: {rec.screeningPassed ? "Passed" : "Pending"}
                                    </p>
                                    <p className="flex items-center gap-1.5">
                                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                        Safety Test & Stock Release: {rec.testedSafe && rec.approvedForStock ? "Approved" : "Pending"}
                                    </p>
                                </div>

                                {rec.status === "approved" && (
                                    <Button
                                        size="sm"
                                        className="w-full text-xs h-8"
                                        disabled={updatingId === rec._id}
                                        onClick={() => void handleVerifyAndComplete(rec)}
                                    >
                                        Verify Screening & Complete
                                    </Button>
                                )}

                                {rec.status === "completed" && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full text-xs h-8 gap-1.5"
                                        onClick={() => setCertificateTarget(rec)}
                                    >
                                        <Award className="h-3.5 w-3.5 text-primary" /> View Certificate
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <Dialog open={!!certificateTarget} onOpenChange={() => setCertificateTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Award className="h-5 w-5 text-primary" /> Certificate of Blood Donation
                        </DialogTitle>
                        <DialogDescription className="text-xs">Verified RaktCare Donation Record</DialogDescription>
                    </DialogHeader>
                    {certificateTarget && (
                        <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-6 text-center space-y-3">
                            <p className="text-xs uppercase tracking-widest text-primary font-bold">Appreciation Award</p>
                            <h3 className="text-xl font-black">{certificateTarget.donorId?.userId?.fullName || "Valued Donor"}</h3>
                            <p className="text-xs text-muted-foreground">
                                Successfully completed a verified, screened, and safe{" "}
                                <strong>{certificateTarget.donorId?.userId?.bloodGroup || ""}</strong> blood donation on{" "}
                                <strong>{new Date(certificateTarget.appointmentDate).toLocaleDateString()}</strong>.
                            </p>
                            <p className="text-[11px] text-muted-foreground pt-2 border-t">
                                Record ID: {certificateTarget._id}
                            </p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
