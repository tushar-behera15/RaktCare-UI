/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { AlertCircle, Droplet, FileText, Hospital, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { FindBloodHero } from "./_components/FindBloodHero";
import { HospitalStockTab } from "./_components/HospitalStockTab";
import { BloodRequestsTab } from "./_components/BloodRequestsTab";
import { HospitalsDirectoryTab } from "./_components/HospitalsDirectoryTab";
import { FindBloodModals } from "./_components/FindBloodModals";
import {
    BLOOD_GROUP_ORDER,
    BloodRequest,
    BloodStockItem,
    GroupedHospitalStock,
    HospitalData,
} from "./_components/types";

export default function FindBloodPage() {
    const [activeTab, setActiveTab] = useState<"stock" | "requests" | "hospitals">("stock");
    const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
    const [cityQuery, setCityQuery] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState<string>("");

    const [bloodStocks, setBloodStocks] = useState<BloodStockItem[]>([]);
    const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
    const [hospitals, setHospitals] = useState<HospitalData[]>([]);

    const [loading, setLoading] = useState<boolean>(true);
    const [apiError, setApiError] = useState<string | null>(null);

    const [selectedHospitalStock, setSelectedHospitalStock] = useState<GroupedHospitalStock | null>(null);
    const [selectedHospital, setSelectedHospital] = useState<HospitalData | null>(null);
    const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null);

    const fetchBloodStock = useCallback(async (group: string) => {
        try {
            if (group === "ALL") {
                const promises = BLOOD_GROUP_ORDER.map((grp) =>
                    axios
                        .get(`http://localhost:5000/hospital/bloodstock/group/${encodeURIComponent(grp)}`)
                        .then((res) => (res.data.success && Array.isArray(res.data.data) ? res.data.data : []))
                        .catch(() => [])
                );
                const results = await Promise.all(promises);
                setApiError(null);
                setBloodStocks(results.flat());
            } else {
                const res = await axios.get(`http://localhost:5000/hospital/bloodstock/group/${encodeURIComponent(group)}`);
                setApiError(null);
                if (res.data.success && Array.isArray(res.data.data)) {
                    setBloodStocks(res.data.data);
                } else {
                    setBloodStocks([]);
                }
            }
        } catch (err: any) {
            console.warn("Blood stock API info:", err.response?.data?.message || err.message);
            setBloodStocks([]);
            if (err.response?.status !== 404) {
                setApiError("Unable to load blood stock from server.");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchBloodRequests = useCallback(async () => {
        try {
            const params: Record<string, string> = { status: "pending" };
            if (selectedGroup !== "ALL") params.bloodGroup = selectedGroup;

            const res = await axios.get("http://localhost:5000/blood-request", { params });
            if (res.data.success && Array.isArray(res.data.data)) {
                setBloodRequests(res.data.data);
            } else {
                setBloodRequests([]);
            }
        } catch (err) {
            console.warn("Could not fetch blood requests:", err);
            setBloodRequests([]);
        }
    }, [selectedGroup]);

    const fetchHospitals = useCallback(async () => {
        try {
            const res = await axios.get("http://localhost:5000/hospital");
            if (res.data.success && Array.isArray(res.data.data)) {
                setHospitals(res.data.data);
            } else {
                setHospitals([]);
            }
        } catch (err) {
            console.warn("Could not fetch hospitals:", err);
            setHospitals([]);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (!active) return;
            void fetchBloodStock(selectedGroup);
            void fetchBloodRequests();
            void fetchHospitals();
        });
        return () => {
            active = false;
        };
    }, [selectedGroup, fetchBloodStock, fetchBloodRequests, fetchHospitals]);

    const filteredStock = useMemo(() => {
        return bloodStocks.filter((item) => {
            const hosp = typeof item.hospitalId === "object" ? item.hospitalId : null;
            const hospName = hosp?.hospitalName || "";
            const city = hosp?.city || "";
            const state = hosp?.state || "";
            const address = hosp?.address || "";

            const matchesCity =
                !cityQuery ||
                city.toLowerCase().includes(cityQuery.toLowerCase()) ||
                state.toLowerCase().includes(cityQuery.toLowerCase());
            const query = searchQuery.toLowerCase();
            const matchesQuery =
                !searchQuery ||
                hospName.toLowerCase().includes(query) ||
                address.toLowerCase().includes(query) ||
                item.bloodGroup.toLowerCase().includes(query);

            return matchesCity && matchesQuery;
        });
    }, [bloodStocks, cityQuery, searchQuery]);

    const groupedStock = useMemo<GroupedHospitalStock[]>(() => {
        const map = new Map<string, GroupedHospitalStock>();

        for (const item of filteredStock) {
            const hosp = typeof item.hospitalId === "object" ? item.hospitalId : null;
            const hospitalKey = hosp?._id || (typeof item.hospitalId === "string" ? item.hospitalId : item._id);

            const existing = map.get(hospitalKey);
            if (existing) {
                existing.stocks.push(item);
                existing.totalAvailableUnits += item.availableUnits || 0;
                existing.totalManagedUnits += item.totalUnits || 0;
            } else {
                map.set(hospitalKey, {
                    hospitalKey,
                    hospital: hosp,
                    stocks: [item],
                    totalAvailableUnits: item.availableUnits || 0,
                    totalManagedUnits: item.totalUnits || 0,
                });
            }
        }

        return Array.from(map.values()).map((group) => ({
            ...group,
            stocks: [...group.stocks].sort(
                (a, b) =>
                    BLOOD_GROUP_ORDER.indexOf(a.bloodGroup as (typeof BLOOD_GROUP_ORDER)[number]) -
                    BLOOD_GROUP_ORDER.indexOf(b.bloodGroup as (typeof BLOOD_GROUP_ORDER)[number])
            ),
        }));
    }, [filteredStock]);

    const filteredRequests = useMemo(() => {
        return bloodRequests.filter((req) => {
            const hosp = req.hospitalId;
            const hospName = hosp?.hospitalName || hosp?.name || "";
            const city = hosp?.city || "";
            const patient = req.recipientId?.patientName || "";
            const reason = req.reason || "";

            const matchesCity = !cityQuery || city.toLowerCase().includes(cityQuery.toLowerCase());
            const query = searchQuery.toLowerCase();
            const matchesQuery =
                !searchQuery ||
                hospName.toLowerCase().includes(query) ||
                patient.toLowerCase().includes(query) ||
                reason.toLowerCase().includes(query);

            return matchesCity && matchesQuery;
        });
    }, [bloodRequests, cityQuery, searchQuery]);

    const filteredHospitals = useMemo(() => {
        return hospitals.filter((hosp) => {
            const name = hosp.hospitalName || "";
            const city = hosp.city || "";
            const state = hosp.state || "";
            const address = hosp.address || "";

            const matchesCity =
                !cityQuery ||
                city.toLowerCase().includes(cityQuery.toLowerCase()) ||
                state.toLowerCase().includes(cityQuery.toLowerCase());
            const query = searchQuery.toLowerCase();
            const matchesQuery =
                !searchQuery || name.toLowerCase().includes(query) || address.toLowerCase().includes(query);

            return matchesCity && matchesQuery;
        });
    }, [hospitals, cityQuery, searchQuery]);

    const handleShareItem = (title: string, details: string) => {
        const text = `🚨 RAKTCARE BLOOD INFO: ${title}. ${details}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
            toast.success("Information copied to clipboard!");
        }
    };

    const handleSelectGroup = (group: string) => {
        setLoading(true);
        setSelectedGroup(group);
    };

    const handleRefresh = () => {
        setLoading(true);
        void fetchBloodStock(selectedGroup);
        void fetchBloodRequests();
        void fetchHospitals();
    };

    const handleResetFilters = () => {
        setLoading(true);
        setSelectedGroup("ALL");
        setCityQuery("");
        setSearchQuery("");
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                <FindBloodHero
                    cityQuery={cityQuery}
                    onCityQueryChange={setCityQuery}
                    searchQuery={searchQuery}
                    onSearchQueryChange={setSearchQuery}
                    selectedGroup={selectedGroup}
                    onSelectGroup={handleSelectGroup}
                />

                <section className="py-8 bg-muted/10">
                    <div className="container mx-auto px-4 max-w-6xl space-y-6">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b pb-4">
                            <Tabs value={activeTab} onValueChange={(val: any) => setActiveTab(val)} className="w-full sm:w-auto">
                                <TabsList className="grid grid-cols-3 w-full sm:w-auto h-11 p-1 bg-muted">
                                    <TabsTrigger value="stock" className="text-xs font-bold flex items-center gap-1.5">
                                        <Droplet className="h-3.5 w-3.5 text-primary" /> Hospital Stock ({groupedStock.length})
                                    </TabsTrigger>
                                    <TabsTrigger value="requests" className="text-xs font-bold flex items-center gap-1.5">
                                        <FileText className="h-3.5 w-3.5 text-red-500" /> Patient Requests ({filteredRequests.length})
                                    </TabsTrigger>
                                    <TabsTrigger value="hospitals" className="text-xs font-bold flex items-center gap-1.5">
                                        <Hospital className="h-3.5 w-3.5 text-blue-500" /> Hospitals ({filteredHospitals.length})
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleRefresh}
                                disabled={loading}
                                className="shrink-0 text-xs gap-1.5"
                            >
                                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh Results
                            </Button>
                        </div>

                        {apiError && (
                            <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-3 text-xs">
                                <AlertCircle className="h-5 w-5 shrink-0" />
                                <div>
                                    <p className="font-bold">Backend Data Warning</p>
                                    <p>{apiError}</p>
                                </div>
                            </div>
                        )}

                        {activeTab === "stock" && (
                            <HospitalStockTab
                                loading={loading}
                                groupedStock={groupedStock}
                                selectedGroup={selectedGroup}
                                onResetFilters={handleResetFilters}
                                onSelectHospitalStock={setSelectedHospitalStock}
                            />
                        )}

                        {activeTab === "requests" && (
                            <BloodRequestsTab
                                requests={filteredRequests}
                                onSelectRequest={setSelectedRequest}
                                onShare={handleShareItem}
                            />
                        )}

                        {activeTab === "hospitals" && (
                            <HospitalsDirectoryTab
                                hospitals={filteredHospitals}
                                onSelectHospital={setSelectedHospital}
                            />
                        )}
                    </div>
                </section>
            </main>

            <FindBloodModals
                selectedHospitalStock={selectedHospitalStock}
                onCloseHospitalStock={() => setSelectedHospitalStock(null)}
                selectedHospital={selectedHospital}
                onCloseHospital={() => setSelectedHospital(null)}
                selectedRequest={selectedRequest}
                onCloseRequest={() => setSelectedRequest(null)}
            />

            <Footer />
        </div>
    );
}
