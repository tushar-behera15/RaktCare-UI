"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { CalendarClock, CalendarPlus, Loader2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BASE_URL } from "@/lib/api";

interface DonorAppointment {
    _id: string;
    appointmentDate: string;
    status: "pending" | "approved" | "rejected" | "completed" | "cancelled";
    screeningPassed?: boolean;
    testedSafe?: boolean;
    remarks?: string;
    hospitalId?: {
        hospitalName?: string;
        address?: string;
        city?: string;
        emergencyContact?: string;
    };
}

export default function DonorAppointmentsPage() {
    const [appointments, setAppointments] = useState<DonorAppointment[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAppointments = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/donor/appointments`, {
                withCredentials: true,
            });
            setAppointments(Array.isArray(res.data?.data) ? res.data.data : []);
        } catch {
            setAppointments([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchAppointments();
        });
        return () => {
            active = false;
        };
    }, [fetchAppointments]);

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                        <CalendarClock className="h-5 w-5 text-primary" /> My Donation Appointments
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Track scheduled appointments, medical screening verification, and status updates.
                    </p>
                </div>
                <Link href="/donate-blood">
                    <Button size="sm" className="gap-1.5">
                        <CalendarPlus className="h-4 w-4" /> Book New Appointment
                    </Button>
                </Link>
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
            ) : appointments.length === 0 ? (
                <Card className="p-10 text-center border-dashed">
                    <p className="text-sm font-semibold">No Appointments Found</p>
                    <p className="text-xs text-muted-foreground mt-1">
                        Schedule a blood donation appointment from the Donate Blood page.
                    </p>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {appointments.map((app) => (
                        <Card key={app._id}>
                            <CardHeader className="pb-2">
                                <div className="flex items-start justify-between gap-2">
                                    <CardTitle className="text-sm font-bold">
                                        {app.hospitalId?.hospitalName || "Partner Hospital"}
                                    </CardTitle>
                                    <Badge variant="outline" className="capitalize text-[10px]">
                                        {app.status}
                                    </Badge>
                                </div>
                                <CardDescription className="text-xs">
                                    {new Date(app.appointmentDate).toLocaleString()}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs">
                                {app.hospitalId?.address && (
                                    <p className="text-muted-foreground">
                                        {app.hospitalId.address}
                                        {app.hospitalId.city ? `, ${app.hospitalId.city}` : ""}
                                    </p>
                                )}
                                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                                    Screening: {app.screeningPassed ? "Cleared" : "Required on Arrival"}
                                </div>
                                {app.remarks && (
                                    <p className="text-[11px] text-muted-foreground border-t pt-2">{app.remarks}</p>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
