export interface RegisteredHospital {
    _id: string;
    hospitalName: string;
    registrationNumber?: string;
    licenseNumber?: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    emergencyContact: string;
    openingTime?: string;
    closingTime?: string;
    isVerified?: boolean;
    createdAt?: string;
}
