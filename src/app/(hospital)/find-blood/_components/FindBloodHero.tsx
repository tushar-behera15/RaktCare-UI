"use client";

import { Droplet, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BLOOD_GROUPS } from "./types";

interface FindBloodHeroProps {
    cityQuery: string;
    onCityQueryChange: (value: string) => void;
    searchQuery: string;
    onSearchQueryChange: (value: string) => void;
    selectedGroup: string;
    onSelectGroup: (group: string) => void;
}

export function FindBloodHero({
    cityQuery,
    onCityQueryChange,
    searchQuery,
    onSearchQueryChange,
    selectedGroup,
    onSelectGroup,
}: FindBloodHeroProps) {
    return (
        <section className="relative border-b bg-gradient-to-b from-primary/10 via-background to-background py-10 md:py-14">
            <div className="container mx-auto px-4 max-w-6xl space-y-6">
                <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/20">
                        <Droplet className="h-4 w-4 fill-primary" /> Live Blood Finder Network
                    </span>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight">
                        Find Available Blood & Hospitals
                    </h1>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        Search real-time blood stock across partner hospital blood banks and active emergency patient calls.
                    </p>
                </div>

                <Card className="max-w-4xl mx-auto border shadow-lg bg-card/80 backdrop-blur-md p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="relative md:col-span-4">
                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="City or State (e.g., Delhi, Mumbai)..."
                                value={cityQuery}
                                onChange={(e) => onCityQueryChange(e.target.value)}
                                className="pl-10 h-11 text-xs"
                            />
                            {cityQuery && (
                                <button
                                    onClick={() => onCityQueryChange("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    aria-label="Clear city filter"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <div className="relative md:col-span-8">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search hospital name, address, or patient condition..."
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

                    <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t text-xs">
                        <span className="font-semibold text-muted-foreground shrink-0 mr-1 flex items-center gap-1">
                            <SlidersHorizontal className="h-3.5 w-3.5" /> Group:
                        </span>
                        {BLOOD_GROUPS.map((group) => (
                            <button
                                key={group}
                                onClick={() => onSelectGroup(group)}
                                className={`px-3 py-1 rounded-full text-xs font-bold transition-all shrink-0 border ${
                                    selectedGroup === group
                                        ? "bg-primary text-primary-foreground border-primary shadow-xs scale-105"
                                        : "bg-card text-foreground border-border hover:border-primary/40"
                                }`}
                            >
                                {group}
                            </button>
                        ))}
                    </div>
                </Card>
            </div>
        </section>
    );
}
