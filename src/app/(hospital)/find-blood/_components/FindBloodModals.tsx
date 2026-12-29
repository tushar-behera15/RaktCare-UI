"use client";

import { AnimatePresence } from "framer-motion";
import { Building2, CheckCircle2, Clock, HeartHandshake, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AnimatedBloodDrop } from "@/components/animations/AnimatedBloodDrop";
import { BloodAvailabilityIndicator } from "@/components/animations/BloodAvailabilityIndicator";
import { BloodRequest, GroupedHospitalStock, HospitalData } from "./types";

interface FindBloodModalsProps {
    selectedHospitalStock: GroupedHospitalStock | null;
    onCloseHospitalStock: () => void;
    selectedHospital: HospitalData | null;
    onCloseHospital: () => void;
    selectedRequest: BloodRequest | null;
    onCloseRequest: () => void;
}

export function FindBloodModals({
    selectedHospitalStock,
    onCloseHospitalStock,
    selectedHospital,
    onCloseHospital,
    selectedRequest,
    onCloseRequest,
}: FindBloodModalsProps) {
    return (
        <>
            {/* Grouped Hospital Stock Detail Modal */}
            <AnimatePresence>
                {selectedHospitalStock && (
                    <Dialog open={!!selectedHospitalStock} onOpenChange={onCloseHospitalStock}>
                        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle className="text-lg font-bold flex items-center gap-2">
                                    <AnimatedBloodDrop size="sm" /> Hospital Blood Inventory
                                </DialogTitle>
                                <DialogDescription className="text-xs">
                                    Real-time blood stock across all available blood groups for this hospital.
                                </DialogDescription>
                            </DialogHeader>

                            {(() => {
                                const hosp = selectedHospitalStock.hospital;
                                return (
                                    <div className="space-y-4 py-2 text-xs">
                                        <div className="flex items-start justify-between gap-3 border-b pb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
                                                    <Building2 className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-1.5">
                                                        <h3 className="font-bold text-base">{hosp?.hospitalName || "Partner Hospital"}</h3>
                                                        {hosp?.isVerified && (
                                                            <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" aria-label="Verified Hospital" />
                                                        )}
                                                    </div>
                                                    <p className="text-muted-foreground flex items-center gap-1 mt-0.5">
                                                        <MapPin className="h-3 w-3" /> {[hosp?.city, hosp?.state].filter(Boolean).join(", ") || "Medical District"}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge variant="outline" className="font-bold text-[11px]">
                                                {selectedHospitalStock.totalAvailableUnits} Units Total
                                            </Badge>
                                        </div>

                                        <div className="space-y-2">
                                            <p className="font-semibold text-muted-foreground uppercase tracking-wider text-[11px]">
                                                Blood Group Availability ({selectedHospitalStock.stocks.length})
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {selectedHospitalStock.stocks.map((stock) => (
                                                    <div
                                                        key={stock._id}
                                                        className={`p-3 rounded-lg border flex items-center justify-between ${
                                                            stock.availableUnits > 0
                                                                ? "bg-emerald-500/5 border-emerald-500/25"
                                                                : "bg-muted/30 border-border"
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            <div
                                                                className={`flex h-10 w-10 items-center justify-center rounded-lg font-black text-sm ${
                                                                    stock.availableUnits > 0
                                                                        ? "bg-primary text-primary-foreground"
                                                                        : "bg-muted text-muted-foreground"
                                                                }`}
                                                            >
                                                                {stock.bloodGroup}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-foreground">{stock.availableUnits} Available</p>
                                                                <p className="text-[11px] text-muted-foreground">
                                                                    Reserved: {stock.reservedUnits || 0} · Total: {stock.totalUnits}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <BloodAvailabilityIndicator
                                                            units={stock.availableUnits}
                                                            className="text-[10px] px-2 py-0.5"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-3 rounded-lg bg-muted/40 border space-y-1.5">
                                            {hosp?.address && (
                                                <p className="font-bold text-foreground flex items-center gap-1.5">
                                                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" /> {hosp.address}
                                                </p>
                                            )}
                                            {hosp?.emergencyContact && (
                                                <p className="font-semibold text-foreground flex items-center gap-1.5">
                                                    <Phone className="h-3.5 w-3.5 text-primary shrink-0" /> Emergency: {hosp.emergencyContact}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}

                            <DialogFooter>
                                {selectedHospitalStock.hospital?.emergencyContact && (
                                    <Button
                                        className="w-full font-bold"
                                        onClick={() => (window.location.href = `tel:${selectedHospitalStock.hospital?.emergencyContact}`)}
                                    >
                                        <Phone className="mr-2 h-4 w-4" /> Call Hospital Now
                                    </Button>
                                )}
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </AnimatePresence>

            {/* Hospital Detail Modal */}
            <AnimatePresence>
                {selectedHospital && (
                    <Dialog open={!!selectedHospital} onOpenChange={onCloseHospital}>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="text-lg font-bold flex items-center gap-2">
                                    <Building2 className="h-5 w-5 text-primary" /> {selectedHospital.hospitalName}
                                </DialogTitle>
                                <DialogDescription className="text-xs">
                                    Hospital Partner Information & Emergency Contacts
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-3 py-2 text-xs">
                                <div className="p-3 rounded-lg bg-muted/40 border space-y-2">
                                    <p className="flex items-start gap-2">
                                        <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                        <span>
                                            {selectedHospital.address}, {selectedHospital.city}, {selectedHospital.state} -{" "}
                                            {selectedHospital.pincode}
                                        </span>
                                    </p>
                                    <p className="flex items-center gap-2 font-bold text-foreground">
                                        <Phone className="h-4 w-4 text-primary shrink-0" />
                                        Helpline: {selectedHospital.emergencyContact}
                                    </p>
                                </div>

                                {selectedHospital.openingTime && (
                                    <div className="p-3 rounded-lg border bg-card flex items-center justify-between">
                                        <span className="text-muted-foreground flex items-center gap-1.5">
                                            <Clock className="h-4 w-4 text-primary" /> Working Hours
                                        </span>
                                        <span className="font-bold">
                                            {selectedHospital.openingTime} - {selectedHospital.closingTime}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center gap-2 text-emerald-600 bg-emerald-500/10 p-2.5 rounded-lg text-xs font-semibold">
                                    <CheckCircle2 className="h-4 w-4 shrink-0" /> Official Partner Hospital Verified
                                </div>
                            </div>

                            <DialogFooter>
                                <Button
                                    className="w-full font-bold"
                                    onClick={() => (window.location.href = `tel:${selectedHospital.emergencyContact}`)}
                                >
                                    <Phone className="mr-2 h-4 w-4" /> Call Emergency Line
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </AnimatePresence>

            {/* Request Detail Modal */}
            <AnimatePresence>
                {selectedRequest && (
                    <Dialog open={!!selectedRequest} onOpenChange={onCloseRequest}>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="text-lg font-bold flex items-center gap-2">
                                    <HeartHandshake className="h-5 w-5 text-red-500" /> Patient Request Details
                                </DialogTitle>
                                <DialogDescription className="text-xs">Submitted emergency blood requirement call</DialogDescription>
                            </DialogHeader>

                            <div className="space-y-3 py-2 text-xs">
                                <div className="flex items-center gap-3 border-b pb-3">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-500 text-white font-black text-2xl">
                                        {selectedRequest.bloodGroup}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-base">{selectedRequest.reason}</h3>
                                        <p className="text-muted-foreground mt-0.5">
                                            Patient: {selectedRequest.recipientId?.patientName || "Anonymous Patient"}
                                        </p>
                                    </div>
                                </div>

                                <div className="p-3 rounded-lg bg-muted/40 border space-y-1.5">
                                    <p className="font-bold text-foreground">
                                        {selectedRequest.hospitalId?.hospitalName || selectedRequest.hospitalId?.name || "Hospital Partner"}
                                    </p>
                                    <p className="text-muted-foreground">{selectedRequest.hospitalId?.address || "Medical District"}</p>
                                    <p className="font-semibold text-foreground">
                                        Contact: {selectedRequest.hospitalId?.emergencyContact || selectedRequest.hospitalId?.contactNo || "Direct Line"}
                                    </p>
                                </div>
                            </div>

                            <DialogFooter>
                                {(selectedRequest.hospitalId?.emergencyContact || selectedRequest.hospitalId?.contactNo) && (
                                    <Button
                                        className="w-full font-bold"
                                        onClick={() =>
                                            (window.location.href = `tel:${
                                                selectedRequest.hospitalId?.emergencyContact || selectedRequest.hospitalId?.contactNo
                                            }`)
                                        }
                                    >
                                        <Phone className="mr-2 h-4 w-4" /> Call Hospital Emergency
                                    </Button>
                                )}
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </AnimatePresence>
        </>
    );
}
