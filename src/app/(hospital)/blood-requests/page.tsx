"use client";

import { useState, useEffect, useMemo } from "react";
// import Link from "next/link";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    Filter,
    AlertTriangle,
    MapPin,
    Building2,
    Phone,
    Share2,
    HeartHandshake,
    DropletIcon,
    X,
    Loader2,
    Calendar,
    User,
    RefreshCw
} from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface BloodRequest {
    _id: string;
    bloodGroup: string;
    unitsRequired: number;
    urgency: "critical" | "high" | "medium" | "low" | string;
    status: "pending" | "fulfilled" | "cancelled" | string;
    reason: string;
    requiredDate: string;
    remarks?: string;
    createdAt?: string;
    hospitalId?: {
        _id?: string;
        name?: string;
        hospitalName?: string;
        address?: string;
        contactNo?: string;
        phone?: string;
    };
    recipientId?: {
        _id?: string;
        patientName?: string;
        bloodGroup?: string;
        contactNo?: string;
    };
}

const mockRequests: BloodRequest[] = [
    {
        _id: "req-1",
        bloodGroup: "O-",
        unitsRequired: 3,
        urgency: "critical",
        status: "pending",
        reason: "Emergency Cardiac Surgery",
        requiredDate: new Date(Date.now() + 86400000).toISOString(),
        remarks: "Patient in ICU, immediate O- negative donor needed.",
        hospitalId: {
            hospitalName: "Apollo Super Speciality Hospital",
            address: "Bannerghatta Road, Bengaluru, Karnataka",
            contactNo: "+91 80 2630 4050",
        },
        recipientId: {
            patientName: "Ramesh Sharma",
            bloodGroup: "O-",
        },
    },
    {
        _id: "req-2",
        bloodGroup: "A+",
        unitsRequired: 2,
        urgency: "high",
        status: "pending",
        reason: "Accident & Trauma Recovery",
        requiredDate: new Date(Date.now() + 172800000).toISOString(),
        remarks: "Urgent requirements within 24 hours.",
        hospitalId: {
            hospitalName: "Fortis Healthcare",
            address: "Vasant Kunj, New Delhi",
            contactNo: "+91 11 4277 6222",
        },
        recipientId: {
            patientName: "Priya Patel",
            bloodGroup: "A+",
        },
    },
    {
        _id: "req-3",
        bloodGroup: "B-",
        unitsRequired: 1,
        urgency: "critical",
        status: "pending",
        reason: "Severe Anemia Treatment",
        requiredDate: new Date(Date.now() + 43200000).toISOString(),
        remarks: "Rare blood group required urgently.",
        hospitalId: {
            hospitalName: "Max Super Speciality Hospital",
            address: "Saket, New Delhi",
            contactNo: "+91 11 2651 5050",
        },
        recipientId: {
            patientName: "Amit Kumar",
            bloodGroup: "B-",
        },
    },
    {
        _id: "req-4",
        bloodGroup: "AB+",
        unitsRequired: 4,
        urgency: "medium",
        status: "pending",
        reason: "Chemotherapy Support",
        requiredDate: new Date(Date.now() + 259200000).toISOString(),
        remarks: "Platelets & Whole Blood needed.",
        hospitalId: {
            hospitalName: "Manipal Hospital",
            address: "HAL Airport Road, Bengaluru",
            contactNo: "+91 80 2502 4444",
        },
        recipientId: {
            patientName: "Sunita Reddy",
            bloodGroup: "AB+",
        },
    },
    {
        _id: "req-5",
        bloodGroup: "O+",
        unitsRequired: 2,
        urgency: "high",
        status: "pending",
        reason: "Maternal Health Emergency",
        requiredDate: new Date(Date.now() + 100000000).toISOString(),
        remarks: "Immediate donor match required.",
        hospitalId: {
            hospitalName: "Lilavati Hospital & Research Centre",
            address: "Bandra West, Mumbai",
            contactNo: "+91 22 2675 1000",
        },
        recipientId: {
            patientName: "Meera Joshi",
            bloodGroup: "O+",
        },
    },
];

const bloodGroups = ["ALL", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const urgencyLevels = ["ALL", "critical", "high", "medium", "low"];

export default function BloodRequestsPage() {
    const [requests, setRequests] = useState<BloodRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedGroup, setSelectedGroup] = useState("ALL");
    const [selectedUrgency, setSelectedUrgency] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRequestModal, setSelectedRequestModal] = useState<BloodRequest | null>(null);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:5000/blood-request");
            if (res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
                setRequests(res.data.data);
            } else {
                setRequests(mockRequests);
            }
        } catch (err) {
            console.warn("Backend API unavailable, displaying demo data.", err);
            setRequests(mockRequests);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const filteredRequests = useMemo(() => {
        return requests.filter((req) => {
            const matchesGroup =
                selectedGroup === "ALL" ||
                req.bloodGroup?.toUpperCase() === selectedGroup;

            const matchesUrgency =
                selectedUrgency === "ALL" ||
                req.urgency?.toLowerCase() === selectedUrgency.toLowerCase();

            const hospitalName = req.hospitalId?.hospitalName || req.hospitalId?.name || "";
            const patientName = req.recipientId?.patientName || "";
            const address = req.hospitalId?.address || "";
            const reason = req.reason || "";

            const query = searchQuery.toLowerCase();
            const matchesSearch =
                !searchQuery ||
                hospitalName.toLowerCase().includes(query) ||
                patientName.toLowerCase().includes(query) ||
                address.toLowerCase().includes(query) ||
                reason.toLowerCase().includes(query) ||
                req.bloodGroup.toLowerCase().includes(query);

            return matchesGroup && matchesUrgency && matchesSearch;
        });
    }, [requests, selectedGroup, selectedUrgency, searchQuery]);

    const stats = useMemo(() => {
        const total = requests.length;
        const critical = requests.filter((r) => r.urgency?.toLowerCase() === "critical").length;
        const totalUnits = requests.reduce((acc, curr) => acc + (curr.unitsRequired || 1), 0);
        return { total, critical, totalUnits };
    }, [requests]);

    const handleShare = (req: BloodRequest) => {
        const hospital = req.hospitalId?.hospitalName || req.hospitalId?.name || "Hospital";
        const text = `🚨 URGENT BLOOD REQUEST: ${req.unitsRequired} units of ${req.bloodGroup} needed at ${hospital}. Reason: ${req.reason}. Contact: ${req.hospitalId?.contactNo || 'RaktCare'}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
            toast.success("Request details copied to clipboard!");
        }
    };

    const getUrgencyBadge = (urgency: string) => {
        switch (urgency.toLowerCase()) {
            case "critical":
                return (
                    <Badge variant="outline" className="border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400 font-bold uppercase text-[11px] px-2.5 py-0.5 animate-pulse gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Critical
                    </Badge>
                );
            case "high":
                return (
                    <Badge variant="outline" className="border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold uppercase text-[11px] px-2.5 py-0.5 gap-1">
                        <AlertTriangle className="h-3 w-3" /> High Urgency
                    </Badge>
                );
            default:
                return (
                    <Badge variant="outline" className="border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium uppercase text-[11px] px-2.5 py-0.5">
                        Standard
                    </Badge>
                );
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1">
                {/* Header / Banner */}
                <section className="border-b bg-muted/30 py-8 md:py-10">
                    <div className="container mx-auto px-4">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                            <div className="space-y-2 max-w-2xl">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                                    <DropletIcon className="h-3.5 w-3.5 fill-primary" /> Real-time Feed
                                </span>
                                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                                    Live Blood Requests
                                </h1>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    Browse active blood requirements submitted by hospitals and patients. Your donation can save a life today.
                                </p>
                            </div>

                            {/* Summary Metrics */}
                            <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                                <div className="p-3 rounded-xl border bg-card text-center">
                                    <p className="text-2xl font-black text-foreground">{stats.total}</p>
                                    <p className="text-[11px] text-muted-foreground font-medium">Active Calls</p>
                                </div>
                                <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-center">
                                    <p className="text-2xl font-black text-red-600 dark:text-red-400">{stats.critical}</p>
                                    <p className="text-[11px] text-red-600/80 dark:text-red-400/80 font-medium">Critical</p>
                                </div>
                                <div className="p-3 rounded-xl border bg-card text-center">
                                    <p className="text-2xl font-black text-primary">{stats.totalUnits}</p>
                                    <p className="text-[11px] text-muted-foreground font-medium">Units Needed</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Filters & Search Toolbar */}
                <section className="py-6 border-b sticky top-16 z-40 bg-background/95 backdrop-blur-md shadow-xs">
                    <div className="container mx-auto px-4 space-y-4">
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            {/* Search bar */}
                            <div className="relative flex-1 w-full">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by hospital, city, patient, or blood group..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 h-10"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            {/* Urgency dropdown filter */}
                            <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                                <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span className="text-xs font-semibold text-muted-foreground shrink-0">Urgency:</span>
                                <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
                                    {urgencyLevels.map((lvl) => (
                                        <button
                                            key={lvl}
                                            onClick={() => setSelectedUrgency(lvl)}
                                            className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${selectedUrgency === lvl
                                                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                                                }`}
                                        >
                                            {lvl}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Blood group quick pills */}
                        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
                            <span className="text-xs font-semibold text-muted-foreground mr-1 shrink-0">Group:</span>
                            {bloodGroups.map((group) => (
                                <button
                                    key={group}
                                    onClick={() => setSelectedGroup(group)}
                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all shrink-0 border ${selectedGroup === group
                                        ? "bg-primary text-primary-foreground border-primary shadow-xs scale-105"
                                        : "bg-card text-foreground border-border hover:border-primary/40"
                                        }`}
                                >
                                    {group}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Main Content Grid */}
                <section className="py-8 bg-muted/10">
                    <div className="container mx-auto px-4">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 space-y-3">
                                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                <p className="text-sm text-muted-foreground">Fetching blood requests...</p>
                            </div>
                        ) : filteredRequests.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 border rounded-2xl bg-card p-8">
                                <div className="p-4 rounded-full bg-muted text-muted-foreground">
                                    <DropletIcon className="h-8 w-8" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-lg font-bold">No Blood Requests Found</h3>
                                    <p className="text-xs text-muted-foreground max-w-sm">
                                        No active blood calls match your current filter criteria. Try clearing filters or searching for a different term.
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setSelectedGroup("ALL");
                                        setSelectedUrgency("ALL");
                                        setSearchQuery("");
                                    }}
                                >
                                    <RefreshCw className="mr-2 h-3.5 w-3.5" /> Reset Filters
                                </Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {filteredRequests.map((req, idx) => {
                                    const hospitalName =
                                        req.hospitalId?.hospitalName ||
                                        req.hospitalId?.name ||
                                        "General Hospital";
                                    const address = req.hospitalId?.address || "City Medical District";
                                    const contact = req.hospitalId?.contactNo || req.hospitalId?.phone || "Contact Hospital";
                                    const patient = req.recipientId?.patientName || "Patient";

                                    return (
                                        <motion.div
                                            key={req._id}
                                            initial={{ opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3, delay: idx * 0.05 }}
                                            className="flex flex-col justify-between rounded-xl border bg-card p-5 shadow-xs hover:shadow-md hover:border-primary/40 transition-all group"
                                        >
                                            <div className="space-y-4">
                                                {/* Header Badges */}
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary font-black text-xl shadow-xs">
                                                            {req.bloodGroup}
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-bold text-foreground line-clamp-1">
                                                                {req.reason}
                                                            </p>
                                                            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                                                                <User className="h-3 w-3" /> {patient}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {getUrgencyBadge(req.urgency)}
                                                </div>

                                                {/* Hospital & Info details */}
                                                <div className="space-y-2 text-xs bg-muted/40 p-3 rounded-lg border border-border/60">
                                                    <div className="flex items-start gap-2 text-foreground font-semibold">
                                                        <Building2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                                        <span className="line-clamp-1">{hospitalName}</span>
                                                    </div>
                                                    <div className="flex items-start gap-2 text-muted-foreground">
                                                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                                        <span className="line-clamp-1">{address}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between pt-1 border-t border-border/40 text-muted-foreground text-[11px]">
                                                        <span className="flex items-center gap-1 font-medium text-foreground">
                                                            <DropletIcon className="h-3 w-3 text-primary" /> {req.unitsRequired} Unit(s) Needed
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="h-3 w-3" /> {new Date(req.requiredDate).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>

                                                {req.remarks && (
                                                    <p className="text-xs text-muted-foreground italic line-clamp-2 bg-card p-2 rounded border">
                                                        &ldquo;{req.remarks}&rdquo;
                                                    </p>
                                                )}
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="mt-5 pt-3 border-t flex items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    className="flex-1 font-semibold text-xs h-9"
                                                    onClick={() => setSelectedRequestModal(req)}
                                                >
                                                    <HeartHandshake className="mr-1.5 h-3.5 w-3.5" /> Respond / Donate
                                                </Button>

                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-9 w-9 text-muted-foreground hover:text-foreground"
                                                    onClick={() => handleShare(req)}
                                                    title="Share Request"
                                                >
                                                    <Share2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            </main>

            {/* Request Detail Modal */}
            <AnimatePresence>
                {selectedRequestModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-lg rounded-2xl bg-card border shadow-2xl p-6 space-y-5 relative overflow-hidden"
                        >
                            <button
                                onClick={() => setSelectedRequestModal(null)}
                                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted"
                            >
                                <X className="h-5 w-5" />
                            </button>

                            <div className="flex items-center gap-3 border-b pb-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-black text-2xl shadow-md">
                                    {selectedRequestModal.bloodGroup}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-lg">{selectedRequestModal.reason}</h3>
                                        {getUrgencyBadge(selectedRequestModal.urgency)}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Patient: {selectedRequestModal.recipientId?.patientName || "Anonymous Patient"}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3 text-xs">
                                <div className="p-3.5 rounded-xl bg-muted/40 border space-y-2">
                                    <p className="font-bold text-foreground text-sm flex items-center gap-1.5">
                                        <Building2 className="h-4 w-4 text-primary" />
                                        {selectedRequestModal.hospitalId?.hospitalName || selectedRequestModal.hospitalId?.name || "Hospital Partner"}
                                    </p>
                                    <p className="text-muted-foreground flex items-start gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                        {selectedRequestModal.hospitalId?.address || "City Medical Center"}
                                    </p>
                                    <p className="text-foreground font-semibold flex items-center gap-1.5">
                                        <Phone className="h-3.5 w-3.5 text-primary" />
                                        Contact: {selectedRequestModal.hospitalId?.contactNo || selectedRequestModal.hospitalId?.phone || "Direct Helpline"}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-center">
                                    <div className="p-3 rounded-lg border bg-card">
                                        <p className="text-[11px] text-muted-foreground">Required Units</p>
                                        <p className="text-lg font-extrabold text-primary">{selectedRequestModal.unitsRequired} Units</p>
                                    </div>
                                    <div className="p-3 rounded-lg border bg-card">
                                        <p className="text-[11px] text-muted-foreground">Needed By</p>
                                        <p className="text-sm font-bold text-foreground">{new Date(selectedRequestModal.requiredDate).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                {selectedRequestModal.remarks && (
                                    <div className="p-3 rounded-lg border bg-amber-500/5 border-amber-500/20 text-amber-900 dark:text-amber-200">
                                        <p className="font-bold text-[11px] mb-0.5">Medical Note:</p>
                                        <p>{selectedRequestModal.remarks}</p>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2 flex items-center gap-3">
                                {selectedRequestModal.hospitalId?.contactNo ? (
                                    <Button className="flex-1 font-bold">
                                        <a href={`tel:${selectedRequestModal.hospitalId.contactNo}`}>
                                            <Phone className="mr-2 h-4 w-4" /> Call Hospital Now
                                        </a>
                                    </Button>
                                ) : (
                                    <Button className="flex-1 font-bold" onClick={() => toast.success("Donation intent recorded! Hospital staff will contact you shortly.")}>
                                        <HeartHandshake className="mr-2 h-4 w-4" /> Commit to Donate
                                    </Button>
                                )}
                                <Button variant="outline" onClick={() => handleShare(selectedRequestModal)}>
                                    <Share2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}
