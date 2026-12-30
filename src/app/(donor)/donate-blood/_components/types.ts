export interface DonorMeUser {
    userId?: string;
    email: string;
    role: string;
    fullName?: string;
    bloodGroup?: string;
}

export interface DonorProfileData {
    weight?: number;
    hemoglobin?: number;
    diseases?: string[];
    donationCount?: number;
    isAvailableForDonation?: boolean;
    medicalScreeningStatus?: "pending" | "cleared" | "deferred";
    lastDonationDate?: string | null;
}

export interface HospitalOption {
    _id: string;
    hospitalName: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    emergencyContact: string;
    openingTime?: string;
    closingTime?: string;
    isVerified?: boolean;
}

export interface ActiveBloodRequest {
    _id: string;
    bloodGroup: string;
    unitsRequired: number;
    urgency: string;
    status: string;
    reason: string;
    requiredDate: string;
    hospitalId?: {
        _id: string;
        hospitalName?: string;
        name?: string;
        city?: string;
        emergencyContact?: string;
    };
}

export interface DonorAppointmentItem {
    _id: string;
    hospitalId?: {
        _id?: string;
        hospitalName?: string;
        name?: string;
        address?: string;
    };
    appointmentDate: string;
    status: "pending" | "approved" | "rejected" | "completed" | "cancelled";
    screeningPassed?: boolean;
    testedSafe?: boolean;
    remarks?: string;
}

export interface DonorInvitationItem {
    _id: string;
    bloodGroup: string;
    message: string;
    preferredDate?: string;
    status: "pending" | "accepted" | "declined" | "completed";
    hospitalId?: {
        _id: string;
        hospitalName?: string;
        city?: string;
        state?: string;
        address?: string;
        isVerified?: boolean;
    };
}

export interface OpenDonationCampaign {
    _id: string;
    title: string;
    bloodGroup: string;
    targetDonors: number;
    registeredDonors: string[];
    urgency: string;
    location: string;
    scheduleDate: string;
    description?: string;
    hospitalId?: {
        _id: string;
        hospitalName?: string;
        city?: string;
    };
}
