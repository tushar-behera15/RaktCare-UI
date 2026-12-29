"use client";

import Link from "next/link";
import { Building2, CheckCircle2, Clock, Droplet, FileBadge, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RegisteredHospital } from "./types";

interface HospitalDetailsModalProps {
    hospital: RegisteredHospital | null;
    onClose: () => void;
}

export function HospitalDetailsModal({ hospital, onClose }: HospitalDetailsModalProps) {
    if (!hospital) return null;

    return (
        <Dialog open={!!hospital} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-primary shrink-0" />
                        <span className="truncate">{hospital.hospitalName}</span>
                        {hospital.isVerified && (
                            <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" aria-label="Verified Hospital" />
                        )}
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        Registered hospital details & emergency helpline for donors
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 py-2 text-xs">
                    <div className="p-3 rounded-lg bg-muted/40 border space-y-2">
                        <p className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                            <span>
                                {hospital.address}, {hospital.city}, {hospital.state} - {hospital.pincode}
                            </span>
                        </p>
                        <p className="flex items-center gap-2 font-bold text-foreground">
                            <Phone className="h-4 w-4 text-primary shrink-0" />
                            Emergency: {hospital.emergencyContact}
                        </p>
                    </div>

                    {hospital.openingTime && hospital.closingTime && (
                        <div className="p-3 rounded-lg border bg-card flex items-center justify-between">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                                <Clock className="h-4 w-4 text-primary" /> Working Hours
                            </span>
                            <span className="font-bold">
                                {hospital.openingTime} - {hospital.closingTime}
                            </span>
                        </div>
                    )}

                    {(hospital.registrationNumber || hospital.licenseNumber) && (
                        <div className="p-3 rounded-lg border bg-card space-y-1.5">
                            {hospital.registrationNumber && (
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground flex items-center gap-1.5">
                                        <FileBadge className="h-3.5 w-3.5 text-primary" /> Registration No.
                                    </span>
                                    <Badge variant="secondary" className="text-[11px]">
                                        {hospital.registrationNumber}
                                    </Badge>
                                </div>
                            )}
                            {hospital.licenseNumber && (
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">License No.</span>
                                    <span className="font-semibold">{hospital.licenseNumber}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {hospital.isVerified && (
                        <div className="flex items-center gap-2 text-emerald-600 bg-emerald-500/10 p-2.5 rounded-lg text-xs font-semibold">
                            <CheckCircle2 className="h-4 w-4 shrink-0" /> Official Partner Hospital Verified
                        </div>
                    )}
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Link href="/find-blood" className="w-full sm:w-auto">
                        <Button variant="outline" className="w-full font-semibold">
                            <Droplet className="mr-1.5 h-4 w-4 text-primary" /> Check Blood Stock
                        </Button>
                    </Link>
                    <Button
                        className="w-full sm:flex-1 font-bold"
                        onClick={() => (window.location.href = `tel:${hospital.emergencyContact}`)}
                    >
                        <Phone className="mr-2 h-4 w-4" /> Call Emergency Line
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
