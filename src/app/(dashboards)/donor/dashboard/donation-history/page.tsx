"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Award, CalendarCheck, Droplet, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BASE_URL } from "@/lib/api";

interface CompletedDonation {
    _id: string;
    appointmentDate: string;
    remarks?: string;
    hospitalId?: {
        hospitalName?: string;
        city?: string;
    };
}

export default function DonorDonationHistoryPage() {
    const [completed, setCompleted] = useState<CompletedDonation[]>([]);
    const [donationCount, setDonationCount] = useState<number>(0);
    const [lastDonationDate, setLastDonationDate] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchHistory = useCallback(async () => {
        try {
            const [meRes, appRes] = await Promise.allSettled([
                axios.get(`${BASE_URL}/auth/me`, { withCredentials: true }),
                axios.get(`${BASE_URL}/donor/appointments`, {
                    params: { status: "completed" },
                    withCredentials: true,
                }),
            ]);

            if (meRes.status === "fulfilled" && meRes.value.data?.donor) {
                setDonationCount(meRes.value.data.donor.donationCount ?? 0);
                setLastDonationDate(meRes.value.data.donor.lastDonationDate ?? null);
            }
            if (appRes.status === "fulfilled" && Array.isArray(appRes.value.data?.data)) {
                setCompleted(appRes.value.data.data);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchHistory();
        });
        return () => {
            active = false;
        };
    }, [fetchHistory]);

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" /> Donation History
                </h1>
                <p className="text-xs text-muted-foreground">
                    Verified record of your completed, screened, and approved blood donations.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <Card>
                    <CardContent className="p-5 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-muted-foreground">Total Completed Donations</p>
                            <p className="text-3xl font-black text-primary mt-1">{donationCount}</p>
                        </div>
                        <Droplet className="h-8 w-8 text-primary fill-primary/20" />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-muted-foreground">Last Donation Date</p>
                            <p className="text-lg font-bold mt-1">
                                {lastDonationDate ? new Date(lastDonationDate).toLocaleDateString() : "No donations yet"}
                            </p>
                        </div>
                        <CalendarCheck className="h-8 w-8 text-emerald-600" />
                    </CardContent>
                </Card>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
            ) : completed.length === 0 ? (
                <Card className="p-10 text-center border-dashed">
                    <p className="text-sm font-semibold">No Completed Donations Recorded</p>
                    <p className="text-xs text-muted-foreground mt-1">
                        Once a hospital confirms your medical screening and completes your donation, it appears here.
                    </p>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {completed.map((item) => (
                        <Card key={item._id}>
                            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                <CardTitle className="text-sm font-bold">
                                    {item.hospitalId?.hospitalName || "Partner Hospital"}
                                </CardTitle>
                                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30" variant="outline">
                                    Completed
                                </Badge>
                            </CardHeader>
                            <CardContent className="text-xs text-muted-foreground space-y-1">
                                <p>Date: {new Date(item.appointmentDate).toLocaleDateString()}</p>
                                {item.hospitalId?.city && <p>City: {item.hospitalId.city}</p>}
                                {item.remarks && <p className="pt-1 border-t">{item.remarks}</p>}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
