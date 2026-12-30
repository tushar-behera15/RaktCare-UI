export interface PrivacySafeDonor {
    _id: string;
    displayName: string;
    bloodGroup: string;
    city: string;
    state: string;
    isAvailableForDonation: boolean;
    preliminaryEligible: boolean;
    medicalScreeningStatus: "pending" | "cleared" | "deferred";
    donationCount: number;
    lastDonationDate: string | null;
}

export interface SentInvitationItem {
    _id: string;
    bloodGroup: string;
    message: string;
    preferredDate?: string;
    status: "pending" | "accepted" | "declined" | "completed";
    donorDisplayName: string;
    donorCity: string;
}
