"use client";

import Link from "next/link";
import { Building2, CalendarPlus, Clock, Loader2, MapPin, Phone, RefreshCw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DonationCentre } from "./types";

interface DonationCenterGridProps {
    loading: boolean;
    centres: DonationCentre[];
    onSelectCentre: (centre: DonationCentre) => void;
    onResetFilters: () => void;
}

export function DonationCenterGrid({
    loading,
    centres,
    onSelectCentre,
    onResetFilters,
}: DonationCenterGridProps) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Loading donation centres...</p>
            </div>
        );
    }

    if (centres.length === 0) {
        return (
            <Card className="p-12 text-center border-dashed">
                <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-4 rounded-full bg-muted text-muted-foreground">
                        <Building2 className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold">No Donation Centres Found</h3>
                    <p className="text-xs text-muted-foreground max-w-md">
                        No registered donation centres match your current search or location filters.
                    </p>
                    <Button variant="outline" size="sm" onClick={onResetFilters}>
                        <RefreshCw className="mr-2 h-3.5 w-3.5" /> Reset Filters
                    </Button>
                </div>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {centres.map((centre) => (
                <Card
                    key={centre._id}
                    onClick={() => onSelectCentre(centre)}
                    className="h-full flex flex-col justify-between border hover:border-primary/40 hover:shadow-md transition-all cursor-pointer"
                >
                    <CardContent className="p-5 space-y-4 flex-1">
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-1.5">
                                    <h3 className="font-bold text-sm text-foreground line-clamp-1">
                                        {centre.hospitalName}
                                    </h3>
                                    {centre.isVerified && (
                                        <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" aria-label="Verified Centre" />
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <MapPin className="h-3 w-3 shrink-0" /> {centre.city}, {centre.state}
                                </p>
                            </div>
                            <Badge variant="secondary" className="text-[10px] uppercase shrink-0">
                                {centre.isVerified ? "Verified" : "Partner"}
                            </Badge>
                        </div>

                        <div className="space-y-2 text-xs bg-muted/40 p-3 rounded-lg border">
                            <p className="flex items-start gap-1.5 text-muted-foreground">
                                <Building2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                <span className="line-clamp-2">
                                    {centre.address}, {centre.city} - {centre.pincode}
                                </span>
                            </p>
                            {centre.openingTime && centre.closingTime && (
                                <p className="flex items-center gap-1.5 text-muted-foreground">
                                    <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                                    Hours: {centre.openingTime} - {centre.closingTime}
                                </p>
                            )}
                            <p className="flex items-center gap-1.5 font-bold text-foreground pt-1 border-t">
                                <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                                Helpline: {centre.emergencyContact}
                            </p>
                        </div>
                    </CardContent>

                    <div className="px-5 pb-5 pt-0 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <Link href={`/donate-blood?hospitalId=${centre._id}`} className="flex-1">
                            <Button size="sm" className="w-full font-bold text-xs h-9">
                                <CalendarPlus className="mr-1.5 h-3.5 w-3.5" /> Book Donation
                            </Button>
                        </Link>
                        <Button variant="outline" size="sm" onClick={() => onSelectCentre(centre)} className="text-xs h-9">
                            Details
                        </Button>
                    </div>
                </Card>
            ))}
        </div>
    );
}
