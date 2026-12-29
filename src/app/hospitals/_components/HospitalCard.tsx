"use client";

import { Building2, Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RegisteredHospital } from "./types";

interface HospitalCardProps {
    hospital: RegisteredHospital;
    onSelect: (hospital: RegisteredHospital) => void;
}

export function HospitalCard({ hospital, onSelect }: HospitalCardProps) {
    return (
        <Card
            onClick={() => onSelect(hospital)}
            className="h-full flex flex-col justify-between border hover:border-primary/40 hover:shadow-md transition-all cursor-pointer"
        >
            <CardContent className="p-5 space-y-4 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
                            <Building2 className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5">
                                <h3 className="font-bold text-sm text-foreground line-clamp-1">
                                    {hospital.hospitalName}
                                </h3>
                                {hospital.isVerified && (
                                    <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" aria-label="Verified Hospital" />
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span className="truncate">
                                    {hospital.city}, {hospital.state}
                                </span>
                            </p>
                        </div>
                    </div>

                    <Badge variant="secondary" className="text-[10px] uppercase shrink-0">
                        {hospital.isVerified ? "Verified" : "Partner"}
                    </Badge>
                </div>

                <div className="space-y-2 text-xs bg-muted/40 p-3 rounded-lg border">
                    <p className="flex items-start gap-1.5 text-muted-foreground">
                        <Building2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                            {hospital.address}, {hospital.city} - {hospital.pincode}
                        </span>
                    </p>
                    {hospital.openingTime && hospital.closingTime && (
                        <p className="flex items-center gap-1.5 text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                            Hours: {hospital.openingTime} - {hospital.closingTime}
                        </p>
                    )}
                    <p className="flex items-center gap-1.5 font-bold text-foreground pt-1 border-t">
                        <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                        Emergency: {hospital.emergencyContact}
                    </p>
                </div>
            </CardContent>

            <div className="px-5 pb-5 pt-0 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <Button
                    size="sm"
                    className="flex-1 font-bold text-xs h-9"
                    onClick={() => (window.location.href = `tel:${hospital.emergencyContact}`)}
                >
                    <Phone className="mr-1.5 h-3.5 w-3.5" /> Call Hospital
                </Button>
                <Button variant="outline" size="sm" onClick={() => onSelect(hospital)} className="text-xs h-9">
                    Details
                </Button>
            </div>
        </Card>
    );
}
