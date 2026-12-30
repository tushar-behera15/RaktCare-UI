"use client";

import { motion } from "framer-motion";
import { Building2, Clock, Droplet, Loader2, MapPin, Phone, RefreshCw, Send, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BloodAvailabilityIndicator } from "@/components/animations/BloodAvailabilityIndicator";
import { GroupedHospitalStock } from "./types";

interface HospitalStockTabProps {
    loading: boolean;
    groupedStock: GroupedHospitalStock[];
    selectedGroup: string;
    isHospitalUser: boolean;
    onResetFilters: () => void;
    onSelectHospitalStock: (group: GroupedHospitalStock) => void;
    onRequestBlood: (group: GroupedHospitalStock) => void;
}

export function HospitalStockTab({
    loading,
    groupedStock,
    selectedGroup,
    isHospitalUser,
    onResetFilters,
    onSelectHospitalStock,
    onRequestBlood,
}: HospitalStockTabProps) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Searching hospital blood stock database...</p>
            </div>
        );
    }

    if (groupedStock.length === 0) {
        return (
            <Card className="p-12 text-center border-dashed">
                <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-4 rounded-full bg-muted text-muted-foreground">
                        <Droplet className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold">No Blood Stock Found</h3>
                    <p className="text-xs text-muted-foreground max-w-md">
                        No hospital stock matches{" "}
                        {selectedGroup !== "ALL" ? `blood group "${selectedGroup}"` : "your current filter criteria"}.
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
            {groupedStock.map((group, idx) => {
                const hosp = group.hospital;
                const hospName = hosp?.hospitalName || "Partner Hospital";
                const locationLabel = [hosp?.city, hosp?.state, hosp?.pincode].filter(Boolean).join(", ");
                const phone = hosp?.emergencyContact || "Helpline Available";
                const availableGroupCount = group.stocks.filter((s) => s.availableUnits > 0).length;

                return (
                    <motion.div
                        key={group.hospitalKey}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                    >
                        <Card
                            onClick={() => onSelectHospitalStock(group)}
                            className="h-full flex flex-col justify-between border hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md hover:shadow-rose-500/10 transition-all duration-300 cursor-pointer"
                        >
                            <CardContent className="p-5 space-y-4 flex-1">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-xs shrink-0">
                                            <Building2 className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-1.5">
                                                <h3 className="font-bold text-sm text-foreground line-clamp-1">{hospName}</h3>
                                                {hosp?.isVerified && (
                                                    <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" aria-label="Verified Hospital" />
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                                <MapPin className="h-3 w-3 shrink-0" /> {locationLabel || "Medical District"}
                                            </p>
                                        </div>
                                    </div>

                                    <BloodAvailabilityIndicator
                                        units={group.totalAvailableUnits}
                                        label={group.totalAvailableUnits > 0 ? "In Stock" : "Out of Stock"}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-center text-xs bg-muted/40 p-3 rounded-lg border">
                                    <div className="p-2 rounded bg-card border">
                                        <p className="text-[10px] text-muted-foreground">Available Units</p>
                                        <p className="text-lg font-black text-primary">{group.totalAvailableUnits} Units</p>
                                    </div>
                                    <div className="p-2 rounded bg-card border">
                                        <p className="text-[10px] text-muted-foreground">Stock Entries</p>
                                        <p className="text-sm font-bold text-foreground">
                                            {availableGroupCount} / {group.stocks.length} Active
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {group.stocks.map((stock) => (
                                        <Badge
                                            key={stock._id}
                                            variant="outline"
                                            className={`text-[11px] font-bold px-2 py-0.5 ${
                                                stock.availableUnits > 0
                                                    ? "bg-primary/10 text-primary border-primary/25"
                                                    : "bg-muted text-muted-foreground border-border"
                                            }`}
                                        >
                                            {stock.bloodGroup}
                                            {stock.component && stock.component !== "Whole Blood" ? ` (${stock.component})` : ""}:{" "}
                                            {stock.availableUnits}
                                        </Badge>
                                    ))}
                                </div>

                                <div className="space-y-1.5 text-xs text-muted-foreground">
                                    {group.latestUpdatedAt && (
                                        <p className="flex items-center gap-1.5">
                                            <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                                            Updated: {new Date(group.latestUpdatedAt).toLocaleString()}
                                        </p>
                                    )}
                                    <p className="flex items-center gap-1.5 font-semibold text-foreground">
                                        <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                                        Contact: {phone}
                                    </p>
                                </div>
                            </CardContent>

                            <div className="px-5 pb-5 pt-0 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                {isHospitalUser ? (
                                    <Button
                                        size="sm"
                                        className="flex-1 font-bold text-xs h-9"
                                        onClick={() => onRequestBlood(group)}
                                        disabled={group.totalAvailableUnits === 0}
                                    >
                                        <Send className="mr-1.5 h-3.5 w-3.5" /> Request Blood
                                    </Button>
                                ) : (
                                    hosp?.emergencyContact && (
                                        <Button
                                            size="sm"
                                            className="flex-1 font-bold text-xs h-9"
                                            onClick={() => (window.location.href = `tel:${hosp.emergencyContact}`)}
                                        >
                                            <Phone className="mr-1.5 h-3.5 w-3.5" /> Call Hospital
                                        </Button>
                                    )
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onSelectHospitalStock(group)}
                                    className="text-xs h-9 flex-1"
                                >
                                    View Details
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                );
            })}
        </div>
    );
}
