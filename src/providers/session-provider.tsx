"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { BASE_URL } from "@/lib/api";

export interface SessionUser {
    id?: string;
    userId?: string;
    email: string;
    role: "donor" | "hospital" | "admin" | string;
    fullName?: string;
}

interface SessionContextType {
    user: SessionUser | null;
    loading: boolean;
    refreshSession: () => Promise<void>;
    logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<SessionUser | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshSession = useCallback(async () => {
        try {
            const res = await axios.get(`${BASE_URL}/auth/me`, {
                withCredentials: true,
            });
            setUser(res.data?.user ?? null);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) {
                void refreshSession();
            }
        });
        return () => {
            active = false;
        };
    }, [refreshSession]);

    const logout = useCallback(async () => {
        try {
            await axios.get(`${BASE_URL}/auth/logout`, {
                withCredentials: true,
            });
            setUser(null);
            toast.success("Logged out successfully");
        } catch (err) {
            const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
            toast.error(message || "Failed to logout");
        }
    }, []);

    return (
        <SessionContext.Provider value={{ user, loading, refreshSession, logout }}>
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const ctx = useContext(SessionContext);
    if (!ctx) {
        throw new Error("useSession must be used inside SessionProvider");
    }
    return ctx;
}
