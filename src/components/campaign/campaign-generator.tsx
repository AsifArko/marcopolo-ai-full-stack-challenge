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

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CampaignGenerationResponse, CampaignTemplate } from "@/types/campaign";

interface CampaignGeneratorProps {
  onCampaignGenerated?: (response: CampaignGenerationResponse) => void;
}

export function CampaignGenerator({
  onCampaignGenerated,
}: CampaignGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<CampaignTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [activeTab, setActiveTab] = useState("prompt");

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/campaigns/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          templateId: selectedTemplate || undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (onCampaignGenerated) {
          onCampaignGenerated(data);
        }
        setPrompt(""); // Clear prompt after successful generation
      } else {
        console.error("Failed to generate campaign");
      }
    } catch (error) {
      console.error("Error generating campaign:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const response = await fetch("/api/campaigns/templates");
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates);
      }
    } catch (error) {
      console.error("Error loading templates:", error);
    }
  };

  React.useEffect(() => {
    loadTemplates();
  }, []);

  const examplePrompts = [
    "Create a holiday email campaign for my e-commerce store selling handmade jewelry",
    "Generate a social media campaign to promote our new fitness app launch",
    "Design a retargeting campaign for users who abandoned their cart",
    "Create a multi-channel campaign for Black Friday sales",
    "Generate a content marketing campaign for our SaaS product",
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Generate Marketing Campaign</CardTitle>
          <CardDescription>
            Use AI to create comprehensive marketing campaigns based on your
            requirements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="prompt">Custom Prompt</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
            </TabsList>

            <TabsContent value="prompt" className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Describe your campaign requirements
                </label>
                <textarea
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={4}
                  placeholder="Describe what kind of campaign you want to create. Be specific about your goals, target audience, budget, and channels..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Example prompts:
                </label>
                <div className="space-y-2">
                  {examplePrompts.map((example, index) => (
                    <div
                      key={index}
                      className="p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => setPrompt(example)}
                    >
                      <div className="text-sm text-gray-700">{example}</div>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading || !prompt.trim()}
                className="w-full"
              >
                {loading ? "Generating Campaign..." : "Generate Campaign"}
              </Button>
            </TabsContent>

            <TabsContent value="templates" className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Choose a campaign template
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {templates.map((template) => (
                    <Card
                      key={template.id}
                      className={`cursor-pointer transition-colors ${
                        selectedTemplate === template.id
                          ? "border-blue-500 bg-blue-50"
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {template.name}
                        </CardTitle>
                        <CardDescription>
                          {template.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-1">
                            {template.industry?.map((industry, index) => (
                              <Badge
                                key={index}
                                variant="outline"
                                className="text-xs"
                              >
                                {industry}
                              </Badge>
                            ))}
                          </div>
                          <div className="text-sm text-gray-600">
                            Popularity: {template.popularity}%
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Customize your prompt (optional)
                </label>
                <textarea
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={3}
                  placeholder="Add any specific requirements or modifications to the template..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading || !selectedTemplate}
                className="w-full"
              >
                {loading ? "Generating Campaign..." : "Generate from Template"}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Generation Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Tips for Better Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Be Specific</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Include your target audience</li>
                <li>• Mention your budget range</li>
                <li>• Specify preferred channels</li>
                <li>• Define your goals clearly</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Include Context</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Your business type and industry</li>
                <li>• Current challenges you&apos;re facing</li>
                <li>• Previous campaign performance</li>
                <li>• Seasonal or timing considerations</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
