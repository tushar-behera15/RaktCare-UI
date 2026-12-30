"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState, LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";

interface NotificationItem {
    _id: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    isRead: boolean;
    createdAt: string;
}

export default function HospitalNotificationsPage() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadOnly, setUnreadOnly] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/hospital/notifications`, {
                withCredentials: true,
            });
            setNotifications(Array.isArray(res.data?.data) ? res.data.data : []);
        } catch {
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) void fetchNotifications();
        });
        return () => {
            active = false;
        };
    }, [fetchNotifications]);

    const handleMarkRead = async (id: string) => {
        try {
            await axios.patch(`${BASE_URL}/hospital/notifications/${id}/read`, {}, { withCredentials: true });
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
        } catch {
            toast.error("Failed to mark notification as read.");
        }
    };

    const handleMarkAll = async () => {
        try {
            await axios.patch(`${BASE_URL}/hospital/notifications/read-all`, {}, { withCredentials: true });
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            toast.success("All notifications marked as read.");
        } catch {
            toast.error("Failed to update notifications.");
        }
    };

    const list = unreadOnly ? notifications.filter((n) => !n.isRead) : notifications;

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Notifications"
                description="Stay updated on incoming transfer requests, donor responses, camps, and stock alerts."
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant={unreadOnly ? "default" : "outline"}
                            className="text-xs"
                            onClick={() => setUnreadOnly((p) => !p)}
                        >
                            Unread Only
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={() => void handleMarkAll()}>
                            <CheckCheck className="h-4 w-4" /> Mark All Read
                        </Button>
                    </div>
                }
            />

            {loading ? (
                <LoadingSkeleton rows={4} />
            ) : list.length === 0 ? (
                <EmptyState
                    icon={Bell}
                    title="No Notifications"
                    description="You are all caught up. Alerts for transfers, appointments, and stock will appear here."
                />
            ) : (
                <div className="space-y-3">
                    {list.map((n) => (
                        <Card key={n._id} className={n.isRead ? "opacity-75" : "border-primary/40 bg-primary/5"}>
                            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-bold">{n.title}</p>
                                        <Badge variant="outline" className="text-[10px] capitalize">
                                            {n.type.replace(/_/g, " ")}
                                        </Badge>
                                        {!n.isRead && <Badge className="text-[10px]">New</Badge>}
                                    </div>
                                    <p className="text-xs text-muted-foreground">{n.message}</p>
                                    <p className="text-[10px] text-muted-foreground">
                                        {new Date(n.createdAt).toLocaleString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {n.link && (
                                        <Link href={n.link}>
                                            <Button size="sm" variant="outline" className="h-8 text-xs">
                                                Open
                                            </Button>
                                        </Link>
                                    )}
                                    {!n.isRead && (
                                        <Button size="sm" className="h-8 text-xs" onClick={() => void handleMarkRead(n._id)}>
                                            Mark Read
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
