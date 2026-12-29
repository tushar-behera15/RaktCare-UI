"use client";

import { motion } from "framer-motion";
import { Building2, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HospitalCard } from "./HospitalCard";
import { RegisteredHospital } from "./types";

interface HospitalsGridProps {
    loading: boolean;
    hospitals: RegisteredHospital[];
    onSelectHospital: (hospital: RegisteredHospital) => void;
    onResetFilters: () => void;
}

export function HospitalsGrid({
    loading,
    hospitals,
    onSelectHospital,
    onResetFilters,
}: HospitalsGridProps) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Loading registered hospitals...</p>
            </div>
        );
    }

    if (hospitals.length === 0) {
        return (
            <Card className="p-12 text-center border-dashed">
                <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-4 rounded-full bg-muted text-muted-foreground">
                        <Building2 className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold">No Hospitals Found</h3>
                    <p className="text-xs text-muted-foreground max-w-md">
                        No registered hospitals match your current search or location filters.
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
            {hospitals.map((hospital, idx) => (
                <motion.div
                    key={hospital._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                >
                    <HospitalCard hospital={hospital} onSelect={onSelectHospital} />
                </motion.div>
            ))}
        </div>
    );
}
