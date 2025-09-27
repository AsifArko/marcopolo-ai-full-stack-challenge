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
import {
  DashboardLayout,
  BreadcrumbPage,
  ContentSection,
} from "@/components/layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  LoadingSpinner,
  LoadingSkeleton,
  PageLoading,
} from "@/components/layout/loading";
import {
  MessageSquare,
  Database,
  Zap,
  BarChart3,
  Users,
  Settings,
  Home,
  FileText,
  Bell,
  Search,
} from "lucide-react";

export default function LayoutTestPage() {
  return (
    <DashboardLayout>
      <BreadcrumbPage
        title="Layout & Navigation Test"
        description="Testing the complete layout system with all components"
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Test", href: "/layout-test" },
        ]}
      />

      {/* Layout Features Demo */}
      <ContentSection
        title="Layout Features"
        description="Demonstrating responsive layout and navigation"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
                <span>Responsive Design</span>
              </CardTitle>
              <CardDescription>
                Layout adapts to different screen sizes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Badge variant="success">Mobile</Badge>
                <Badge variant="success">Tablet</Badge>
                <Badge variant="success">Desktop</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Theme Support</span>
              </CardTitle>
              <CardDescription>Light, dark, and system themes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <ThemeToggle />
                <span className="text-sm text-muted-foreground">
                  Toggle theme
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Mobile Navigation</span>
              </CardTitle>
              <CardDescription>Collapsible sidebar for mobile</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="info">Hamburger Menu</Badge>
            </CardContent>
          </Card>
        </div>
      </ContentSection>

      {/* Navigation Demo */}
      <ContentSection
        title="Navigation System"
        description="Testing navigation components and routing"
      >
        <Tabs defaultValue="sidebar" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sidebar">Sidebar</TabsTrigger>
            <TabsTrigger value="breadcrumb">Breadcrumb</TabsTrigger>
            <TabsTrigger value="mobile">Mobile</TabsTrigger>
          </TabsList>

          <TabsContent value="sidebar" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Sidebar Navigation</CardTitle>
                <CardDescription>
                  Hierarchical navigation with expandable sections
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Home className="h-4 w-4" />
                    <span>Dashboard</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4" />
                    <span>Chat</span>
                    <Badge variant="secondary" size="sm">
                      New
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Zap className="h-4 w-4" />
                    <span>Campaigns</span>
                  </div>
                  <div className="ml-4 space-y-1">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <FileText className="h-3 w-3" />
                      <span>All Campaigns</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Zap className="h-3 w-3" />
                      <span>Create Campaign</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="breadcrumb" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Breadcrumb Navigation</CardTitle>
                <CardDescription>
                  Shows current location in the app hierarchy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Home className="h-4 w-4 mr-1" />
                    <span>Home</span>
                    <span>/</span>
                    <span>Dashboard</span>
                    <span>/</span>
                    <span className="text-foreground font-medium">
                      Layout Test
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mobile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Mobile Navigation</CardTitle>
                <CardDescription>
                  Responsive mobile menu with overlay
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Mobile Menu Button</span>
                    <Button variant="outline" size="sm">
                      <span className="sr-only">Menu</span>
                      <div className="space-y-1">
                        <div className="h-0.5 w-4 bg-current" />
                        <div className="h-0.5 w-4 bg-current" />
                        <div className="h-0.5 w-4 bg-current" />
                      </div>
                    </Button>
                  </div>
                  <Separator />
                  <div className="text-sm text-muted-foreground">
                    On mobile devices, the sidebar becomes an overlay that can
                    be toggled with the hamburger menu in the header.
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </ContentSection>

      {/* Loading States Demo */}
      <ContentSection
        title="Loading States"
        description="Various loading indicators and skeletons"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Loading Components</CardTitle>
              <CardDescription>
                Different types of loading indicators
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4">
                <LoadingSpinner size="sm" />
                <span className="text-sm">Small spinner</span>
              </div>
              <div className="flex items-center space-x-4">
                <LoadingSpinner size="md" />
                <span className="text-sm">Medium spinner</span>
              </div>
              <div className="flex items-center space-x-4">
                <LoadingSpinner size="lg" />
                <span className="text-sm">Large spinner</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Skeleton Loading</CardTitle>
              <CardDescription>
                Content placeholders while loading
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <LoadingSkeleton className="h-4 w-3/4" />
                <LoadingSkeleton className="h-4 w-1/2" />
                <LoadingSkeleton className="h-20 w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </ContentSection>

      {/* Layout Components Demo */}
      <ContentSection
        title="Layout Components"
        description="Testing all layout-related components"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Header Features</CardTitle>
              <CardDescription>
                Logo, user menu, notifications, and mobile menu
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground text-xs font-bold">
                      M
                    </span>
                  </div>
                  <span className="font-semibold">MarcoPolo</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="icon">
                    <Bell className="h-4 w-4" />
                  </Button>
                  <div className="h-6 w-6 rounded-full bg-muted" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content Areas</CardTitle>
              <CardDescription>
                Main content, sections, and containers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-sm font-medium">Main Content Area</div>
                <div className="h-20 bg-muted rounded flex items-center justify-center">
                  <span className="text-muted-foreground">
                    Content goes here
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </ContentSection>

      {/* Responsive Test */}
      <ContentSection
        title="Responsive Test"
        description="Test the layout on different screen sizes"
      >
        <Card>
          <CardHeader>
            <CardTitle>Screen Size Indicators</CardTitle>
            <CardDescription>
              Current breakpoint indicators for testing responsiveness
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              <Badge variant="default" className="sm:hidden">
                Mobile (default)
              </Badge>
              <Badge
                variant="secondary"
                className="hidden sm:inline-flex md:hidden"
              >
                Small (sm)
              </Badge>
              <Badge
                variant="outline"
                className="hidden md:inline-flex lg:hidden"
              >
                Medium (md)
              </Badge>
              <Badge
                variant="success"
                className="hidden lg:inline-flex xl:hidden"
              >
                Large (lg)
              </Badge>
              <Badge variant="info" className="hidden xl:inline-flex">
                Extra Large (xl)
              </Badge>
            </div>
          </CardContent>
        </Card>
      </ContentSection>
    </DashboardLayout>
  );
}
