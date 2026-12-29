/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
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
    Droplet,
    X,
    Loader2,
    Calendar,
    User,
    RefreshCw,
    Sparkles,
    CheckCircle2,
    Clock,
    ShieldAlert,
    AlertCircle
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Matches IBloodRequest & populated fields from bloodRequestController.ts
interface BloodRequest {
    _id: string;
    bloodGroup: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-" | string;
    unitsRequired: number;
    urgency: "low" | "medium" | "high" | "critical" | string;
    status: "pending" | "approved" | "rejected" | "completed" | string;
    reason: string;
    requiredDate: string;
    remarks?: string;
    createdAt?: string;
    updatedAt?: string;
    hospitalId?: {
        _id: string;
        hospitalName?: string;
        name?: string;
        address?: string;
        city?: string;
        state?: string;
        pincode?: string;
        emergencyContact?: string;
        contactNo?: string;
    };
    recipientId?: {
        _id: string;
        patientName?: string;
        bloodGroup?: string;
        contactNo?: string;
    };
}

interface UserProfile {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    bloodGroup: string;
}

interface DonorProfile {
    user: UserProfile;
    donor: {
        _id: string;
        isAvailableForDonation: boolean;
        lastDonationDate: string | null;
        donationCount: number;
    };
}

const bloodGroups = ["ALL", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const urgencyLevels = ["ALL", "critical", "high", "medium", "low"];

export default function DonorBloodRequestsPage() {
    const [requests, setRequests] = useState<BloodRequest[]>([]);
    const [donorProfile, setDonorProfile] = useState<DonorProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState<string | null>(null);

    // Filters
    const [selectedGroup, setSelectedGroup] = useState("ALL");
    const [selectedUrgency, setSelectedUrgency] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [onlyMatchingGroup, setOnlyMatchingGroup] = useState(false);
    
    // Modals
    const [detailModalRequest, setDetailModalRequest] = useState<BloodRequest | null>(null);
    const [bookingRequest, setBookingRequest] = useState<BloodRequest | null>(null);
    const [appointmentDate, setAppointmentDate] = useState("");
    const [bookingRemarks, setBookingRemarks] = useState("");
    const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

    // Fetch live requests from GET /blood-request
    const fetchBloodRequests = useCallback(async () => {
        setLoading(true);
        setApiError(null);
        try {
            // Build query params based on selected filters
            const params: Record<string, string> = {};
            if (selectedGroup !== "ALL") params.bloodGroup = selectedGroup;
            if (selectedUrgency !== "ALL") params.urgency = selectedUrgency;
            
            // Only fetch pending requests by default for donors
            params.status = "pending";

            const res = await axios.get("http://localhost:5000/blood-request", {
                params,
                withCredentials: true,
            });

            if (res.data.success && Array.isArray(res.data.data)) {
                setRequests(res.data.data);
            } else {
                setRequests([]);
            }
        } catch (err: any) {
            console.error("Error fetching blood requests from backend:", err);
            const errMsg = err.response?.data?.message || "Failed to fetch blood requests from server.";
            setApiError(errMsg);
            setRequests([]);
        } finally {
            setLoading(false);
        }
    }, [selectedGroup, selectedUrgency]);

    // Fetch donor profile for logged in user
    const fetchDonorProfile = async () => {
        try {
            const profileRes = await axios.get("http://localhost:5000/auth/me", {
                withCredentials: true,
            });
            if (profileRes.data) {
                setDonorProfile(profileRes.data);
            }
        } catch (err) {
            console.warn("Could not fetch donor profile details.", err);
        }
    };

    useEffect(() => {
        fetchDonorProfile();
    }, []);

    useEffect(() => {
        fetchBloodRequests();
    }, [fetchBloodRequests]);

    const userBloodGroup = donorProfile?.user?.bloodGroup?.toUpperCase() || "";

    const filteredRequests = useMemo(() => {
        return requests.filter((req) => {
            const reqGroup = req.bloodGroup?.toUpperCase();

            // Matching blood group toggle filter
            if (onlyMatchingGroup && userBloodGroup && reqGroup !== userBloodGroup) {
                return false;
            }

            const hospitalName = req.hospitalId?.hospitalName || req.hospitalId?.name || "";
            const patientName = req.recipientId?.patientName || "";
            const address = [req.hospitalId?.address, req.hospitalId?.city, req.hospitalId?.state]
                .filter(Boolean)
                .join(", ");
            const reason = req.reason || "";

            const query = searchQuery.toLowerCase();
            const matchesSearch =
                !searchQuery ||
                hospitalName.toLowerCase().includes(query) ||
                patientName.toLowerCase().includes(query) ||
                address.toLowerCase().includes(query) ||
                reason.toLowerCase().includes(query) ||
                req.bloodGroup.toLowerCase().includes(query);

            return matchesSearch;
        });
    }, [requests, searchQuery, onlyMatchingGroup, userBloodGroup]);

    const stats = useMemo(() => {
        const total = requests.length;
        const critical = requests.filter((r) => r.urgency?.toLowerCase() === "critical").length;
        const matching = userBloodGroup
            ? requests.filter((r) => r.bloodGroup?.toUpperCase() === userBloodGroup).length
            : 0;
        const totalUnits = requests.reduce((acc, curr) => acc + (curr.unitsRequired || 1), 0);
        return { total, critical, matching, totalUnits };
    }, [requests, userBloodGroup]);

    const handleShare = (req: BloodRequest) => {
        const hospital = req.hospitalId?.hospitalName || req.hospitalId?.name || "Hospital";
        const contact = req.hospitalId?.emergencyContact || req.hospitalId?.contactNo || "RaktCare Portal";
        const text = `🚨 URGENT BLOOD REQUEST: ${req.unitsRequired} units of ${req.bloodGroup} needed at ${hospital}. Reason: ${req.reason}. Contact: ${contact}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text);
            toast.success("Request details copied to clipboard!");
        }
    };

    const handleOpenBookingModal = (req: BloodRequest) => {
        setBookingRequest(req);
        // Default appointment date to tomorrow at 10:00 AM
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(10, 0, 0, 0);
        const isoString = new Date(tomorrow.getTime() - (tomorrow.getTimezoneOffset() * 60000))
            .toISOString()
            .slice(0, 16);

        setAppointmentDate(isoString);
        setBookingRemarks(`Responding to blood request for ${req.bloodGroup} (${req.reason})`);
    };

    // Submits appointment directly to POST /donor/appointment/create
    const handleBookAppointment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookingRequest) return;

        const hospId = bookingRequest.hospitalId?._id;
        if (!hospId) {
            toast.error("Hospital information is missing for this request.");
            return;
        }

        if (!appointmentDate) {
            toast.error("Please select a valid appointment date and time.");
            return;
        }

        setIsSubmittingBooking(true);
        try {
            const payload = {
                hospitalId: hospId,
                appointmentDate: new Date(appointmentDate).toISOString(),
                remarks: bookingRemarks,
            };

            const res = await axios.post("http://localhost:5000/donor/appointment/create", payload, {
                withCredentials: true,
            });

            if (res.data.success) {
                toast.success(res.data.message || "Appointment booked successfully!");
                setBookingRequest(null);
                setDetailModalRequest(null);
                // Refresh live requests after booking
                fetchBloodRequests();
            } else {
                toast.error(res.data.message || "Failed to book appointment.");
            }
        } catch (err: any) {
            const serverMsg = err.response?.data?.message || "Internal server error while creating appointment.";
            toast.error(serverMsg);
        } finally {
            setIsSubmittingBooking(false);
        }
    };

    const getUrgencyBadge = (urgency: string) => {
        switch (urgency?.toLowerCase()) {
            case "critical":
                return (
                    <Badge variant="outline" className="border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400 font-bold uppercase text-[11px] px-2.5 py-0.5 animate-pulse gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Critical
                    </Badge>
                );
            case "high":
                return (
                    <Badge variant="outline" className="border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold uppercase text-[11px] px-2.5 py-0.5 gap-1">
                        <AlertTriangle className="h-3 w-3" /> High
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
        <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b pb-6">
                <div>
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-primary/10 text-primary font-semibold border-primary/20 px-3 py-1">
                            <Droplet className="h-3.5 w-3.5 mr-1 fill-primary" /> Live Blood Requests
                        </Badge>
                        {userBloodGroup && (
                            <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                                Your Group: {userBloodGroup}
                            </Badge>
                        )}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-2">
                        Emergency Blood Feed
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Live emergency requests fetched directly from partner hospitals.
                    </p>
                </div>

                <Button 
                    variant="outline" 
                    size="sm"
                    onClick={fetchBloodRequests}
                    disabled={loading}
                    className="shrink-0 flex items-center gap-2"
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
                </Button>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-card/50 border shadow-xs">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-primary/10 text-primary">
                            <Droplet className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground font-medium">Pending Requests</p>
                            <p className="text-xl font-bold">{stats.total}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card/50 border border-red-500/20 bg-red-500/5 shadow-xs">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-red-500/10 text-red-600">
                            <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-red-600/80 dark:text-red-400/80 font-medium">Critical Cases</p>
                            <p className="text-xl font-bold text-red-600 dark:text-red-400">{stats.critical}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card/50 border border-emerald-500/20 bg-emerald-500/5 shadow-xs">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80 font-medium">Matches My Group</p>
                            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{stats.matching}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card/50 border shadow-xs">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600">
                            <Clock className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground font-medium">Total Units Needed</p>
                            <p className="text-xl font-bold">{stats.totalUnits}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter Toolbar */}
            <Card className="border shadow-xs bg-card/60 backdrop-blur-xs">
                <CardContent className="p-4 space-y-4">
                    <div className="flex flex-col md:flex-row items-center gap-3">
                        {/* Search Input */}
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search hospital, patient, city, or reason..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 h-10"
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

                        {/* Urgency Filter */}
                        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-xs font-semibold text-muted-foreground">Urgency:</span>
                            <div className="flex items-center gap-1 overflow-x-auto">
                                {urgencyLevels.map((lvl) => (
                                    <button
                                        key={lvl}
                                        onClick={() => setSelectedUrgency(lvl)}
                                        className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                                            selectedUrgency === lvl
                                                ? "bg-primary text-primary-foreground font-semibold"
                                                : "bg-muted text-muted-foreground hover:bg-muted/80"
                                        }`}
                                    >
                                        {lvl}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Match My Group Toggle */}
                        {userBloodGroup && (
                            <Button
                                variant={onlyMatchingGroup ? "default" : "outline"}
                                size="sm"
                                onClick={() => setOnlyMatchingGroup(!onlyMatchingGroup)}
                                className="shrink-0 text-xs gap-1.5 h-10"
                            >
                                <Sparkles className="h-3.5 w-3.5" />
                                {onlyMatchingGroup ? `Filtered: ${userBloodGroup}` : `Match My Group (${userBloodGroup})`}
                            </Button>
                        )}
                    </div>

                    {/* Blood Group Quick Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t text-xs">
                        <span className="font-semibold text-muted-foreground shrink-0 mr-1">Blood Group:</span>
                        {bloodGroups.map((group) => {
                            const isUserGroup = userBloodGroup && group === userBloodGroup;
                            return (
                                <button
                                    key={group}
                                    onClick={() => {
                                        setSelectedGroup(group);
                                        setOnlyMatchingGroup(false);
                                    }}
                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all shrink-0 border flex items-center gap-1 ${
                                        selectedGroup === group && !onlyMatchingGroup
                                            ? "bg-primary text-primary-foreground border-primary shadow-xs"
                                            : isUserGroup
                                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/40 hover:bg-emerald-500/20"
                                            : "bg-card text-foreground border-border hover:border-primary/40"
                                    }`}
                                >
                                    {group}
                                    {isUserGroup && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                                </button>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* API Connection Error Notice */}
            {apiError && (
                <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-3 text-xs">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <div>
                        <p className="font-bold">Backend Communication Error</p>
                        <p>{apiError}</p>
                    </div>
                </div>
            )}

            {/* Live Request Cards Grid */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                    <p className="text-sm text-muted-foreground">Fetching blood requests from database...</p>
                </div>
            ) : filteredRequests.length === 0 ? (
                <Card className="p-12 text-center border-dashed">
                    <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="p-4 rounded-full bg-muted text-muted-foreground">
                            <Droplet className="h-8 w-8" />
                        </div>
                        <h3 className="text-lg font-bold">No Active Blood Requests</h3>
                        <p className="text-xs text-muted-foreground max-w-md">
                            There are currently no active pending requests matching your filter criteria in the database.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setSelectedGroup("ALL");
                                setSelectedUrgency("ALL");
                                setSearchQuery("");
                                setOnlyMatchingGroup(false);
                            }}
                        >
                            <RefreshCw className="mr-2 h-3.5 w-3.5" /> Reset Filters
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredRequests.map((req, idx) => {
                        const hospitalName = req.hospitalId?.hospitalName || req.hospitalId?.name || "Hospital Partner";
                        const address = [req.hospitalId?.address, req.hospitalId?.city, req.hospitalId?.state]
                            .filter(Boolean)
                            .join(", ") || "Location specified upon request";
                        const phone = req.hospitalId?.emergencyContact || req.hospitalId?.contactNo;
                        const patient = req.recipientId?.patientName || "Patient";
                        const isMatchingGroup = userBloodGroup && req.bloodGroup?.toUpperCase() === userBloodGroup;

                        return (
                            <motion.div
                                key={req._id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25, delay: idx * 0.04 }}
                                className="h-full"
                            >
                                <Card className={`h-full flex flex-col justify-between border transition-all duration-200 hover:shadow-md ${
                                    isMatchingGroup ? "border-emerald-500/40 ring-1 ring-emerald-500/20 bg-emerald-500/5" : "hover:border-primary/40"
                                }`}>
                                    <CardContent className="p-5 space-y-4 flex-1">
                                        {/* Top Card Header */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl font-black text-xl shadow-xs border ${
                                                    isMatchingGroup 
                                                        ? "bg-emerald-500 text-white border-emerald-600" 
                                                        : "bg-primary/10 text-primary border-primary/20"
                                                }`}>
                                                    {req.bloodGroup}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-sm text-foreground line-clamp-1">
                                                        {req.reason}
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                                        <User className="h-3 w-3" /> {patient}
                                                    </p>
                                                </div>
                                            </div>
                                            {getUrgencyBadge(req.urgency)}
                                        </div>

                                        {/* Hospital Details Box */}
                                        <div className="space-y-2 text-xs bg-muted/40 p-3 rounded-lg border border-border/60">
                                            <div className="flex items-start gap-2 font-semibold text-foreground">
                                                <Building2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                                <span className="line-clamp-1">{hospitalName}</span>
                                            </div>
                                            <div className="flex items-start gap-2 text-muted-foreground">
                                                <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                                <span className="line-clamp-1">{address}</span>
                                            </div>
                                            {phone && (
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                                                    <span>{phone}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between pt-1.5 border-t border-border/40 text-muted-foreground text-[11px]">
                                                <span className="flex items-center gap-1 font-semibold text-foreground">
                                                    <Droplet className="h-3 w-3 text-primary" /> {req.unitsRequired} Unit(s) Needed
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

                                        {isMatchingGroup && (
                                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md">
                                                <CheckCircle2 className="h-3.5 w-3.5" /> Compatible with your blood group ({userBloodGroup})
                                            </div>
                                        )}
                                    </CardContent>

                                    {/* Action Toolbar */}
                                    <div className="px-5 pb-5 pt-0 flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            className="flex-1 font-semibold text-xs h-9"
                                            onClick={() => setDetailModalRequest(req)}
                                        >
                                            <HeartHandshake className="mr-1.5 h-3.5 w-3.5" /> View & Schedule
                                        </Button>

                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-9 w-9 text-muted-foreground hover:text-foreground shrink-0"
                                            onClick={() => handleShare(req)}
                                            title="Share Request"
                                        >
                                            <Share2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Request Detail Modal */}
            <AnimatePresence>
                {detailModalRequest && (
                    <Dialog open={!!detailModalRequest} onOpenChange={() => setDetailModalRequest(null)}>
                        <DialogContent className="sm:max-w-lg">
                            <DialogHeader>
                                <div className="flex items-center gap-3 border-b pb-4">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-black text-2xl shadow-md shrink-0">
                                        {detailModalRequest.bloodGroup}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <DialogTitle className="text-lg font-bold">{detailModalRequest.reason}</DialogTitle>
                                            {getUrgencyBadge(detailModalRequest.urgency)}
                                        </div>
                                        <DialogDescription className="text-xs mt-0.5">
                                            Patient: {detailModalRequest.recipientId?.patientName || "Anonymous Patient"}
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <div className="space-y-4 text-xs py-2">
                                <div className="p-3.5 rounded-xl bg-muted/40 border space-y-2">
                                    <p className="font-bold text-foreground text-sm flex items-center gap-1.5">
                                        <Building2 className="h-4 w-4 text-primary" />
                                        {detailModalRequest.hospitalId?.hospitalName || detailModalRequest.hospitalId?.name || "Hospital Partner"}
                                    </p>
                                    <p className="text-muted-foreground flex items-start gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                                        {[detailModalRequest.hospitalId?.address, detailModalRequest.hospitalId?.city, detailModalRequest.hospitalId?.state]
                                            .filter(Boolean)
                                            .join(", ") || "Address provided by hospital"}
                                    </p>
                                    {(detailModalRequest.hospitalId?.emergencyContact || detailModalRequest.hospitalId?.contactNo) && (
                                        <p className="text-foreground font-semibold flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5 text-primary" />
                                            Emergency Contact: {detailModalRequest.hospitalId?.emergencyContact || detailModalRequest.hospitalId?.contactNo}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-center">
                                    <div className="p-3 rounded-lg border bg-card">
                                        <p className="text-[11px] text-muted-foreground">Required Units</p>
                                        <p className="text-lg font-extrabold text-primary">{detailModalRequest.unitsRequired} Units</p>
                                    </div>
                                    <div className="p-3 rounded-lg border bg-card">
                                        <p className="text-[11px] text-muted-foreground">Needed By</p>
                                        <p className="text-sm font-bold text-foreground">{new Date(detailModalRequest.requiredDate).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                {detailModalRequest.remarks && (
                                    <div className="p-3 rounded-lg border bg-amber-500/5 border-amber-500/20 text-amber-900 dark:text-amber-200">
                                        <p className="font-bold text-[11px] mb-0.5">Medical Remarks:</p>
                                        <p>{detailModalRequest.remarks}</p>
                                    </div>
                                )}
                            </div>

                            <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-2">
                                {(detailModalRequest.hospitalId?.emergencyContact || detailModalRequest.hospitalId?.contactNo) && (
                                    <Button 
                                        variant="outline" 
                                        className="w-full sm:w-auto"
                                        onClick={() => window.location.href = `tel:${detailModalRequest.hospitalId?.emergencyContact || detailModalRequest.hospitalId?.contactNo}`}
                                    >
                                        <Phone className="mr-2 h-4 w-4" /> Call Hospital
                                    </Button>
                                )}
                                <Button 
                                    className="w-full sm:flex-1 font-bold"
                                    onClick={() => handleOpenBookingModal(detailModalRequest)}
                                >
                                    <HeartHandshake className="mr-2 h-4 w-4" /> Schedule Donation Appointment
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </AnimatePresence>

            {/* Book Appointment Modal */}
            <AnimatePresence>
                {bookingRequest && (
                    <Dialog open={!!bookingRequest} onOpenChange={() => setBookingRequest(null)}>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="text-lg font-bold flex items-center gap-2">
                                    <HeartHandshake className="h-5 w-5 text-primary" /> Schedule Donation Appointment
                                </DialogTitle>
                                <DialogDescription className="text-xs">
                                    Book a donation slot for {bookingRequest.hospitalId?.hospitalName || bookingRequest.hospitalId?.name || "Hospital"}.
                                </DialogDescription>
                            </DialogHeader>

                            <form onSubmit={handleBookAppointment} className="space-y-4 py-2">
                                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-xs space-y-1">
                                    <p className="font-bold text-primary">Target Request Summary:</p>
                                    <p className="text-foreground">Blood Group: <strong>{bookingRequest.bloodGroup}</strong> ({bookingRequest.unitsRequired} units needed)</p>
                                    <p className="text-muted-foreground">Reason: {bookingRequest.reason}</p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="appointmentDate" className="text-xs font-semibold">
                                        Preferred Appointment Date & Time
                                    </Label>
                                    <Input
                                        id="appointmentDate"
                                        type="datetime-local"
                                        value={appointmentDate}
                                        onChange={(e) => setAppointmentDate(e.target.value)}
                                        required
                                        className="h-10 text-xs"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="remarks" className="text-xs font-semibold">
                                        Donor Remarks / Notes (Optional)
                                    </Label>
                                    <Textarea
                                        id="remarks"
                                        rows={3}
                                        value={bookingRemarks}
                                        onChange={(e) => setBookingRemarks(e.target.value)}
                                        placeholder="Add any notes for hospital staff..."
                                        className="text-xs"
                                    />
                                </div>

                                <DialogFooter className="pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setBookingRequest(null)}
                                        disabled={isSubmittingBooking}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={isSubmittingBooking} className="font-bold">
                                        {isSubmittingBooking ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Confirming...
                                            </>
                                        ) : (
                                            "Confirm Appointment"
                                        )}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </AnimatePresence>
        </div>
    );
}