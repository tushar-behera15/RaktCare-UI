"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowsExchange,
  IconBell,
  IconCalendar,
  IconChartBar,
  IconClipboardHeart,
  IconDroplet,
  IconHeartHandshake,
  IconLayoutDashboard,
  IconSettings,
  IconStack2,
  IconTent,
  IconUser,
  IconUsersGroup,
} from "@tabler/icons-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { NavMain, NavGroup } from "./nav-main";

const navGroups: NavGroup[] = [
  {
    label: "General",
    items: [
      {
        title: "Overview",
        url: "/hospital/dashboard",
        icon: IconLayoutDashboard,
      },
      {
        title: "Notifications",
        url: "/hospital/dashboard/notifications",
        icon: IconBell,
      },
    ],
  },
  {
    label: "Inventory & Blood Exchange",
    items: [
      {
        title: "Blood Inventory",
        url: "/hospital/dashboard/blood-stock",
        icon: IconStack2,
      },
      {
        title: "My Blood Requests",
        url: "/hospital/dashboard/blood-requests",
        icon: IconHeartHandshake,
      },
      {
        title: "Blood Transfers",
        url: "/hospital/dashboard/blood-transfers",
        icon: IconArrowsExchange,
      },
    ],
  },
  {
    label: "Donation Management",
    items: [
      {
        title: "Donation Requests",
        url: "/hospital/dashboard/donation-requests",
        icon: IconClipboardHeart,
      },
      {
        title: "Donor Management",
        url: "/hospital/dashboard/donors",
        icon: IconUsersGroup,
      },
      {
        title: "Appointments",
        url: "/hospital/dashboard/appointments",
        icon: IconCalendar,
      },
      {
        title: "Donation Records",
        url: "/hospital/dashboard/donation-records",
        icon: IconDroplet,
      },
      {
        title: "Camp Management",
        url: "/hospital/dashboard/camps",
        icon: IconTent,
      },
      {
        title: "Patients",
        url: "/hospital/dashboard/patients",
        icon: IconUser,
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        title: "Reports & Analytics",
        url: "/hospital/dashboard/reports",
        icon: IconChartBar,
      },
      {
        title: "Profile & Settings",
        url: "/hospital/dashboard/settings",
        icon: IconSettings,
      },
    ],
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { setOpenMobile, isMobile } = useSidebar();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="data-[slot=sidebar-menu-button]:p-1.5!">
              <Link
                href="/"
                onClick={() => isMobile && setOpenMobile(false)}
                className="flex items-center gap-2"
              >
                <IconDroplet className="h-5 w-5 text-primary fill-primary" />
                <span className="text-base font-bold text-primary">
                  Rakt Care
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={navGroups} />
      </SidebarContent>
    </Sidebar>
  );
}
