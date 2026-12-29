"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AlertCircle } from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { BASE_URL } from "@/lib/api";
import { DonationCenterHero } from "./_components/DonationCenterHero";
import { DonationCenterGrid } from "./_components/DonationCenterGrid";
import { DonationCenterModal } from "./_components/DonationCenterModal";
import { DonationCentre } from "./_components/types";

export default function DonationCenterPage() {
    const [centres, setCentres] = useState<DonationCentre[]>([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [locationQuery, setLocationQuery] = useState("");
    const [verifiedOnly, setVerifiedOnly] = useState(false);
    const [selectedCentre, setSelectedCentre] = useState<DonationCentre | null>(null);

    const fetchCentres = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital`);
            setApiError(null);
            if (res.data?.success && Array.isArray(res.data.data)) {
                setCentres(res.data.data);
            } else {
                setCentres([]);
            }
        } catch {
            setCentres([]);
            setApiError("Unable to load donation centres from server.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) {
                void fetchCentres();
            }
        });
        return () => {
            active = false;
        };
    }, [fetchCentres]);

    const filteredCentres = useMemo(() => {
        const search = searchQuery.trim().toLowerCase();
        const loc = locationQuery.trim().toLowerCase();

        return centres.filter((c) => {
            if (verifiedOnly && !c.isVerified) return false;

            const matchesLocation =
                !loc ||
                c.city?.toLowerCase().includes(loc) ||
                c.state?.toLowerCase().includes(loc) ||
                c.pincode?.toLowerCase().includes(loc);

            const matchesSearch =
                !search ||
                c.hospitalName?.toLowerCase().includes(search) ||
                c.address?.toLowerCase().includes(search);

            return matchesLocation && matchesSearch;
        });
    }, [centres, searchQuery, locationQuery, verifiedOnly]);

    const verifiedCount = useMemo(
        () => centres.filter((c) => c.isVerified).length,
        [centres]
    );

    const handleRefresh = () => {
        setLoading(true);
        void fetchCentres();
    };

    const handleResetFilters = () => {
        setSearchQuery("");
        setLocationQuery("");
        setVerifiedOnly(false);
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                <DonationCenterHero
                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}
                    locationQuery={locationQuery}
                    onLocationQueryChange={setLocationQuery}
                    verifiedOnly={verifiedOnly}
                    onToggleVerifiedOnly={() => setVerifiedOnly((prev) => !prev)}
                    totalCentres={centres.length}
                    verifiedCount={verifiedCount}
                    loading={loading}
                    onRefresh={handleRefresh}
                />

                <section className="py-8 bg-muted/10">
                    <div className="container mx-auto px-4 max-w-6xl space-y-6">
                        {apiError && (
                            <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-3 text-xs">
                                <AlertCircle className="h-5 w-5 shrink-0" />
                                <div>
                                    <p className="font-bold">Server Connection Warning</p>
                                    <p>{apiError}</p>
                                </div>
                            </div>
                        )}

                        <DonationCenterGrid
                            loading={loading}
                            centres={filteredCentres}
                            onSelectCentre={setSelectedCentre}
                            onResetFilters={handleResetFilters}
                        />
                    </div>
                </section>
            </main>

            <DonationCenterModal centre={selectedCentre} onClose={() => setSelectedCentre(null)} />

            <Footer />
        </div>
    );
}
