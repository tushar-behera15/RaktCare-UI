"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";

export default function HospitalSettingsPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [hospitalName, setHospitalName] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [pincode, setPincode] = useState("");
    const [emergencyContact, setEmergencyContact] = useState("");
    const [openingTime, setOpeningTime] = useState("");
    const [closingTime, setClosingTime] = useState("");

    const [lowStockThreshold, setLowStockThreshold] = useState("5");
    const [expiryAlertDays, setExpiryAlertDays] = useState("7");
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [transferAlerts, setTransferAlerts] = useState(true);
    const [appointmentReminders, setAppointmentReminders] = useState(true);

    const fetchSettings = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital/settings/me`, {
                withCredentials: true,
            });
            const hosp = res.data?.data?.hospital;
            const s = res.data?.data?.settings;
            if (hosp) {
                setHospitalName(hosp.hospitalName || "");
                setAddress(hosp.address || "");
                setCity(hosp.city || "");
                setState(hosp.state || "");
                setPincode(hosp.pincode || "");
                setEmergencyContact(hosp.emergencyContact || "");
                setOpeningTime(hosp.openingTime || "");
                setClosingTime(hosp.closingTime || "");
            }
            if (s) {
                setLowStockThreshold(String(s.lowStockThreshold ?? 5));
                setExpiryAlertDays(String(s.expiryAlertDays ?? 7));
                setEmailNotifications(Boolean(s.emailNotifications ?? true));
                setTransferAlerts(Boolean(s.transferAlerts ?? true));
                setAppointmentReminders(Boolean(s.appointmentReminders ?? true));
            }
        } catch {
            toast.error("Failed to load hospital settings.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchSettings();
        });
        return () => {
            active = false;
        };
    }, [fetchSettings]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSaving(true);
            await axios.put(
                `${BASE_URL}/hospital/settings/me`,
                {
                    hospitalName,
                    address,
                    city,
                    state,
                    pincode,
                    emergencyContact,
                    openingTime,
                    closingTime,
                    settings: {
                        lowStockThreshold: Number(lowStockThreshold),
                        expiryAlertDays: Number(expiryAlertDays),
                        emailNotifications,
                        transferAlerts,
                        appointmentReminders,
                    },
                },
                { withCredentials: true }
            );
            toast.success("Hospital profile & settings saved.");
        } catch {
            toast.error("Failed to save settings.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <LoadingSkeleton rows={4} />
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Hospital Profile & Settings"
                description="Manage institutional contact details, operating hours, inventory alert thresholds, and notification preferences."
            />

            <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base font-bold">Hospital Details & Hours</CardTitle>
                        <CardDescription className="text-xs">Public directory & emergency contact info</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Hospital Name</Label>
                            <Input value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} required />
                        </div>
                        <div className="space-y-1">
                            <Label>Address</Label>
                            <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                                <Label>City</Label>
                                <Input value={city} onChange={(e) => setCity(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label>State</Label>
                                <Input value={state} onChange={(e) => setState(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label>Pincode</Label>
                                <Input value={pincode} onChange={(e) => setPincode(e.target.value)} required />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                                <Label>Emergency Contact</Label>
                                <Input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label>Opening Time</Label>
                                <Input value={openingTime} onChange={(e) => setOpeningTime(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label>Closing Time</Label>
                                <Input value={closingTime} onChange={(e) => setClosingTime(e.target.value)} required />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="flex flex-col justify-between">
                    <CardHeader>
                        <CardTitle className="text-base font-bold">Inventory & Alert Preferences</CardTitle>
                        <CardDescription className="text-xs">Configure automated threshold and notification rules</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-xs flex-1">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Low Stock Threshold (Units)</Label>
                                <Input type="number" min={1} value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label>Expiry Alert Lead Time (Days)</Label>
                                <Input type="number" min={1} value={expiryAlertDays} onChange={(e) => setExpiryAlertDays(e.target.value)} />
                            </div>
                        </div>

                        <div className="space-y-2.5 pt-2 border-t">
                            <label className="flex items-center justify-between cursor-pointer">
                                <span>Email Notifications</span>
                                <input type="checkbox" checked={emailNotifications} onChange={(e) => setEmailNotifications(e.target.checked)} className="accent-primary" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer">
                                <span>Blood Transfer Alerts</span>
                                <input type="checkbox" checked={transferAlerts} onChange={(e) => setTransferAlerts(e.target.checked)} className="accent-primary" />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer">
                                <span>Appointment Reminders</span>
                                <input type="checkbox" checked={appointmentReminders} onChange={(e) => setAppointmentReminders(e.target.checked)} className="accent-primary" />
                            </label>
                        </div>

                        <Button type="submit" className="w-full gap-1.5" disabled={saving}>
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            Save Settings
                        </Button>
                    </CardContent>
                </Card>
            </form>
        </div>
    );
}
