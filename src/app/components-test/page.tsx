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
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function ComponentTestPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">UI Components Test Page</h1>
          <p className="text-muted-foreground">
            Testing all custom UI components with their variants
          </p>
        </div>

        {/* Button Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Button Variants</CardTitle>
            <CardDescription>
              Testing different button styles and sizes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <Button variant="default">Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
              <Button variant="success">Success</Button>
              <Button variant="warning">Warning</Button>
              <Button variant="info">Info</Button>
              <Button variant="gradient">Gradient</Button>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="lg">Large</Button>
              <Button size="xl">Extra Large</Button>
            </div>
          </CardContent>
        </Card>

        {/* Card Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Card Variants</CardTitle>
            <CardDescription>
              Testing different card styles and padding options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card variant="default" padding="sm">
                <CardHeader>
                  <CardTitle>Default Card</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>This is a default card with small padding.</p>
                </CardContent>
              </Card>

              <Card variant="elevated" padding="default">
                <CardHeader>
                  <CardTitle>Elevated Card</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>This card has elevated shadow.</p>
                </CardContent>
              </Card>

              <Card variant="outlined" padding="lg">
                <CardHeader>
                  <CardTitle>Outlined Card</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>This card has a thick border.</p>
                </CardContent>
              </Card>

              <Card variant="filled" padding="default">
                <CardHeader>
                  <CardTitle>Filled Card</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>This card has a filled background.</p>
                </CardContent>
              </Card>

              <Card variant="gradient" padding="default">
                <CardHeader>
                  <CardTitle>Gradient Card</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>This card has a gradient background.</p>
                </CardContent>
              </Card>

              <Card variant="flat" padding="none">
                <CardHeader>
                  <CardTitle>Flat Card</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>This card has no shadow or border.</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Input Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Input Variants</CardTitle>
            <CardDescription>
              Testing different input styles and sizes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Default Input</label>
                <Input placeholder="Enter text..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Filled Input</label>
                <Input variant="filled" placeholder="Enter text..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Outlined Input</label>
                <Input variant="outlined" placeholder="Enter text..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Ghost Input</label>
                <Input variant="ghost" placeholder="Enter text..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Success Input</label>
                <Input variant="success" placeholder="Enter text..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Error Input</label>
                <Input variant="error" placeholder="Enter text..." />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Input Sizes</label>
              <div className="space-y-2">
                <Input size="sm" placeholder="Small input" />
                <Input size="default" placeholder="Default input" />
                <Input size="lg" placeholder="Large input" />
                <Input size="xl" placeholder="Extra large input" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Badge Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Badge Variants</CardTitle>
            <CardDescription>
              Testing different badge styles and sizes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="destructive">Destructive</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="muted">Muted</Badge>
              <Badge variant="gradient">Gradient</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge size="sm">Small</Badge>
              <Badge size="default">Default</Badge>
              <Badge size="lg">Large</Badge>
              <Badge size="xl">Extra Large</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Avatar Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Avatar Variants</CardTitle>
            <CardDescription>
              Testing different avatar styles and sizes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <Avatar size="sm">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>SM</AvatarFallback>
              </Avatar>
              <Avatar size="default">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>MD</AvatarFallback>
              </Avatar>
              <Avatar size="lg">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>LG</AvatarFallback>
              </Avatar>
              <Avatar size="xl">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>XL</AvatarFallback>
              </Avatar>
              <Avatar size="2xl">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>2XL</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex flex-wrap gap-4">
              <Avatar variant="ring">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>R</AvatarFallback>
              </Avatar>
              <Avatar variant="ring-primary">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>RP</AvatarFallback>
              </Avatar>
              <Avatar variant="square">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>SQ</AvatarFallback>
              </Avatar>
              <Avatar variant="circle">
                <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                <AvatarFallback>CR</AvatarFallback>
              </Avatar>
            </div>
          </CardContent>
        </Card>

        {/* Separator Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Separator Variants</CardTitle>
            <CardDescription>
              Testing different separator styles and orientations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">
                  Horizontal Separators
                </p>
                <div className="space-y-2">
                  <div>Content above</div>
                  <Separator variant="default" />
                  <div>Content below</div>
                  <Separator variant="thick" />
                  <div>Content below thick</div>
                  <Separator variant="thin" />
                  <div>Content below thin</div>
                  <Separator variant="dashed" />
                  <div>Content below dashed</div>
                  <Separator variant="dotted" />
                  <div>Content below dotted</div>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Vertical Separators</p>
                <div className="flex items-center space-x-2">
                  <div>Left</div>
                  <Separator orientation="vertical" className="h-4" />
                  <div>Center</div>
                  <Separator
                    orientation="vertical"
                    variant="thick"
                    className="h-4"
                  />
                  <div>Right</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Tabs Variants</CardTitle>
            <CardDescription>
              Testing different tab styles and layouts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm font-medium mb-2">Default Tabs</p>
              <Tabs defaultValue="tab1" className="w-full">
                <TabsList>
                  <TabsTrigger value="tab1">Tab 1</TabsTrigger>
                  <TabsTrigger value="tab2">Tab 2</TabsTrigger>
                  <TabsTrigger value="tab3">Tab 3</TabsTrigger>
                </TabsList>
                <TabsContent value="tab1" className="mt-4">
                  <p>Content for tab 1</p>
                </TabsContent>
                <TabsContent value="tab2" className="mt-4">
                  <p>Content for tab 2</p>
                </TabsContent>
                <TabsContent value="tab3" className="mt-4">
                  <p>Content for tab 3</p>
                </TabsContent>
              </Tabs>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Pills Tabs</p>
              <Tabs defaultValue="tab1" className="w-full">
                <TabsList variant="pills">
                  <TabsTrigger variant="pills" value="tab1">
                    Tab 1
                  </TabsTrigger>
                  <TabsTrigger variant="pills" value="tab2">
                    Tab 2
                  </TabsTrigger>
                  <TabsTrigger variant="pills" value="tab3">
                    Tab 3
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="tab1" className="mt-4">
                  <p>Content for pills tab 1</p>
                </TabsContent>
                <TabsContent value="tab2" className="mt-4">
                  <p>Content for pills tab 2</p>
                </TabsContent>
                <TabsContent value="tab3" className="mt-4">
                  <p>Content for pills tab 3</p>
                </TabsContent>
              </Tabs>
            </div>
          </CardContent>
        </Card>

        {/* Dialog Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Dialog Variants</CardTitle>
            <CardDescription>
              Testing different dialog sizes and styles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <Dialog>
                <DialogTrigger asChild>
                  <Button>Small Dialog</Button>
                </DialogTrigger>
                <DialogContent size="sm">
                  <DialogHeader>
                    <DialogTitle>Small Dialog</DialogTitle>
                    <DialogDescription>
                      This is a small dialog with limited width.
                    </DialogDescription>
                  </DialogHeader>
                  <p>Content for small dialog</p>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button>Default Dialog</Button>
                </DialogTrigger>
                <DialogContent size="default">
                  <DialogHeader>
                    <DialogTitle>Default Dialog</DialogTitle>
                    <DialogDescription>
                      This is a default sized dialog.
                    </DialogDescription>
                  </DialogHeader>
                  <p>Content for default dialog</p>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button>Large Dialog</Button>
                </DialogTrigger>
                <DialogContent size="lg">
                  <DialogHeader>
                    <DialogTitle>Large Dialog</DialogTitle>
                    <DialogDescription>
                      This is a large dialog with more width.
                    </DialogDescription>
                  </DialogHeader>
                  <p>Content for large dialog</p>
                </DialogContent>
              </Dialog>

              <Dialog>
                <DialogTrigger asChild>
                  <Button>Full Dialog</Button>
                </DialogTrigger>
                <DialogContent size="full">
                  <DialogHeader>
                    <DialogTitle>Full Dialog</DialogTitle>
                    <DialogDescription>
                      This dialog takes up most of the screen.
                    </DialogDescription>
                  </DialogHeader>
                  <p>Content for full dialog</p>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
