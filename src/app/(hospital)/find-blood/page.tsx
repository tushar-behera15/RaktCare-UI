/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { AlertCircle, Droplet, FileText, Hospital, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { BASE_URL } from "@/lib/api";
import { useSession } from "@/providers/session-provider";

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
    const { user } = useSession();
    const isHospitalUser = user?.role === "hospital";

    const [activeTab, setActiveTab] = useState<"stock" | "requests" | "hospitals">("stock");
    const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
    const [selectedComponent, setSelectedComponent] = useState<string>("ALL");
    const [cityQuery, setCityQuery] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [minUnits, setMinUnits] = useState<string>("");
    const [availableOnly, setAvailableOnly] = useState<boolean>(false);

    const [bloodStocks, setBloodStocks] = useState<BloodStockItem[]>([]);
    const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
    const [hospitals, setHospitals] = useState<HospitalData[]>([]);

    const [loading, setLoading] = useState<boolean>(true);
    const [apiError, setApiError] = useState<string | null>(null);

    const [selectedHospitalStock, setSelectedHospitalStock] = useState<GroupedHospitalStock | null>(null);
    const [selectedHospital, setSelectedHospital] = useState<HospitalData | null>(null);
    const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null);

    // Transfer request modal state
    const [requestTargetGroup, setRequestTargetGroup] = useState<GroupedHospitalStock | null>(null);
    const [reqBloodGroup, setReqBloodGroup] = useState<string>("O+");
    const [reqComponent, setReqComponent] = useState<string>("Whole Blood");
    const [reqUnits, setReqUnits] = useState<string>("1");
    const [reqUrgency, setReqUrgency] = useState<string>("high");
    const [reqDate, setReqDate] = useState<string>("");
    const [reqReason, setReqReason] = useState<string>("");
    const [submittingTransfer, setSubmittingTransfer] = useState<boolean>(false);

    const fetchBloodStock = useCallback(async () => {
        try {
            const params: Record<string, string> = {};
            if (selectedGroup !== "ALL") params.bloodGroup = selectedGroup;
            if (selectedComponent !== "ALL") params.component = selectedComponent;
            if (cityQuery.trim()) params.location = cityQuery.trim();
            if (minUnits && Number(minUnits) > 0) params.minUnits = minUnits;
            if (availableOnly) params.availableOnly = "true";

            const res = await axios.get(`${BASE_URL}/hospital/bloodstock/network`, {
                params,
                withCredentials: true,
            });
            setApiError(null);
            if (res.data?.success && Array.isArray(res.data.data)) {
                setBloodStocks(res.data.data);
            } else {
                setBloodStocks([]);
            }
        } catch (err: any) {
            console.warn("Blood stock API info:", err.response?.data?.message || err.message);
            setBloodStocks([]);
            setApiError("Unable to load blood stock from server.");
        } finally {
            setLoading(false);
        }
    }, [selectedGroup, selectedComponent, cityQuery, minUnits, availableOnly]);

    const fetchBloodRequests = useCallback(async () => {
        try {
            const params: Record<string, string> = { status: "pending" };
            if (selectedGroup !== "ALL") params.bloodGroup = selectedGroup;

            const res = await axios.get(`${BASE_URL}/blood-request`, { params });
            if (res.data?.success && Array.isArray(res.data.data)) {
                setBloodRequests(res.data.data);
            } else {
                setBloodRequests([]);
            }
        } catch {
            setBloodRequests([]);
        }
    }, [selectedGroup]);

    const fetchHospitals = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital`, { withCredentials: true });
            if (res.data?.success && Array.isArray(res.data.data)) {
                setHospitals(res.data.data);
            } else {
                setHospitals([]);
            }
        } catch {
            setHospitals([]);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (!active) return;
            void fetchBloodStock();
            void fetchBloodRequests();
            void fetchHospitals();
        });
        return () => {
            active = false;
        };
    }, [fetchBloodStock, fetchBloodRequests, fetchHospitals]);

    const filteredStock = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return bloodStocks;

        return bloodStocks.filter((item) => {
            const hosp = typeof item.hospitalId === "object" ? item.hospitalId : null;
            const hospName = hosp?.hospitalName || "";
            const address = hosp?.address || "";
            return (
                hospName.toLowerCase().includes(query) ||
                address.toLowerCase().includes(query) ||
                item.bloodGroup.toLowerCase().includes(query) ||
                (item.component || "").toLowerCase().includes(query)
            );
        });
    }, [bloodStocks, searchQuery]);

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
                if (
                    item.lastUpdated &&
                    (!existing.latestUpdatedAt || new Date(item.lastUpdated) > new Date(existing.latestUpdatedAt))
                ) {
                    existing.latestUpdatedAt = item.lastUpdated;
                }
            } else {
                map.set(hospitalKey, {
                    hospitalKey,
                    hospital: hosp,
                    stocks: [item],
                    totalAvailableUnits: item.availableUnits || 0,
                    totalManagedUnits: item.totalUnits || 0,
                    latestUpdatedAt: item.lastUpdated,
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

    const handleOpenRequestBlood = (group: GroupedHospitalStock) => {
        const firstAvailable = group.stocks.find((s) => s.availableUnits > 0) || group.stocks[0];
        setRequestTargetGroup(group);
        if (firstAvailable) {
            setReqBloodGroup(firstAvailable.bloodGroup);
            setReqComponent(firstAvailable.component || "Whole Blood");
        }
        setReqUnits("1");
        setReqUrgency("high");
        setReqDate("");
        setReqReason("");
    };

    const handleSubmitTransferRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!requestTargetGroup?.hospital?._id) return;

        try {
            setSubmittingTransfer(true);
            const res = await axios.post(
                `${BASE_URL}/hospital/transfer-requests`,
                {
                    targetHospitalId: requestTargetGroup.hospital._id,
                    bloodGroup: reqBloodGroup,
                    component: reqComponent,
                    unitsRequired: Number(reqUnits),
                    urgency: reqUrgency,
                    requiredDate: new Date(reqDate).toISOString(),
                    reason: reqReason.trim(),
                },
                { withCredentials: true }
            );
            toast.success(res.data?.message || "Blood transfer request sent!");
            setRequestTargetGroup(null);
        } catch (err) {
            const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(msg || "Failed to send transfer request.");
        } finally {
            setSubmittingTransfer(false);
        }
    };

    const handleRefresh = () => {
        setLoading(true);
        void fetchBloodStock();
        void fetchBloodRequests();
        void fetchHospitals();
    };

    const handleResetFilters = () => {
        setLoading(true);
        setSelectedGroup("ALL");
        setSelectedComponent("ALL");
        setCityQuery("");
        setSearchQuery("");
        setMinUnits("");
        setAvailableOnly(false);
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
                    onSelectGroup={(g) => {
                        setLoading(true);
                        setSelectedGroup(g);
                    }}
                    selectedComponent={selectedComponent}
                    onSelectComponent={(c) => {
                        setLoading(true);
                        setSelectedComponent(c);
                    }}
                    minUnits={minUnits}
                    onMinUnitsChange={setMinUnits}
                    availableOnly={availableOnly}
                    onToggleAvailableOnly={() => setAvailableOnly((p) => !p)}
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
                                isHospitalUser={isHospitalUser}
                                onResetFilters={handleResetFilters}
                                onSelectHospitalStock={setSelectedHospitalStock}
                                onRequestBlood={handleOpenRequestBlood}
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

            {/* Request Blood Transfer Modal */}
            <Dialog open={!!requestTargetGroup} onOpenChange={() => setRequestTargetGroup(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold">
                            Request Blood Transfer
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Send a hospital-to-hospital transfer request to{" "}
                            {requestTargetGroup?.hospital?.hospitalName || "this hospital"}.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmitTransferRequest} className="space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Blood Group</Label>
                                <select
                                    value={reqBloodGroup}
                                    onChange={(e) => setReqBloodGroup(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                                >
                                    {BLOOD_GROUP_ORDER.map((bg) => (
                                        <option key={bg} value={bg}>{bg}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Component</Label>
                                <select
                                    value={reqComponent}
                                    onChange={(e) => setReqComponent(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                                >
                                    {["Whole Blood", "PRBC", "FFP", "Platelets", "Cryoprecipitate"].map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Units Required</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={reqUnits}
                                    onChange={(e) => setReqUnits(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Urgency</Label>
                                <select
                                    value={reqUrgency}
                                    onChange={(e) => setReqUrgency(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label>Required By Date</Label>
                            <Input
                                type="date"
                                value={reqDate}
                                onChange={(e) => setReqDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <Label>Clinical Reason</Label>
                            <Textarea
                                placeholder="e.g., Trauma ICU emergency supply"
                                value={reqReason}
                                onChange={(e) => setReqReason(e.target.value)}
                                required
                            />
                        </div>

                        <DialogFooter>
                            <Button type="submit" className="w-full font-bold" disabled={submittingTransfer}>
                                {submittingTransfer ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending Request...
                                    </>
                                ) : (
                                    "Submit Transfer Request"
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Footer />
        </div>
    );
}
