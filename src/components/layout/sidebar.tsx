/**
 * PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
 * 
 * Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
 * 
 * This software is proprietary and confidential. It is provided solely for 
 * evaluation purposes in connection with a coding challenge/technical assessment.
 * 
 * RESTRICTIONS:
 * - NO COMMERCIAL USE
 * - NO COPYING, MODIFICATION, OR DISTRIBUTION
 * - NO DERIVATIVE WORKS
 * - NO REVERSE ENGINEERING
 * 
 * By accessing this file, you agree to be bound by the terms of the LICENSE file.
 * Any unauthorized use is strictly prohibited and may result in legal action.
 */


"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Home,
  MessageSquare,
  BarChart3,
  Settings,
  Users,
  FileText,
  Zap,
  Database,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  children?: NavItem[];
}

const navigationItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
  },
  {
    title: "Chat",
    href: "/chat",
    icon: MessageSquare,
    badge: "New",
    children: [
      {
        title: "Chat Assistant",
        href: "/chat",
        icon: MessageSquare,
      },
      {
        title: "Chat Test",
        href: "/chat-test",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "Data Sources",
    href: "/data-sources",
    icon: Database,
    children: [
      {
        title: "Data Sources",
        href: "/data-sources",
        icon: Database,
      },
      {
        title: "Data Sources Test",
        href: "/data-sources-test",
        icon: Database,
      },
    ],
  },
  {
    title: "Campaigns",
    href: "/campaigns",
    icon: Zap,
    children: [
      {
        title: "All Campaigns",
        href: "/campaigns",
        icon: FileText,
      },
      {
        title: "Create Campaign",
        href: "/campaigns/create",
        icon: Zap,
      },
      {
        title: "Templates",
        href: "/campaigns/templates",
        icon: FileText,
      },
    ],
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    children: [
      {
        title: "Overview",
        href: "/analytics",
        icon: BarChart3,
      },
      {
        title: "Campaign Performance",
        href: "/analytics/campaigns",
        icon: BarChart3,
      },
      {
        title: "User Insights",
        href: "/analytics/users",
        icon: Users,
      },
    ],
  },
  {
    title: "Team",
    href: "/team",
    icon: Users,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  const toggleExpanded = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname?.startsWith(href) || false;
  };

  const renderNavItem = (item: NavItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.title);
    const isItemActive = isActive(item.href);

    return (
      <div key={item.title}>
        <div className="flex items-center">
          {hasChildren ? (
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start font-normal",
                level > 0 && "ml-4",
                isItemActive && "bg-accent text-accent-foreground"
              )}
              onClick={() => toggleExpanded(item.title)}
            >
              <item.icon className="mr-2 h-4 w-4" />
              <span className="flex-1 text-left">{item.title}</span>
              {item.badge && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {item.badge}
                </Badge>
              )}
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          ) : (
            <Link href={item.href} onClick={onClose}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start font-normal",
                  level > 0 && "ml-4",
                  isItemActive && "bg-accent text-accent-foreground"
                )}
              >
                <item.icon className="mr-2 h-4 w-4" />
                <span className="flex-1 text-left">{item.title}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {item.badge}
                  </Badge>
                )}
              </Button>
            </Link>
          )}
        </div>

        {/* Render children if expanded */}
        {hasChildren && isExpanded && (
          <div className="ml-4 mt-1 space-y-1">
            {item.children?.map((child) => renderNavItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r bg-background transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "md:translate-x-0"
      )}
    >
      <div className="flex h-full flex-col">
        {/* Navigation */}
        <nav className="flex-1 space-y-2 p-4">
          {navigationItems.map((item) => renderNavItem(item))}
        </nav>

        {/* Footer */}
        <div className="border-t p-4">
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">
              MarcoPolo v1.0.0
            </div>
            <div className="text-xs text-muted-foreground">
              © 2024 MarcoPolo. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
