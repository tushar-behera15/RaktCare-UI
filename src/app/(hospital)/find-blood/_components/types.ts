export interface HospitalData {
    _id: string;
    hospitalName: string;
    name?: string;
    registrationNumber?: string;
    licenseNumber?: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    emergencyContact: string;
    contactNo?: string;
    openingTime?: string;
    closingTime?: string;
    isVerified?: boolean;
}

export interface BloodStockItem {
    _id: string;
    hospitalId: HospitalData | string;
    bloodGroup: string;
    component?: string;
    availableUnits: number;
    reservedUnits: number;
    totalUnits: number;
    lastUpdated?: string;
}

export interface GroupedHospitalStock {
    hospitalKey: string;
    hospital: HospitalData | null;
    stocks: BloodStockItem[];
    totalAvailableUnits: number;
    totalManagedUnits: number;
    latestUpdatedAt?: string;
}

export interface BloodRequest {
    _id: string;
    bloodGroup: string;
    unitsRequired: number;
    urgency: string;
    status: string;
    reason: string;
    requiredDate: string;
    remarks?: string;
    createdAt?: string;
    hospitalId?: HospitalData;
    recipientId?: {
        _id: string;
        patientName?: string;
        bloodGroup?: string;
        contactNo?: string;
    };
}

export const BLOOD_GROUPS = ["ALL", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const BLOOD_GROUP_ORDER = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const BLOOD_COMPONENTS = ["ALL", "Whole Blood", "PRBC", "FFP", "Platelets", "Cryoprecipitate"] as const;
