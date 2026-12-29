"use client";

import { Building2, MapPin, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface DonationCenterHeroProps {
    searchQuery: string;
    onSearchQueryChange: (value: string) => void;
    locationQuery: string;
    onLocationQueryChange: (value: string) => void;
    verifiedOnly: boolean;
    onToggleVerifiedOnly: () => void;
    totalCentres: number;
    verifiedCount: number;
    loading: boolean;
    onRefresh: () => void;
}

export function DonationCenterHero({
    searchQuery,
    onSearchQueryChange,
    locationQuery,
    onLocationQueryChange,
    verifiedOnly,
    onToggleVerifiedOnly,
    totalCentres,
    verifiedCount,
    loading,
    onRefresh,
}: DonationCenterHeroProps) {
    return (
        <section className="border-b bg-gradient-to-b from-primary/10 via-background to-background py-10 md:py-14">
            <div className="container mx-auto px-4 max-w-6xl space-y-6">
                <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/20">
                        <Building2 className="h-4 w-4" /> Blood Donation Centres
                    </span>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight">
                        Find a Donation Centre Near You
                    </h1>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        Browse registered partner hospital blood banks, check operating hours, and book your next donation slot.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    <Badge variant="outline" className="px-3 py-1 bg-card font-semibold">
                        {totalCentres} Donation Centres
                    </Badge>
                    <Badge variant="outline" className="px-3 py-1 bg-card font-semibold text-blue-600 border-blue-500/30">
                        <ShieldCheck className="h-3.5 w-3.5 mr-1" /> {verifiedCount} Verified
                    </Badge>
                </div>

                <Card className="max-w-4xl mx-auto border shadow-lg bg-card/80 backdrop-blur-md p-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="relative md:col-span-4">
                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="City, State, or Pincode..."
                                value={locationQuery}
                                onChange={(e) => onLocationQueryChange(e.target.value)}
                                className="pl-10 h-11 text-xs"
                            />
                            {locationQuery && (
                                <button
                                    onClick={() => onLocationQueryChange("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    aria-label="Clear location filter"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <div className="relative md:col-span-8">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search centre name or address..."
                                value={searchQuery}
                                onChange={(e) => onSearchQueryChange(e.target.value)}
                                className="pl-10 h-11 text-xs"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => onSearchQueryChange("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    aria-label="Clear search query"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                        <Button
                            type="button"
                            variant={verifiedOnly ? "default" : "outline"}
                            size="sm"
                            onClick={onToggleVerifiedOnly}
                            className="text-xs gap-1.5 h-8"
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            {verifiedOnly ? "Showing Verified Only" : "Verified Centres Only"}
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onRefresh}
                            disabled={loading}
                            className="text-xs gap-1.5 h-8"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                    </div>
                </Card>
            </div>
        </section>
    );
}
