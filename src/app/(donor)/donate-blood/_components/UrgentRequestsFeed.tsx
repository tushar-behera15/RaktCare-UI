"use client";

import { Building2, Calendar, Droplet, HeartHandshake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ActiveBloodRequest } from "./types";

interface UrgentRequestsFeedProps {
    requests: ActiveBloodRequest[];
    donorBloodGroup?: string;
    onSelectHospital: (hospitalId: string) => void;
}

export function UrgentRequestsFeed({
    requests,
    donorBloodGroup,
    onSelectHospital,
}: UrgentRequestsFeedProps) {
    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                    <HeartHandshake className="h-4 w-4 text-red-500" /> Active Blood Requests
                </CardTitle>
                <CardDescription className="text-xs">
                    Select an urgent hospital call to pre-fill your donation appointment.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
                {requests.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                        No pending blood requests at the moment.
                    </div>
                ) : (
                    requests.slice(0, 5).map((req) => {
                        const isMatch = donorBloodGroup && req.bloodGroup === donorBloodGroup;
                        const hospId = req.hospitalId?._id;
                        const hospName = req.hospitalId?.hospitalName || req.hospitalId?.name || "Partner Hospital";

                        return (
                            <div
                                key={req._id}
                                className={`rounded-xl border p-3.5 space-y-2.5 ${
                                    isMatch ? "border-primary/40 bg-primary/5" : "bg-card"
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-red-600 font-black text-sm border border-red-500/20 shrink-0">
                                            {req.bloodGroup}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold line-clamp-1">{req.reason}</p>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Building2 className="h-3 w-3 shrink-0" /> {hospName}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <Badge variant="outline" className="text-[10px] uppercase border-red-500/40 text-red-600">
                                            {req.urgency}
                                        </Badge>
                                        {isMatch && (
                                            <Badge className="text-[10px]">Matches You</Badge>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t">
                                    <span className="flex items-center gap-1 font-medium text-foreground">
                                        <Droplet className="h-3 w-3 text-primary" /> {req.unitsRequired} unit(s) needed
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" /> {new Date(req.requiredDate).toLocaleDateString()}
                                    </span>
                                </div>

                                {hospId && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full text-xs h-8"
                                        onClick={() => onSelectHospital(hospId)}
                                    >
                                        Donate at This Hospital
                                    </Button>
                                )}
                            </div>
                        );
                    })
                )}
            </CardContent>
        </Card>
    );
}
