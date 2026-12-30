"use client";

import Link from "next/link";
import { DropletIcon, Heart, Phone, Mail, MapPin } from "lucide-react";
import { useSession } from "@/providers/session-provider";

const getQuickLinks = (role?: string) => {
  if (role === "donor") {
    return [
      { label: "Home", href: "/" },
      { label: "Donate Blood", href: "/donate-blood" },
      { label: "Donation Centres", href: "/donation-center" },
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
    ];
  }

  if (role === "hospital") {
    return [
      { label: "Home", href: "/" },
      { label: "Find Blood", href: "/find-blood" },
      { label: "Blood Requests", href: "/blood-requests" },
      { label: "Find Donors", href: "/find-donors" },
      { label: "Hospital Network", href: "/hospitals" },
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
    ];
  }

  if (role === "admin") {
    return [
      { label: "Home", href: "/" },
      { label: "Hospital Network", href: "/hospitals" },
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
    ];
  }

  return [
    { label: "Home", href: "/" },
    { label: "Find Blood", href: "/find-blood" },
    { label: "Hospitals", href: "/hospitals" },
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
    { label: "Sign In", href: "/auth/login" },
  ];
};

export default function Footer() {
  const { user } = useSession();
  const quickLinks = getQuickLinks(user?.role);

  return (
    <footer className="bg-muted/40 border-t pt-10 pb-6 text-foreground">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                <DropletIcon className="h-4 w-4 fill-primary-foreground" />
              </div>
              <span className="font-extrabold text-lg text-foreground tracking-tight">
                Rakt Care
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Connecting blood donors, healthcare providers, and patients in
              real-time to save lives when every second counts.
            </p>
          </div>

          {/* Role-Based Quick Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Emergency & Support */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Emergency Contact
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>24/7 Helpline: 1800-123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>support@raktcare.org</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>Healthcare Technology Hub, India</span>
              </li>
            </ul>
          </div>

          {/* Blood Groups Guide */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Compatible Types
            </h4>
            <div className="grid grid-cols-4 gap-1.5 text-[11px] font-bold text-center">
              {["A+", "O+", "B+", "AB+", "A-", "O-", "B-", "AB-"].map(
                (group) => (
                  <span
                    key={group}
                    className="p-1.5 rounded bg-primary/10 text-primary border border-primary/20"
                  >
                    {group}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-2">
          <p>© {new Date().getFullYear()} RaktCare. All rights reserved.</p>
          <div className="flex items-center gap-1">
            Made with{" "}
            <Heart className="h-3 w-3 fill-primary text-primary inline" /> to
            save lives.
          </div>
        </div>
      </div>
    </footer>
  );
}
