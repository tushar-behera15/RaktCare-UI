"use client";

import { Droplet, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BLOOD_COMPONENTS, BLOOD_GROUPS } from "./types";

interface FindBloodHeroProps {
    cityQuery: string;
    onCityQueryChange: (value: string) => void;
    searchQuery: string;
    onSearchQueryChange: (value: string) => void;
    selectedGroup: string;
    onSelectGroup: (group: string) => void;
    selectedComponent: string;
    onSelectComponent: (component: string) => void;
    minUnits: string;
    onMinUnitsChange: (value: string) => void;
    availableOnly: boolean;
    onToggleAvailableOnly: () => void;
}

export function FindBloodHero({
    cityQuery,
    onCityQueryChange,
    searchQuery,
    onSearchQueryChange,
    selectedGroup,
    onSelectGroup,
    selectedComponent,
    onSelectComponent,
    minUnits,
    onMinUnitsChange,
    availableOnly,
    onToggleAvailableOnly,
}: FindBloodHeroProps) {
    return (
        <section className="relative border-b bg-gradient-to-b from-primary/10 via-background to-background py-10 md:py-14">
            <div className="container mx-auto px-4 max-w-6xl space-y-6">
                <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/20">
                        <Droplet className="h-4 w-4 fill-primary" /> Hospital Blood Network
                    </span>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight">
                        Find Available Blood & Hospitals
                    </h1>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        Search real-time blood inventory across partner hospitals and request hospital-to-hospital blood transfers.
                    </p>
                </div>

                <Card className="max-w-5xl mx-auto border shadow-lg bg-card/80 backdrop-blur-md p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div className="relative md:col-span-4">
                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="City, State, or Pincode..."
                                value={cityQuery}
                                onChange={(e) => onCityQueryChange(e.target.value)}
                                className="pl-10 h-10 text-xs"
                            />
                            {cityQuery && (
                                <button
                                    onClick={() => onCityQueryChange("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    aria-label="Clear location filter"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <div className="relative md:col-span-4">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search hospital name or address..."
                                value={searchQuery}
                                onChange={(e) => onSearchQueryChange(e.target.value)}
                                className="pl-10 h-10 text-xs"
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

                        <div className="md:col-span-2">
                            <select
                                value={selectedComponent}
                                onChange={(e) => onSelectComponent(e.target.value)}
                                aria-label="Blood component filter"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {BLOOD_COMPONENTS.map((comp) => (
                                    <option key={comp} value={comp}>
                                        {comp === "ALL" ? "All Components" : comp}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <Input
                                type="number"
                                min={0}
                                placeholder="Min Units"
                                value={minUnits}
                                onChange={(e) => onMinUnitsChange(e.target.value)}
                                className="h-10 text-xs"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t text-xs">
                        <div className="flex items-center gap-1.5 overflow-x-auto">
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

                        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium shrink-0">
                            <input
                                type="checkbox"
                                checked={availableOnly}
                                onChange={onToggleAvailableOnly}
                                className="rounded border-input accent-primary"
                            />
                            Available Stock Only
                        </label>
                    </div>
                </Card>
            </div>
        </section>
    );
}
