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

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSocket } from "@/hooks/use-socket";

interface StreamingCampaignGeneratorProps {
  onCampaignGenerated?: (campaign: any) => void;
}

interface GenerationStep {
  step: string;
  progress: number;
  details?: string;
}

export function StreamingCampaignGenerator({
  onCampaignGenerated,
}: StreamingCampaignGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState<GenerationStep | null>(null);
  const [generatedCampaign, setGeneratedCampaign] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const { socket, isConnected, emit, on, off } = useSocket();

  // Socket event handlers
  useEffect(() => {
    if (!socket) return;

    const handleProgress = (data: {
      step: string;
      progress: number;
      campaignId: string;
      details?: string;
    }) => {
      setCurrentStep({
        step: data.step,
        progress: data.progress,
        details: data.details,
      });
    };

    const handleComplete = (data: {
      campaignId: string;
      campaign: any;
      previews: any[];
    }) => {
      setIsGenerating(false);
      setCurrentStep(null);
      setGeneratedCampaign(data.campaign);

      if (onCampaignGenerated) {
        onCampaignGenerated(data.campaign);
      }
    };

    const handleError = (data: { error: string; campaignId: string }) => {
      setIsGenerating(false);
      setCurrentStep(null);
      setError(data.error);
    };

    on("campaign-generation-progress", handleProgress);
    on("campaign-generation-complete", handleComplete);
    on("campaign-generation-error", handleError);

    return () => {
      off("campaign-generation-progress", handleProgress);
      off("campaign-generation-complete", handleComplete);
      off("campaign-generation-error", handleError);
    };
  }, [socket, on, off, onCampaignGenerated]);

  const handleGenerate = () => {
    if (!prompt.trim() || !isConnected || isGenerating) return;

    const campaignId = `campaign_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    setIsGenerating(true);
    setError(null);
    setCurrentStep(null);
    setGeneratedCampaign(null);

    emit("campaign-generation-request", {
      prompt: prompt.trim(),
      campaignId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Campaign with Real-time Streaming</CardTitle>
          <CardDescription>
            Watch your campaign being created step by step in real-time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Describe your campaign requirements
            </label>
            <textarea
              className="w-full p-3 border rounded-lg resize-none"
              rows={4}
              placeholder="Describe what kind of campaign you want to create..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={!isConnected || isGenerating}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? "bg-green-500" : "bg-red-500"
                }`}
              />
              <span className="text-sm text-gray-600">
                {isConnected ? "Connected" : "Disconnected"}
              </span>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!prompt.trim() || !isConnected || isGenerating}
            >
              {isGenerating ? "Generating..." : "Generate Campaign"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress Section */}
      {isGenerating && currentStep && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>🔄</span>
              <span>{currentStep.step}</span>
            </CardTitle>
            <CardDescription>
              {currentStep.details || "Processing your request..."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentStep.progress}%` }}
                />
              </div>
              <div className="text-sm text-gray-600 text-center">
                {currentStep.progress}% complete
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Section */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800">Generation Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">{error}</p>
            <Button
              onClick={() => setError(null)}
              variant="outline"
              className="mt-2"
            >
              Dismiss
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Generated Campaign Section */}
      {generatedCampaign && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800 flex items-center space-x-2">
              <span>✅</span>
              <span>Campaign Generated Successfully!</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-green-800">
                  Campaign Details:
                </h4>
                <div className="mt-2 space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Type:</span>
                    <span className="ml-2">
                      {generatedCampaign.data?.type || "Multi-channel"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Description:</span>
                    <span className="ml-2">
                      {generatedCampaign.data?.description ||
                        "Generated campaign"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button
                  onClick={() => {
                    setGeneratedCampaign(null);
                    setPrompt("");
                  }}
                  variant="outline"
                >
                  Generate Another
                </Button>
                <Button
                  onClick={() => {
                    console.log("View campaign:", generatedCampaign);
                  }}
                >
                  View Campaign
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
