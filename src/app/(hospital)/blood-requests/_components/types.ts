export interface TransferHospitalSummary {
    _id: string;
    hospitalName: string;
    city?: string;
    state?: string;
    emergencyContact?: string;
    isVerified?: boolean;
}

export interface TransferOffer {
    _id: string;
    offeringHospitalId?: TransferHospitalSummary;
    unitsOffered: number;
    status: "pending" | "approved" | "completed" | "rejected";
    remarks?: string;
    createdAt?: string;
    completedAt?: string;
}

export interface BloodTransferRequest {
    _id: string;
    requestingHospitalId?: TransferHospitalSummary;
    targetHospitalId?: TransferHospitalSummary | null;
    bloodGroup: string;
    component: string;
    unitsRequired: number;
    unitsFulfilled: number;
    urgency: "low" | "medium" | "high" | "critical";
    reason: string;
    requiredDate: string;
    status: "open" | "partially_fulfilled" | "fulfilled" | "cancelled";
    offers: TransferOffer[];
    createdAt?: string;
}

export interface DonationCampaign {
    _id: string;
    hospitalId?: TransferHospitalSummary & { address?: string };
    title: string;
    bloodGroup: string;
    targetDonors: number;
    registeredDonors: string[];
    urgency: "low" | "medium" | "high" | "critical";
    location: string;
    scheduleDate: string;
    description?: string;
    status: "open" | "closed" | "completed";
}

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const BLOOD_COMPONENTS = ["Whole Blood", "PRBC", "FFP", "Platelets", "Cryoprecipitate"] as const;
