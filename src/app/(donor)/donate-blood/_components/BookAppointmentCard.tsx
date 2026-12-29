"use client";

import { useState } from "react";
import axios from "axios";
import { CalendarPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BASE_URL } from "@/lib/api";
import { HospitalOption } from "./types";

interface BookAppointmentCardProps {
    hospitals: HospitalOption[];
    selectedHospitalId: string;
    onSelectHospitalId: (id: string) => void;
    isDonorAuthenticated: boolean;
    onBooked: () => void;
}

export function BookAppointmentCard({
    hospitals,
    selectedHospitalId,
    onSelectHospitalId,
    isDonorAuthenticated,
    onBooked,
}: BookAppointmentCardProps) {
    const [appointmentDate, setAppointmentDate] = useState("");
    const [remarks, setRemarks] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [minDateTime] = useState(() =>
        new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isDonorAuthenticated) {
            toast.error("Please log in as a donor to book an appointment.");
            return;
        }
        if (!selectedHospitalId) {
            toast.error("Please select a hospital.");
            return;
        }
        if (!appointmentDate) {
            toast.error("Please select an appointment date and time.");
            return;
        }

        try {
            setSubmitting(true);
            const res = await axios.post(
                `${BASE_URL}/donor/appointment/create`,
                {
                    hospitalId: selectedHospitalId,
                    appointmentDate: new Date(appointmentDate).toISOString(),
                    remarks: remarks.trim() || undefined,
                },
                { withCredentials: true }
            );

            toast.success(res.data?.message || "Appointment booked successfully!");
            setAppointmentDate("");
            setRemarks("");
            onBooked();
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(message || "Failed to book appointment.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                    <CalendarPlus className="h-4 w-4 text-primary" /> Schedule Blood Donation
                </CardTitle>
                <CardDescription className="text-xs">
                    Book an appointment at any verified partner hospital blood bank.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="hospitalId" className="text-xs font-semibold">
                            Select Donation Centre / Hospital
                        </Label>
                        <select
                            id="hospitalId"
                            value={selectedHospitalId}
                            onChange={(e) => onSelectHospitalId(e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            required
                        >
                            <option value="">-- Choose a Hospital --</option>
                            {hospitals.map((hosp) => (
                                <option key={hosp._id} value={hosp._id}>
                                    {hosp.hospitalName} ({hosp.city}, {hosp.state})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="appointmentDate" className="text-xs font-semibold">
                            Preferred Date & Time
                        </Label>
                        <Input
                            id="appointmentDate"
                            type="datetime-local"
                            min={minDateTime}
                            value={appointmentDate}
                            onChange={(e) => setAppointmentDate(e.target.value)}
                            className="h-10 text-xs"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="remarks" className="text-xs font-semibold">
                            Remarks (Optional)
                        </Label>
                        <Textarea
                            id="remarks"
                            placeholder="Any notes for the hospital staff..."
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            className="text-xs min-h-20"
                        />
                    </div>

                    <Button type="submit" className="w-full font-bold text-xs h-10" disabled={submitting || !isDonorAuthenticated}>
                        {submitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Booking Appointment...
                            </>
                        ) : (
                            "Confirm Donation Appointment"
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
