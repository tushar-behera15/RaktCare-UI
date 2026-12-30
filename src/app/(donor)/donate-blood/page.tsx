"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { Building2, Droplet, LayoutDashboard } from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { BASE_URL } from "@/lib/api";
import { EligibilityCard } from "./_components/EligibilityCard";
import { BookAppointmentCard } from "./_components/BookAppointmentCard";
import { UrgentRequestsFeed } from "./_components/UrgentRequestsFeed";
import { MyAppointmentsCard } from "./_components/MyAppointmentsCard";
import { InvitationsCard } from "./_components/InvitationsCard";
import { DonationCampaignsFeed } from "./_components/DonationCampaignsFeed";
import {
    ActiveBloodRequest,
    DonorAppointmentItem,
    DonorInvitationItem,
    DonorMeUser,
    DonorProfileData,
    HospitalOption,
    OpenDonationCampaign,
} from "./_components/types";

function DonateBloodContent() {
    const searchParams = useSearchParams();
    const initialHospitalId = searchParams.get("hospitalId") || "";

    const [user, setUser] = useState<DonorMeUser | null>(null);
    const [donor, setDonor] = useState<DonorProfileData | null>(null);
    const [hospitals, setHospitals] = useState<HospitalOption[]>([]);
    const [requests, setRequests] = useState<ActiveBloodRequest[]>([]);
    const [campaigns, setCampaigns] = useState<OpenDonationCampaign[]>([]);
    const [invitations, setInvitations] = useState<DonorInvitationItem[]>([]);
    const [appointments, setAppointments] = useState<DonorAppointmentItem[]>([]);
    const [selectedHospitalId, setSelectedHospitalId] = useState(initialHospitalId);
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(async () => {
        try {
            const [meRes, hospRes, reqRes, campRes] = await Promise.allSettled([
                axios.get(`${BASE_URL}/auth/me`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital`),
                axios.get(`${BASE_URL}/blood-request`, { params: { status: "pending" } }),
                axios.get(`${BASE_URL}/hospital/donation-campaigns`, { params: { status: "open" } }),
            ]);

            if (meRes.status === "fulfilled" && meRes.value.data?.user) {
                const meUser = meRes.value.data.user as DonorMeUser;
                setUser(meUser);
                setDonor(meRes.value.data.donor ?? null);

                if (meUser.role === "donor") {
                    const [appRes, invRes] = await Promise.allSettled([
                        axios.get(`${BASE_URL}/donor/appointments`, { withCredentials: true }),
                        axios.get(`${BASE_URL}/donor/invitations`, { withCredentials: true }),
                    ]);
                    setAppointments(
                        appRes.status === "fulfilled" && Array.isArray(appRes.value.data?.data)
                            ? appRes.value.data.data
                            : []
                    );
                    setInvitations(
                        invRes.status === "fulfilled" && Array.isArray(invRes.value.data?.data)
                            ? invRes.value.data.data
                            : []
                    );
                }
            } else {
                setUser(null);
                setDonor(null);
                setAppointments([]);
                setInvitations([]);
            }

            if (hospRes.status === "fulfilled" && Array.isArray(hospRes.value.data?.data)) {
                setHospitals(hospRes.value.data.data);
            }
            if (reqRes.status === "fulfilled" && Array.isArray(reqRes.value.data?.data)) {
                setRequests(reqRes.value.data.data);
            }
            if (campRes.status === "fulfilled" && Array.isArray(campRes.value.data?.data)) {
                setCampaigns(campRes.value.data.data);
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
                    <div className="container mx-auto px-4 max-w-6xl space-y-3 text-center">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/20">
                            <Droplet className="h-4 w-4 fill-primary" /> Donor Portal
                        </span>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                            Donate Blood & Save a Life
                        </h1>
                        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
                            Explore hospital donation opportunities, respond to invitations, and book your appointment.
                        </p>
                        <div className="flex flex-wrap justify-center gap-2 pt-1">
                            <Link href="/donation-center">
                                <Button variant="outline" size="sm" className="text-xs gap-1.5">
                                    <Building2 className="h-3.5 w-3.5" /> Browse Donation Centres
                                </Button>
                            </Link>
                            {user?.role === "donor" && (
                                <Link href="/donor/dashboard/appointments">
                                    <Button variant="outline" size="sm" className="text-xs gap-1.5">
                                        <LayoutDashboard className="h-3.5 w-3.5" /> Track in Dashboard
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </div>
                </section>

                <section className="py-8 bg-muted/10">
                    <div className="container mx-auto px-4 max-w-6xl space-y-6">
                        <EligibilityCard user={user} donor={donor} loading={loading} />

                        {user?.role === "donor" && (
                            <InvitationsCard
                                invitations={invitations}
                                onResponded={() => void loadData()}
                            />
                        )}

                        <DonationCampaignsFeed
                            campaigns={campaigns}
                            isDonorAuthenticated={user?.role === "donor"}
                            onRegistered={() => void loadData()}
                        />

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
