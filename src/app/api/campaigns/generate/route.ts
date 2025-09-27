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


import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { CampaignService } from "@/lib/campaign-service";
import { CampaignGenerationRequest } from "@/types/campaign";

// POST /api/campaigns/generate - Generate new campaign using AI
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { prompt, sessionId, templateId, customizations } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // Build generation request
    const generationRequest: CampaignGenerationRequest = {
      userId: session.user.id,
      sessionId,
      prompt,
      context: {
        dataSources: [],
        userProfile: {
          businessType: "E-commerce",
          industry: "Retail",
          companySize: "Small",
          experience: "Intermediate",
          preferences: {},
        },
        businessContext: {
          goals: ["Increase sales", "Brand awareness"],
          challenges: ["Limited budget", "Competition"],
          strengths: ["Quality products", "Good customer service"],
          opportunities: ["Social media growth", "Email marketing"],
          brandValues: ["Quality", "Innovation"],
          competitiveAdvantage: ["Unique products", "Fast shipping"],
        },
        marketContext: {
          trends: ["E-commerce growth", "Mobile shopping"],
          seasonality: ["Holiday peaks", "Summer slowdown"],
          competitorAnalysis: [],
          marketSize: "Large",
          growthRate: "Growing",
        },
        promptTemplate: "CAMPAIGN_GENERATION",
        aiModel: "gpt-4",
        generationParams: {},
      },
      templateId,
      customizations,
    };

    const result = await CampaignService.generateCampaign(generationRequest);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error generating campaign:", error);
    return NextResponse.json(
      { error: "Failed to generate campaign" },
      { status: 500 }
    );
  }
}
