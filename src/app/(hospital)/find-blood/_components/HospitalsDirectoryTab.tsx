"use client";

import { motion } from "framer-motion";
import { Building2, Clock, Hospital, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HospitalData } from "./types";

interface HospitalsDirectoryTabProps {
    hospitals: HospitalData[];
    onSelectHospital: (hospital: HospitalData) => void;
}

export function HospitalsDirectoryTab({ hospitals, onSelectHospital }: HospitalsDirectoryTabProps) {
    if (hospitals.length === 0) {
        return (
            <Card className="p-12 text-center border-dashed">
                <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-4 rounded-full bg-muted text-muted-foreground">
                        <Hospital className="h-8 w-8 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-bold">No Hospitals Found</h3>
                    <p className="text-xs text-muted-foreground max-w-md">
                        No registered blood bank hospitals match your search term.
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {hospitals.map((hosp, idx) => (
                <motion.div
                    key={hosp._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                >
                    <Card className="h-full flex flex-col justify-between border hover:border-primary/40 transition-all">
                        <CardContent className="p-5 space-y-4 flex-1">
                            <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5">
                                        <h3 className="font-bold text-sm text-foreground line-clamp-1">{hosp.hospitalName}</h3>
                                        {hosp.isVerified && (
                                            <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" aria-label="Verified Hospital" />
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <MapPin className="h-3 w-3 shrink-0" /> {hosp.city}, {hosp.state}
                                    </p>
                                </div>
                                <Badge variant="secondary" className="text-[10px] uppercase">
                                    Reg #{hosp.registrationNumber || "Verified"}
                                </Badge>
                            </div>

                            <div className="space-y-2 text-xs bg-muted/40 p-3 rounded-lg border">
                                <p className="flex items-start gap-1.5 text-muted-foreground">
                                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                    <span className="line-clamp-2">
                                        {hosp.address}, {hosp.city} - {hosp.pincode}
                                    </span>
                                </p>
                                {hosp.openingTime && (
                                    <p className="flex items-center gap-1.5 text-muted-foreground">
                                        <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                                        Hours: {hosp.openingTime} - {hosp.closingTime}
                                    </p>
                                )}
                                <p className="flex items-center gap-1.5 font-bold text-foreground pt-1 border-t">
                                    <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                                    Emergency: {hosp.emergencyContact}
                                </p>
                            </div>
                        </CardContent>

                        <div className="px-5 pb-5 pt-0 flex items-center gap-2">
                            <Button
                                size="sm"
                                className="flex-1 font-bold text-xs h-9"
                                onClick={() => (window.location.href = `tel:${hosp.emergencyContact}`)}
                            >
                                <Phone className="mr-1.5 h-3.5 w-3.5" /> Contact Emergency Line
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => onSelectHospital(hosp)} className="text-xs h-9">
                                Profile
                            </Button>
                        </div>
                    </Card>
                </motion.div>
            ))}
        </div>
    );
}
