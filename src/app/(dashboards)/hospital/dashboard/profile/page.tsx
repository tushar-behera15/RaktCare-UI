"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import { LoadingSkeleton } from "@/components/shared/EmptyState";
import { BASE_URL } from "@/lib/api";
import HospitalOverview from "../../_components/profile/HospitalOverview";
import ProfileHeader from "../../_components/profile/ProfileHeader";
import HospitalInfoCard from "../../_components/profile/HospitalInfoCard";
import AddressCard from "../../_components/profile/AdressCard";
import WorkingHoursCard from "../../_components/profile/WorkingHoursCard";
import AccountInfoCard from "../../_components/profile/AccountInfoCard";

interface User {
    userId: string;
    email: string;
    role: string;
    createdAt: string;
}

interface Hospital {
    hospitalName: string;
    registrationNumber: string;
    licenseNumber: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    emergencyContact: string;
    openingTime: string;
    closingTime: string;
    isVerified: boolean;
}

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [hospital, setHospital] = useState<Hospital | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getMe = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/auth/me`, {
                    withCredentials: true,
                });
                setUser(res.data.user);
                setHospital(res.data.hospital);
            } catch (err) {
                const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
                toast.error(msg || "Failed to load profile.");
            } finally {
                setLoading(false);
            }
        };
        void getMe();
    }, []);

    if (loading) {
        return (
            <div className="p-4 md:p-6">
                <LoadingSkeleton variant="profile" />
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <ProfileHeader onEdit={() => router.push("/hospital/dashboard/settings")} />

            {user && hospital && (
                <>
                    <HospitalOverview user={user} hospital={hospital} />

                    <div className="grid gap-6 lg:grid-cols-2">
                        <HospitalInfoCard hospital={hospital} />
                        <AddressCard hospital={hospital} />
                        <WorkingHoursCard hospital={hospital} />
                        <AccountInfoCard user={user} />
                    </div>
                </>
            )}
        </div>
    );
}
