"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Building2, HeartHandshake, RefreshCw } from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BASE_URL } from "@/lib/api";
import { HospitalRequestsTab } from "./_components/HospitalRequestsTab";
import { DonationRequestsTab } from "./_components/DonationRequestsTab";
import { BloodTransferRequest, DonationCampaign } from "./_components/types";

export default function HospitalBloodRequestsPage() {
    const [activeTab, setActiveTab] = useState<"hospital" | "donation">("hospital");
    const [currentHospitalId, setCurrentHospitalId] = useState<string>("");
    const [transferRequests, setTransferRequests] = useState<BloodTransferRequest[]>([]);
    const [campaigns, setCampaigns] = useState<DonationCampaign[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAll = useCallback(async () => {
        try {
            const [meRes, trRes, campRes] = await Promise.allSettled([
                axios.get(`${BASE_URL}/hospital/settings/me`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/transfer-requests`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/donation-campaigns`),
            ]);

            if (meRes.status === "fulfilled" && meRes.value.data?.data?.hospital?._id) {
                setCurrentHospitalId(meRes.value.data.data.hospital._id);
            }

            if (trRes.status === "fulfilled" && Array.isArray(trRes.value.data?.data)) {
                setTransferRequests(trRes.value.data.data);
            } else {
                setTransferRequests([]);
            }

            if (campRes.status === "fulfilled" && Array.isArray(campRes.value.data?.data)) {
                setCampaigns(campRes.value.data.data);
            } else {
                setCampaigns([]);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchAll();
        });
        return () => {
            active = false;
        };
    }, [fetchAll]);

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                <section className="border-b bg-gradient-to-b from-primary/10 via-background to-background py-10">
                    <div className="container mx-auto px-4 max-w-6xl text-center space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/20">
                            <HeartHandshake className="h-4 w-4" /> Hospital Coordination Hub
                        </span>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                            Blood Requests & Donor Drives
                        </h1>
                        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
                            Manage hospital-to-hospital blood transfers separately from public donor recruitment requests.
                        </p>
                    </div>
                </section>

                <section className="py-8 bg-muted/10">
                    <div className="container mx-auto px-4 max-w-6xl space-y-6">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b pb-4">
                            <Tabs
                                value={activeTab}
                                onValueChange={(v) => setActiveTab(v as "hospital" | "donation")}
                                className="w-full sm:w-auto"
                            >
                                <TabsList className="grid grid-cols-2 w-full sm:w-auto h-11 p-1 bg-muted">
                                    <TabsTrigger value="hospital" className="text-xs font-bold flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5 text-primary" />
                                        Hospital Requests ({transferRequests.length})
                                    </TabsTrigger>
                                    <TabsTrigger value="donation" className="text-xs font-bold flex items-center gap-1.5">
                                        <HeartHandshake className="h-3.5 w-3.5 text-red-500" />
                                        Donation Requests ({campaigns.length})
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setLoading(true);
                                    void fetchAll();
                                }}
                                disabled={loading}
                                className="text-xs gap-1.5"
                            >
                                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
                            </Button>
                        </div>

                        {activeTab === "hospital" ? (
                            <HospitalRequestsTab
                                requests={transferRequests}
                                loading={loading}
                                currentHospitalId={currentHospitalId}
                                onRefresh={() => void fetchAll()}
                            />
                        ) : (
                            <DonationRequestsTab
                                campaigns={campaigns}
                                loading={loading}
                                onRefresh={() => void fetchAll()}
                            />
                        )}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
