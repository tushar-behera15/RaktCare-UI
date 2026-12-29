"use client";

import Link from "next/link";
import { Building2, CalendarPlus, CheckCircle2, Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DonationCentre } from "./types";

interface DonationCenterModalProps {
    centre: DonationCentre | null;
    onClose: () => void;
}

export function DonationCenterModal({ centre, onClose }: DonationCenterModalProps) {
    if (!centre) return null;

    return (
        <Dialog open={!!centre} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-primary shrink-0" />
                        <span className="truncate">{centre.hospitalName}</span>
                        {centre.isVerified && (
                            <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" aria-label="Verified Centre" />
                        )}
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        Donation centre address, operating hours, and booking options
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 py-2 text-xs">
                    <div className="p-3 rounded-lg bg-muted/40 border space-y-2">
                        <p className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                            <span>
                                {centre.address}, {centre.city}, {centre.state} - {centre.pincode}
                            </span>
                        </p>
                        <p className="flex items-center gap-2 font-bold text-foreground">
                            <Phone className="h-4 w-4 text-primary shrink-0" />
                            Emergency: {centre.emergencyContact}
                        </p>
                    </div>

                    {centre.openingTime && centre.closingTime && (
                        <div className="p-3 rounded-lg border bg-card flex items-center justify-between">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                                <Clock className="h-4 w-4 text-primary" /> Working Hours
                            </span>
                            <span className="font-bold">
                                {centre.openingTime} - {centre.closingTime}
                            </span>
                        </div>
                    )}

                    {centre.isVerified && (
                        <div className="flex items-center gap-2 text-emerald-600 bg-emerald-500/10 p-2.5 rounded-lg text-xs font-semibold">
                            <CheckCircle2 className="h-4 w-4 shrink-0" /> Verified Blood Donation Centre
                        </div>
                    )}
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Button
                        variant="outline"
                        className="w-full sm:w-auto font-semibold"
                        onClick={() => (window.location.href = `tel:${centre.emergencyContact}`)}
                    >
                        <Phone className="mr-1.5 h-4 w-4" /> Call Centre
                    </Button>
                    <Link href={`/donate-blood?hospitalId=${centre._id}`} className="w-full sm:flex-1">
                        <Button className="w-full font-bold">
                            <CalendarPlus className="mr-1.5 h-4 w-4" /> Book Donation Here
                        </Button>
                    </Link>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
