"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
    Activity,
    AlertTriangle,
    ArrowsUpFromLine,
    Calendar,
    Droplets,
    HeartHandshake,
    Loader2,
    Plus,
    RefreshCw,
    ShieldAlert,
} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { BASE_URL } from "@/lib/api";
import { Appointment } from "@/lib/validators/Appointment";
import { BloodStock } from "@/types/BloodStock";

interface AuditLogItem {
    _id: string;
    action: string;
    details: string;
    createdAt: string;
}

interface TransferItem {
    _id: string;
    requestingHospitalId?: { _id?: string };
    status: string;
}

export default function HospitalDashboardPage() {
    const [hospitalName, setHospitalName] = useState("Hospital Dashboard");
    const [hospitalId, setHospitalId] = useState<string>("");
    const [stocks, setStocks] = useState<BloodStock[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [transfers, setTransfers] = useState<TransferItem[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOverview = useCallback(async () => {
        try {
            const [meRes, stockRes, appRes, trRes, logRes] = await Promise.allSettled([
                axios.get(`${BASE_URL}/hospital/settings/me`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/bloodstock/all`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/appointments/all`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/transfer-requests`, { withCredentials: true }),
                axios.get(`${BASE_URL}/hospital/audit-logs`, { withCredentials: true }),
            ]);

            if (meRes.status === "fulfilled" && meRes.value.data?.data?.hospital) {
                setHospitalName(meRes.value.data.data.hospital.hospitalName || "Hospital Dashboard");
                setHospitalId(meRes.value.data.data.hospital._id || "");
            }
            if (stockRes.status === "fulfilled" && Array.isArray(stockRes.value.data?.data)) {
                setStocks(stockRes.value.data.data);
            }
            if (appRes.status === "fulfilled" && Array.isArray(appRes.value.data?.data)) {
                setAppointments(appRes.value.data.data);
            }
            if (trRes.status === "fulfilled" && Array.isArray(trRes.value.data?.data)) {
                setTransfers(trRes.value.data.data);
            }
            if (logRes.status === "fulfilled" && Array.isArray(logRes.value.data?.data)) {
                setAuditLogs(logRes.value.data.data);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchOverview();
        });
        return () => {
            active = false;
        };
    }, [fetchOverview]);

    const metrics = useMemo(() => {
        const totalAvailable = stocks.reduce((s, x) => s + (x.availableUnits || 0), 0);
        const lowStockItems = stocks.filter((x) => x.availableUnits < 5);
        const pendingApps = appointments.filter((a) => a.status === "pending" || a.status === "approved");
        const openTransfers = transfers.filter((t) => t.status === "open" || t.status === "partially_fulfilled");
        const outgoingCount = openTransfers.filter((t) => t.requestingHospitalId?._id === hospitalId).length;
        const incomingCount = openTransfers.length - outgoingCount;

        const groupMap = new Map<string, { bloodGroup: string; available: number; reserved: number }>();
        for (const s of stocks) {
            const existing = groupMap.get(s.bloodGroup) || {
                bloodGroup: s.bloodGroup,
                available: 0,
                reserved: 0,
            };
            existing.available += s.availableUnits || 0;
            existing.reserved += s.reservedUnits || 0;
            groupMap.set(s.bloodGroup, existing);
        }

        return {
            totalAvailable,
            lowStockItems,
            upcomingApps: pendingApps.slice(0, 5),
            pendingAppsCount: pendingApps.length,
            outgoingCount,
            incomingCount,
            chartData: Array.from(groupMap.values()),
        };
    }, [stocks, appointments, transfers, hospitalId]);

    if (loading && stocks.length === 0 && appointments.length === 0) {
        return (
            <div className="flex flex-1 items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title={hospitalName}
                description="Overview of blood inventory, exchange requests, donor appointments, and audit activity."
                actions={
                    <>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setLoading(true);
                                void fetchOverview();
                            }}
                            disabled={loading}
                            className="gap-1.5"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
                        </Button>
                        <Link href="/hospital/dashboard/blood-requests">
                            <Button size="sm" className="gap-1.5">
                                <Plus className="h-3.5 w-3.5" /> New Blood Request
                            </Button>
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Available Blood Units"
                    value={metrics.totalAvailable}
                    subtitle={`${stocks.length} stock entries`}
                    icon={Droplets}
                    iconClassName="text-emerald-600"
                    iconBgClassName="bg-emerald-500/10"
                />
                <StatCard
                    title="Pending / Open Transfers"
                    value={metrics.incomingCount + metrics.outgoingCount}
                    subtitle={`${metrics.incomingCount} incoming · ${metrics.outgoingCount} outgoing`}
                    icon={ArrowsUpFromLine}
                    iconClassName="text-blue-600"
                    iconBgClassName="bg-blue-500/10"
                />
                <StatCard
                    title="Upcoming Appointments"
                    value={metrics.pendingAppsCount}
                    subtitle="Pending or approved donations"
                    icon={Calendar}
                    iconClassName="text-amber-600"
                    iconBgClassName="bg-amber-500/10"
                />
                <StatCard
                    title="Low Stock Alerts"
                    value={metrics.lowStockItems.length}
                    subtitle="Groups below 5 units"
                    icon={ShieldAlert}
                    iconClassName="text-red-600"
                    iconBgClassName="bg-red-500/10"
                />
            </div>

            {/* Quick Actions */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Link href="/hospital/dashboard/blood-stock" className="rounded-xl border bg-card p-4 hover:border-primary/40 transition-colors">
                    <p className="text-sm font-bold">Manage Blood Inventory</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Add units, components & batches</p>
                </Link>
                <Link href="/find-blood" className="rounded-xl border bg-card p-4 hover:border-primary/40 transition-colors">
                    <p className="text-sm font-bold">Find Network Blood</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Request transfers from partner hospitals</p>
                </Link>
                <Link href="/find-donors" className="rounded-xl border bg-card p-4 hover:border-primary/40 transition-colors">
                    <p className="text-sm font-bold">Invite Consented Donors</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Send privacy-safe donation invites</p>
                </Link>
                <Link href="/hospital/dashboard/camps" className="rounded-xl border bg-card p-4 hover:border-primary/40 transition-colors">
                    <p className="text-sm font-bold">Organize Blood Camp</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Schedule drives & track attendance</p>
                </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Blood Group Chart */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base font-bold">Blood Group-Wise Inventory</CardTitle>
                        <CardDescription className="text-xs">Available vs. reserved units across blood groups</CardDescription>
                    </CardHeader>
                    <CardContent className="h-72">
                        {metrics.chartData.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                                No inventory data available yet.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={metrics.chartData}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                                    <XAxis dataKey="bloodGroup" fontSize={12} />
                                    <YAxis fontSize={12} />
                                    <Tooltip />
                                    <Bar dataKey="available" name="Available" fill="#e11d48" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="reserved" name="Reserved" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* Low Stock Alerts */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base font-bold flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-500" /> Low Stock Alerts
                        </CardTitle>
                        <CardDescription className="text-xs">Immediate restock or transfer recommended</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                        {metrics.lowStockItems.length === 0 ? (
                            <p className="text-xs text-muted-foreground">All blood groups have healthy stock levels.</p>
                        ) : (
                            metrics.lowStockItems.slice(0, 6).map((item) => (
                                <div key={item._id} className="flex items-center justify-between rounded-lg border border-red-500/25 bg-red-500/5 p-2.5 text-xs">
                                    <span className="font-bold text-primary">{item.bloodGroup}</span>
                                    <Badge variant="outline" className="border-red-500/40 text-red-600 text-[10px]">
                                        {item.availableUnits} units left
                                    </Badge>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Upcoming Appointments */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <div>
                            <CardTitle className="text-base font-bold flex items-center gap-2">
                                <HeartHandshake className="h-4 w-4 text-primary" /> Upcoming Appointments
                            </CardTitle>
                            <CardDescription className="text-xs">Next scheduled donor arrivals</CardDescription>
                        </div>
                        <Link href="/hospital/dashboard/appointments">
                            <Button variant="ghost" size="sm" className="text-xs">View All</Button>
                        </Link>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                        {metrics.upcomingApps.length === 0 ? (
                            <p className="text-xs text-muted-foreground">No upcoming appointments.</p>
                        ) : (
                            metrics.upcomingApps.map((app) => (
                                <Link
                                    key={app._id}
                                    href={`/hospital/dashboard/appointments/${app._id}`}
                                    className="flex items-center justify-between rounded-lg border p-3 text-xs hover:bg-muted/40 transition-colors"
                                >
                                    <div>
                                        <p className="font-semibold">{app.donorId?.userId?.fullName || "Donor"}</p>
                                        <p className="text-muted-foreground">
                                            {new Date(app.appointmentDate).toLocaleString()} · {app.donorId?.userId?.bloodGroup || "N/A"}
                                        </p>
                                    </div>
                                    <Badge variant="outline" className="capitalize text-[10px]">{app.status}</Badge>
                                </Link>
                            ))
                        )}
                    </CardContent>
                </Card>

                {/* Recent Audit Activities */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base font-bold flex items-center gap-2">
                            <Activity className="h-4 w-4 text-blue-600" /> Recent Activity
                        </CardTitle>
                        <CardDescription className="text-xs">Latest inventory, transfer, and camp audit logs</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                        {auditLogs.length === 0 ? (
                            <p className="text-xs text-muted-foreground">No recent activities recorded yet.</p>
                        ) : (
                            auditLogs.slice(0, 6).map((log) => (
                                <div key={log._id} className="rounded-lg border p-2.5 text-xs space-y-0.5">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold">{log.action.replace(/_/g, " ")}</span>
                                        <span className="text-[10px] text-muted-foreground">
                                            {new Date(log.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-muted-foreground">{log.details}</p>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
