"use client";

import { CalendarClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DonorAppointmentItem } from "./types";

interface MyAppointmentsCardProps {
    appointments: DonorAppointmentItem[];
}

export function MyAppointmentsCard({ appointments }: MyAppointmentsCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-blue-600" /> My Scheduled Appointments
                </CardTitle>
                <CardDescription className="text-xs">
                    Track your upcoming and past donation appointments.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {appointments.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                        You have not booked any donation appointments yet.
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {appointments.map((app) => (
                            <div key={app._id} className="rounded-xl border p-3.5 space-y-2 bg-muted/20">
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-bold line-clamp-1">
                                        {app.hospitalId?.hospitalName || app.hospitalId?.name || "Partner Hospital"}
                                    </p>
                                    <Badge variant="outline" className="capitalize text-[10px] shrink-0">
                                        {app.status}
                                    </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    {new Date(app.appointmentDate).toLocaleString()}
                                </p>
                                {app.remarks && (
                                    <p className="text-[11px] text-muted-foreground line-clamp-2 border-t pt-1.5">
                                        {app.remarks}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
