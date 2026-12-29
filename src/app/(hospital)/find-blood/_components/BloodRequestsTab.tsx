"use client";

import { motion } from "framer-motion";
import { Building2, Calendar, Droplet, FileText, HeartHandshake, Share2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BloodRequest } from "./types";

interface BloodRequestsTabProps {
    requests: BloodRequest[];
    onSelectRequest: (req: BloodRequest) => void;
    onShare: (title: string, details: string) => void;
}

export function BloodRequestsTab({ requests, onSelectRequest, onShare }: BloodRequestsTabProps) {
    if (requests.length === 0) {
        return (
            <Card className="p-12 text-center border-dashed">
                <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-4 rounded-full bg-muted text-muted-foreground">
                        <FileText className="h-8 w-8 text-red-500" />
                    </div>
                    <h3 className="text-lg font-bold">No Emergency Calls</h3>
                    <p className="text-xs text-muted-foreground max-w-md">
                        No active patient requests found matching your filter criteria.
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {requests.map((req, idx) => {
                const hospName = req.hospitalId?.hospitalName || req.hospitalId?.name || "Hospital Partner";
                const patient = req.recipientId?.patientName || "Patient";
                const contact = req.hospitalId?.emergencyContact || req.hospitalId?.contactNo || "Direct Line";

                return (
                    <motion.div
                        key={req._id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: idx * 0.04 }}
                    >
                        <Card className="h-full flex flex-col justify-between border hover:border-primary/40 transition-all">
                            <CardContent className="p-5 space-y-4 flex-1">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-600 font-black text-xl border border-red-500/20">
                                            {req.bloodGroup}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm text-foreground line-clamp-1">{req.reason}</h3>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                                <User className="h-3 w-3" /> {patient}
                                            </p>
                                        </div>
                                    </div>

                                    <Badge variant="outline" className="border-red-500/50 bg-red-500/10 text-red-600 font-bold uppercase text-[11px]">
                                        {req.urgency}
                                    </Badge>
                                </div>

                                <div className="space-y-2 text-xs bg-muted/40 p-3 rounded-lg border">
                                    <div className="flex items-start gap-2 font-semibold text-foreground">
                                        <Building2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                                        <span className="line-clamp-1">{hospName}</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-1 border-t text-muted-foreground text-[11px]">
                                        <span className="font-bold text-foreground flex items-center gap-1">
                                            <Droplet className="h-3 w-3 text-primary" /> {req.unitsRequired} Unit(s) Needed
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" /> {new Date(req.requiredDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>

                            <div className="px-5 pb-5 pt-0 flex items-center gap-2">
                                <Button size="sm" className="flex-1 font-bold text-xs h-9" onClick={() => onSelectRequest(req)}>
                                    <HeartHandshake className="mr-1.5 h-3.5 w-3.5" /> View & Donate
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-9 w-9 text-muted-foreground"
                                    onClick={() => onShare(`Urgent ${req.bloodGroup} Request`, `Needed at ${hospName}. Contact: ${contact}`)}
                                    aria-label="Share blood request"
                                >
                                    <Share2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                );
            })}
        </div>
    );
}
