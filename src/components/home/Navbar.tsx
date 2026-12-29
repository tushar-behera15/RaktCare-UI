"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
    Menu,
    DropletIcon,
    UserPlus,
    Home,
    Search,
    Building2,
    LogOut,
    LayoutDashboard,
    HeartHandshake,
    Shield,
    ChevronRight,
    ChevronDown,
    User as UserIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/providers/session-provider";

const getNavLinks = (role?: string) => {
    const commonLinks = [{ name: "Home", href: "/", icon: Home }];

    if (role === "donor") {
        return [
            ...commonLinks,
            { name: "Donate Blood", href: "/donate-blood", icon: HeartHandshake },
            { name: "Donation Centres", href: "/donation-center", icon: Building2 },
        ];
    }

    if (role === "hospital") {
        return [
            ...commonLinks,
            { name: "Find Blood", href: "/find-blood", icon: Search },
            { name: "Blood Requests", href: "/blood-requests", icon: HeartHandshake },
            { name: "Hospital Network", href: "/hospitals", icon: Building2 },
        ];
    }

    if (role === "admin") {
        return [
            ...commonLinks,
            { name: "Find Blood", href: "/find-blood", icon: Search },
            { name: "Hospital Network", href: "/hospitals", icon: Building2 },
        ];
    }

    return [
        ...commonLinks,
        { name: "Find Blood", href: "/find-blood", icon: Search },
        { name: "Hospitals", href: "/hospitals", icon: Building2 },
    ];
};

const getDashboardPath = (role?: string) => {
    switch (role) {
        case "hospital":
            return "/hospital/dashboard";
        case "admin":
            return "/admin/dashboard";
        case "donor":
        default:
            return "/donor/dashboard";
    }
};

const getProfilePath = (role?: string) => {
    switch (role) {
        case "hospital":
            return "/hospital/dashboard/profile";
        case "admin":
            return "/admin/dashboard/profile";
        case "donor":
        default:
            return "/donor/dashboard/profile";
    }
};

const getRoleBadge = (role?: string) => {
    switch (role) {
        case "hospital":
            return (
                <Badge
                    variant="outline"
                    className="border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400 capitalize text-[11px] gap-1 px-2"
                >
                    <Building2 className="h-3 w-3" /> Hospital
                </Badge>
            );
        case "admin":
            return (
                <Badge
                    variant="outline"
                    className="border-purple-500/40 bg-purple-500/10 text-purple-600 dark:text-purple-400 capitalize text-[11px] gap-1 px-2"
                >
                    <Shield className="h-3 w-3" /> Admin
                </Badge>
            );
        case "donor":
            return (
                <Badge
                    variant="outline"
                    className="border-primary/40 bg-primary/10 text-primary capitalize text-[11px] gap-1 px-2"
                >
                    <DropletIcon className="h-3 w-3 fill-primary" /> Donor
                </Badge>
            );
        default:
            return null;
    }
};

export default function Navbar() {
    const { user, loading, logout } = useSession();
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();

    const navLinks = getNavLinks(user?.role);

    const handleLogout = async () => {
        await logout();
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                {/* Logo */}
                <Link
                    href="/"
                    className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                        <DropletIcon className="h-5 w-5 fill-primary-foreground" />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight leading-none text-foreground">
                            Rakt Care
                        </h1>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                            Blood Management System
                        </p>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-6 lg:flex">
                    {navLinks.map((item) => {
                        const active = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`text-sm font-medium transition-colors hover:text-primary ${
                                    active
                                        ? "text-primary font-semibold"
                                        : "text-muted-foreground"
                                }`}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Desktop User Actions */}
                <div className="hidden items-center gap-3 lg:flex">
                    {loading ? (
                        <div className="h-9 w-36 rounded-lg bg-muted animate-pulse" />
                    ) : user ? (
                        <div className="flex items-center gap-2.5">
                            <Link href={getDashboardPath(user.role)}>
                                <Button size="sm" className="gap-1.5">
                                    <LayoutDashboard className="h-3.5 w-3.5" />
                                    Dashboard
                                </Button>
                            </Link>

                            <DropdownMenu>
                                <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg border bg-muted/50 px-3 py-1.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                    {getRoleBadge(user.role)}
                                    <span
                                        className="text-xs font-medium text-foreground truncate max-w-[130px]"
                                        title={user.email}
                                    >
                                        {user.fullName || user.email.split("@")[0]}
                                    </span>
                                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                </DropdownMenuTrigger>

                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuGroup>
                                        <DropdownMenuLabel className="font-normal">
                                            <div className="flex flex-col space-y-1">
                                                <p className="text-xs font-semibold text-foreground truncate">
                                                    {user.fullName || "Account"}
                                                </p>
                                                <p className="text-[11px] text-muted-foreground truncate">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </DropdownMenuLabel>
                                    </DropdownMenuGroup>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem>
                                        <Link
                                            href={getDashboardPath(user.role)}
                                            className="flex w-full items-center gap-2"
                                        >
                                            <LayoutDashboard className="h-3.5 w-3.5" />
                                            <span>Dashboard</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                        <Link
                                            href={getProfilePath(user.role)}
                                            className="flex w-full items-center gap-2"
                                        >
                                            <UserIcon className="h-3.5 w-3.5" />
                                            <span>Profile</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        variant="destructive"
                                        onClick={() => void handleLogout()}
                                        className="cursor-pointer"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                        <span>Logout</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link href="/auth/login">
                                <Button variant="ghost" size="sm">
                                    Login
                                </Button>
                            </Link>

                            <Link href="/auth/signup">
                                <Button size="sm" className="flex items-center gap-2">
                                    <UserPlus className="h-4 w-4" />
                                    Become Donor
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Trigger */}
                <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                    <SheetTrigger
                        aria-label="Open navigation menu"
                        className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-input bg-background text-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                    >
                        <Menu className="h-5 w-5" />
                    </SheetTrigger>

                    <SheetContent
                        side="right"
                        className="w-[85vw] max-w-xs sm:w-80 p-0 flex flex-col h-dvh bg-background text-foreground border-l shadow-2xl"
                    >
                        {/* Mobile Header */}
                        <div className="border-b p-4 flex items-center justify-between bg-background">
                            <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                                    <DropletIcon className="h-5 w-5 fill-primary-foreground" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold leading-none">Rakt Care</h2>
                                    <p className="text-[11px] text-muted-foreground mt-0.5">Blood Management System</p>
                                </div>
                            </Link>
                        </div>

                        {/* Mobile User Identity Bar */}
                        {user && (
                            <div className="bg-muted/40 p-3.5 mx-4 mt-4 rounded-xl border flex items-center justify-between gap-2">
                                <div className="min-w-0 space-y-1">
                                    <p className="text-xs font-semibold text-foreground truncate">
                                        {user.fullName || user.email}
                                    </p>
                                    {getRoleBadge(user.role)}
                                </div>
                            </div>
                        )}

                        {/* Mobile Dynamic Nav Links */}
                        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                                Navigation
                            </p>
                            {navLinks.map((item) => {
                                const Icon = item.icon;
                                const active = pathname === item.href;

                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                                            active
                                                ? "bg-primary text-primary-foreground shadow-xs"
                                                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon className="h-4 w-4 shrink-0" />
                                            <span>{item.name}</span>
                                        </div>
                                        <ChevronRight className="h-3.5 w-3.5 opacity-60 shrink-0" />
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Mobile Footer Actions */}
                        <div className="border-t p-4 bg-muted/20">
                            {user ? (
                                <div className="flex flex-col gap-2">
                                    <Link href={getDashboardPath(user.role)} onClick={() => setMobileOpen(false)} className="w-full">
                                        <Button className="w-full flex items-center justify-center gap-2">
                                            <LayoutDashboard className="h-4 w-4 shrink-0" />
                                            <span>Go to Dashboard</span>
                                        </Button>
                                    </Link>
                                    <Link href={getProfilePath(user.role)} onClick={() => setMobileOpen(false)} className="w-full">
                                        <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                                            <UserIcon className="h-4 w-4 shrink-0" />
                                            <span>Profile</span>
                                        </Button>
                                    </Link>
                                    <Button
                                        variant="outline"
                                        className="w-full flex items-center justify-center gap-2 text-destructive border-destructive/20 hover:bg-destructive/10"
                                        onClick={() => {
                                            setMobileOpen(false);
                                            void handleLogout();
                                        }}
                                    >
                                        <LogOut className="h-4 w-4 shrink-0" />
                                        <span>Logout</span>
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="w-full">
                                        <Button variant="outline" className="w-full">
                                            Login
                                        </Button>
                                    </Link>
                                    <Link href="/auth/signup" onClick={() => setMobileOpen(false)} className="w-full">
                                        <Button className="w-full flex items-center justify-center gap-2">
                                            <UserPlus className="h-4 w-4 shrink-0" />
                                            <span>Become Donor</span>
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    );
}
