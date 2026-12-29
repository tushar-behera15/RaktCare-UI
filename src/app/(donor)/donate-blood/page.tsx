"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { Droplet } from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { BASE_URL } from "@/lib/api";
import { EligibilityCard } from "./_components/EligibilityCard";
import { BookAppointmentCard } from "./_components/BookAppointmentCard";
import { UrgentRequestsFeed } from "./_components/UrgentRequestsFeed";
import { MyAppointmentsCard } from "./_components/MyAppointmentsCard";
import {
    ActiveBloodRequest,
    DonorAppointmentItem,
    DonorMeUser,
    DonorProfileData,
    HospitalOption,
} from "./_components/types";

function DonateBloodContent() {
    const searchParams = useSearchParams();
    const initialHospitalId = searchParams.get("hospitalId") || "";

    const [user, setUser] = useState<DonorMeUser | null>(null);
    const [donor, setDonor] = useState<DonorProfileData | null>(null);
    const [hospitals, setHospitals] = useState<HospitalOption[]>([]);
    const [requests, setRequests] = useState<ActiveBloodRequest[]>([]);
    const [appointments, setAppointments] = useState<DonorAppointmentItem[]>([]);
    const [selectedHospitalId, setSelectedHospitalId] = useState(initialHospitalId);
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(async () => {
        try {
            const [meRes, hospRes, reqRes] = await Promise.allSettled([
                axios.get(`${BASE_URL}/auth/me`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital`),
                axios.get(`${BASE_URL}/blood-request`, { params: { status: "pending" } }),
            ]);

            if (meRes.status === "fulfilled" && meRes.value.data?.user) {
                const meUser = meRes.value.data.user as DonorMeUser;
                setUser(meUser);
                setDonor(meRes.value.data.donor ?? null);

                if (meUser.role === "donor") {
                    try {
                        const appRes = await axios.get(`${BASE_URL}/donor/appointments`, {
                            withCredentials: true,
                        });
                        if (Array.isArray(appRes.data?.data)) {
                            setAppointments(appRes.data.data);
                        }
                    } catch {
                        setAppointments([]);
                    }
                }
            } else {
                setUser(null);
                setDonor(null);
                setAppointments([]);
            }

            if (hospRes.status === "fulfilled" && Array.isArray(hospRes.value.data?.data)) {
                setHospitals(hospRes.value.data.data);
            }
            if (reqRes.status === "fulfilled" && Array.isArray(reqRes.value.data?.data)) {
                setRequests(reqRes.value.data.data);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) {
                void loadData();
            }
        });
        return () => {
            active = false;
        };
    }, [loadData]);

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                <section className="border-b bg-gradient-to-b from-primary/10 via-background to-background py-10">
                    <div className="container mx-auto px-4 max-w-6xl space-y-2 text-center">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/20">
                            <Droplet className="h-4 w-4 fill-primary" /> Donor Portal
                        </span>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                            Donate Blood & Save a Life
                        </h1>
                        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
                            Check your eligibility, respond to urgent hospital requests, and book a blood donation appointment.
                        </p>
                    </div>
                </section>

                <section className="py-8 bg-muted/10">
                    <div className="container mx-auto px-4 max-w-6xl space-y-6">
                        <EligibilityCard user={user} donor={donor} loading={loading} />

                        <div className="grid gap-6 lg:grid-cols-2">
                            <BookAppointmentCard
                                hospitals={hospitals}
                                selectedHospitalId={selectedHospitalId}
                                onSelectHospitalId={setSelectedHospitalId}
                                isDonorAuthenticated={user?.role === "donor"}
                                onBooked={() => void loadData()}
                            />

                            <UrgentRequestsFeed
                                requests={requests}
                                donorBloodGroup={user?.bloodGroup}
                                onSelectHospital={setSelectedHospitalId}
                            />
                        </div>

                        {user?.role === "donor" && (
                            <MyAppointmentsCard appointments={appointments} />
                        )}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default function DonateBloodPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm">Loading...</div>}>
            <DonateBloodContent />
        </Suspense>
    );
}
