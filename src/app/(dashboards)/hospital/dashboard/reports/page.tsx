"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { ArrowsUpFromLine, ChartBar, Download, Droplets, HeartHandshake, Tent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";

interface ReportSummary {
    stocks: Array<{ bloodGroup: string; component?: string; availableUnits: number; reservedUnits: number; totalUnits: number }>;
    transfersCount: number;
    fulfilledTransfers: number;
    appointmentsCount: number;
    completedDonations: number;
    campsCount: number;
    campDonorsTotal: number;
}

export default function HospitalReportsPage() {
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [summary, setSummary] = useState<ReportSummary | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchReport = useCallback(async () => {
        try {
            const params: Record<string, string> = {};
            if (fromDate) params.from = fromDate;
            if (toDate) params.to = toDate;

            const res = await axios.get(`${BASE_URL}/hospital/reports/summary`, {
                params,
                withCredentials: true,
            });
            setSummary(res.data?.data ?? null);
        } catch {
            setSummary(null);
        } finally {
            setLoading(false);
        }
    }, [fromDate, toDate]);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchReport();
        });
        return () => {
            active = false;
        };
    }, [fetchReport]);

    const handleExportCsv = () => {
        if (!summary) return;
        const rows = [
            ["Blood Group", "Component", "Available Units", "Reserved Units", "Total Units"],
            ...summary.stocks.map((s) => [
                s.bloodGroup,
                s.component || "Whole Blood",
                String(s.availableUnits),
                String(s.reservedUnits),
                String(s.totalUnits),
            ]),
        ];
        const csv = rows.map((r) => r.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `raktcare-inventory-report-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Reports & Analytics"
                description="Analyze blood inventory, transfer fulfillment, donation outcomes, and camp performance."
                actions={
                    <Button size="sm" variant="outline" onClick={handleExportCsv} disabled={!summary} className="gap-1.5">
                        <Download className="h-4 w-4" /> Export CSV
                    </Button>
                }
            />

            <Card className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
                    <div className="space-y-1">
                        <Label>From Date</Label>
                        <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label>To Date</Label>
                        <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                    </div>
                    <Button
                        size="sm"
                        onClick={() => {
                            setLoading(true);
                            void fetchReport();
                        }}
                    >
                        Apply Date Range
                    </Button>
                </div>
            </Card>

            {loading || !summary ? (
                <LoadingSkeleton rows={3} />
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Completed Donations"
                            value={summary.completedDonations}
                            subtitle={`of ${summary.appointmentsCount} appointments`}
                            icon={HeartHandshake}
                        />
                        <StatCard
                            title="Fulfilled Transfers"
                            value={summary.fulfilledTransfers}
                            subtitle={`of ${summary.transfersCount} transfer requests`}
                            icon={ArrowsUpFromLine}
                        />
                        <StatCard
                            title="Blood Camps"
                            value={summary.campsCount}
                            subtitle={`${summary.campDonorsTotal} donor registrations`}
                            icon={Tent}
                        />
                        <StatCard
                            title="Inventory Entries"
                            value={summary.stocks.length}
                            subtitle="Blood group & component records"
                            icon={Droplets}
                        />
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base font-bold flex items-center gap-2">
                                <ChartBar className="h-4 w-4 text-primary" /> Blood Group & Component Stock Breakdown
                            </CardTitle>
                            <CardDescription className="text-xs">Live snapshot of hospital inventory</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs">
                                    <thead>
                                        <tr className="border-b text-left text-muted-foreground">
                                            <th className="py-2 pr-4">Blood Group</th>
                                            <th className="py-2 pr-4">Component</th>
                                            <th className="py-2 pr-4">Available</th>
                                            <th className="py-2 pr-4">Reserved</th>
                                            <th className="py-2">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {summary.stocks.map((s, idx) => (
                                            <tr key={idx} className="border-b last:border-0">
                                                <td className="py-2.5 pr-4 font-bold text-primary">{s.bloodGroup}</td>
                                                <td className="py-2.5 pr-4">{s.component || "Whole Blood"}</td>
                                                <td className="py-2.5 pr-4">{s.availableUnits}</td>
                                                <td className="py-2.5 pr-4">{s.reservedUnits}</td>
                                                <td className="py-2.5 font-semibold">{s.totalUnits}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
