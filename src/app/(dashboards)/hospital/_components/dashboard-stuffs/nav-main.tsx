"use client";

import { type Icon } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";

export interface NavGroup {
    label: string;
    items: {
        title: string;
        url: string;
        icon?: Icon;
    }[];
}

export function NavMain({ groups }: { groups: NavGroup[] }) {
    const { setOpenMobile, isMobile } = useSidebar();
    const pathname = usePathname();

    return (
        <>
            {groups.map((group) => (
                <SidebarGroup key={group.label}>
                    <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {group.items.map((item) => {
                                const IconComponent = item.icon;
                                const isActive =
                                    item.url === "/hospital/dashboard"
                                        ? pathname === item.url
                                        : pathname?.startsWith(item.url);

                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <Link
                                            href={item.url}
                                            onClick={() => isMobile && setOpenMobile(false)}
                                        >
                                            <SidebarMenuButton
                                                tooltip={item.title}
                                                isActive={isActive}
                                            >
                                                {IconComponent && <IconComponent className="size-4" />}
                                                <span>{item.title}</span>
                                            </SidebarMenuButton>
                                        </Link>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            ))}
        </>
    );
}
