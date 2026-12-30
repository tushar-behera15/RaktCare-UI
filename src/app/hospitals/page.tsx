"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AlertCircle } from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { BASE_URL } from "@/lib/api";
import { HospitalsHero } from "./_components/HospitalsHero";
import { HospitalsGrid } from "./_components/HospitalsGrid";
import { HospitalDetailsModal } from "./_components/HospitalDetailsModal";
import { RegisteredHospital } from "./_components/types";

export default function HospitalsPage() {
    const [hospitals, setHospitals] = useState<RegisteredHospital[]>([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [locationQuery, setLocationQuery] = useState("");
    const [verifiedOnly, setVerifiedOnly] = useState(false);
    const [selectedHospital, setSelectedHospital] = useState<RegisteredHospital | null>(null);

    const fetchHospitals = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital`, { withCredentials: true });
            setApiError(null);
            if (res.data?.success && Array.isArray(res.data.data)) {
                setHospitals(res.data.data);
            } else {
                setHospitals([]);
            }
        } catch (err) {
            console.warn("Could not fetch hospitals:", err);
            setHospitals([]);
            setApiError("Unable to load registered hospitals from server.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) {
                void fetchHospitals();
            }
        });
        return () => {
            active = false;
        };
    }, [fetchHospitals]);

    const filteredHospitals = useMemo(() => {
        const search = searchQuery.trim().toLowerCase();
        const loc = locationQuery.trim().toLowerCase();

        return hospitals.filter((hosp) => {
            if (verifiedOnly && !hosp.isVerified) return false;

            const matchesLocation =
                !loc ||
                hosp.city?.toLowerCase().includes(loc) ||
                hosp.state?.toLowerCase().includes(loc) ||
                hosp.pincode?.toLowerCase().includes(loc);

            const matchesSearch =
                !search ||
                hosp.hospitalName?.toLowerCase().includes(search) ||
                hosp.address?.toLowerCase().includes(search) ||
                hosp.registrationNumber?.toLowerCase().includes(search);

            return matchesLocation && matchesSearch;
        });
    }, [hospitals, searchQuery, locationQuery, verifiedOnly]);

    const stats = useMemo(() => {
        const verifiedCount = hospitals.filter((h) => h.isVerified).length;
        const citiesCount = new Set(hospitals.map((h) => h.city?.trim().toLowerCase()).filter(Boolean)).size;
        return {
            totalHospitals: hospitals.length,
            verifiedCount,
            citiesCount,
        };
    }, [hospitals]);

    const handleRefresh = () => {
        setLoading(true);
        void fetchHospitals();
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
                <HospitalsHero
                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}
                    locationQuery={locationQuery}
                    onLocationQueryChange={setLocationQuery}
                    verifiedOnly={verifiedOnly}
                    onToggleVerifiedOnly={() => setVerifiedOnly((prev) => !prev)}
                    totalHospitals={stats.totalHospitals}
                    verifiedCount={stats.verifiedCount}
                    citiesCount={stats.citiesCount}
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

                        <HospitalsGrid
                            loading={loading}
                            hospitals={filteredHospitals}
                            onSelectHospital={setSelectedHospital}
                            onResetFilters={handleResetFilters}
                        />
                    </div>
                </section>
            </main>

            <HospitalDetailsModal hospital={selectedHospital} onClose={() => setSelectedHospital(null)} />

            <Footer />
        </div>
    );
}
