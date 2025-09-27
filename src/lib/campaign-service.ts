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

import { PrismaClient } from "@prisma/client";
import { aiService } from "@/lib/ai-service";
import { processPromptTemplate, PromptContext } from "@/lib/ai-prompts";
import { DataSourceService } from "@/lib/data-source-service";
import {
  Campaign,
  CampaignData,
  CampaignStatus,
  CampaignType,
  ChannelType,
  CampaignGenerationRequest,
  CampaignGenerationResponse,
  CampaignValidationResult,
  CampaignTemplate,
  CampaignPreview,
  CampaignAnalytics,
  CampaignHistory,
  CampaignHistoryEntry,
  ValidationError,
  ValidationWarning,
  ValidationSuggestion,
  TargetAudience,
  ChannelConfig,
  ContentStrategy,
  BudgetConfig,
  TimelineConfig,
  MetricsConfig,
  GenerationContext,
} from "@/types/campaign";

const prisma = new PrismaClient();

export class CampaignService {
  /**
   * Generate a new campaign using AI
   */
  static async generateCampaign(
    request: CampaignGenerationRequest
  ): Promise<CampaignGenerationResponse> {
    try {
      // Get user's data sources
      const dataSources = await DataSourceService.getUserConnections(
        request.userId
      );

      // Build generation context
      const context: PromptContext = {
        userMessage: request.prompt,
        chatHistory: [], // Could be populated from session
        dataSources: dataSources.map((ds) => ({
          type: ds.sourceType,
          status:
            ds.status === "active"
              ? "active"
              : ds.status === "error"
              ? "error"
              : "inactive",
          lastSync: ds.lastSync,
          dataSummary: `Connected to ${ds.sourceType} with ${ds.status} status`,
        })),
        userProfile: {
          businessType: "E-commerce", // Default - could be from user profile
          industry: "Retail",
          targetAudience: "General consumers",
          budget: "Medium",
          goals: ["Increase sales", "Brand awareness"],
        },
        campaignContext: {
          campaignType: "social",
          channel: "email",
          timeline: "1 month",
          budget: 5000,
          objectives: ["Increase conversions", "Drive traffic"],
        },
      };

      // Process the prompt template
      const processedPrompt = processPromptTemplate(
        "CAMPAIGN_GENERATION",
        context
      );

      // Generate campaign using AI
      const aiResponse = await aiService.generateResponse(processedPrompt);

      // Parse AI response and create campaign data
      const campaignData = await this.parseAICampaignResponse(
        aiResponse.content,
        request.context
      );

      // Apply customizations if provided
      if (request.customizations) {
        Object.assign(campaignData, request.customizations);
      }

      // Validate the generated campaign
      const validation = await this.validateCampaign(campaignData);
      if (!validation.isValid) {
        throw new Error(
          `Campaign validation failed: ${validation.errors
            .map((e) => e.message)
            .join(", ")}`
        );
      }

      // Create campaign in database
      const campaign = await this.createCampaign({
        userId: request.userId,
        sessionId: request.sessionId,
        name: "Generated Campaign",
        data: campaignData,
        status: "draft",
      });

      // Generate previews for each channel
      const previews = await this.generateCampaignPreviews(
        campaign.id,
        campaignData
      );

      // Log campaign generation in history
      await this.logCampaignHistory(campaign.id, "created", request.userId, {
        prompt: request.prompt,
        templateId: request.templateId,
        aiModel: aiResponse.model,
        tokens: aiResponse.tokens,
      });

      return {
        campaign,
        previews,
        recommendations: this.generateRecommendations(campaignData),
        warnings: validation.warnings.map((w) => w.message),
        nextSteps: this.generateNextSteps(campaignData),
      };
    } catch (error) {
      console.error("Campaign generation error:", error);
      throw new Error(
        `Failed to generate campaign: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Create a new campaign
   */
  static async createCampaign(campaignData: {
    userId: string;
    sessionId?: string;
    name: string;
    data: CampaignData;
    status: CampaignStatus;
  }): Promise<Campaign> {
    const campaign = await prisma.campaign.create({
      data: {
        userId: campaignData.userId,
        sessionId: campaignData.sessionId,
        name: campaignData.name,
        data: campaignData.data as any,
        status: campaignData.status,
      },
    });

    return campaign as unknown as Campaign;
  }

  /**
   * Get campaign by ID
   */
  static async getCampaign(campaignId: string): Promise<Campaign | null> {
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    return campaign as Campaign | null;
  }

  /**
   * Get all campaigns for a user
   */
  static async getUserCampaigns(userId: string): Promise<Campaign[]> {
    const campaigns = await prisma.campaign.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return campaigns as unknown as Campaign[];
  }

  /**
   * Update campaign
   */
  static async updateCampaign(
    campaignId: string,
    updates: Partial<CampaignData>
  ): Promise<Campaign> {
    const campaign = await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        data: updates as any,
        updatedAt: new Date(),
      },
    });

    // Log the update
    await this.logCampaignHistory(campaignId, "updated", campaign.userId, {
      changes: updates,
    });

    return campaign as unknown as Campaign;
  }

  /**
   * Update campaign status
   */
  static async updateCampaignStatus(
    campaignId: string,
    status: CampaignStatus
  ): Promise<Campaign> {
    const campaign = await prisma.campaign.update({
      where: { id: campaignId },
      data: { status },
    });

    // Log the status change
    await this.logCampaignHistory(campaignId, status as any, campaign.userId, {
      previousStatus: campaign.status,
    });

    return campaign as unknown as Campaign;
  }

  /**
   * Delete campaign
   */
  static async deleteCampaign(campaignId: string): Promise<void> {
    await prisma.campaign.delete({
      where: { id: campaignId },
    });
  }

  /**
   * Validate campaign data
   */
  static async validateCampaign(
    campaignData: CampaignData
  ): Promise<CampaignValidationResult> {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    const suggestions: ValidationSuggestion[] = [];

    // Validate required fields
    if (!campaignData.type) {
      errors.push({
        field: "type",
        message: "Campaign type is required",
        severity: "error",
      });
    }

    if (!campaignData.objectives || campaignData.objectives.length === 0) {
      errors.push({
        field: "objectives",
        message: "At least one objective is required",
        severity: "error",
      });
    }

    if (!campaignData.channels || campaignData.channels.length === 0) {
      errors.push({
        field: "channels",
        message: "At least one channel is required",
        severity: "error",
      });
    }

    // Validate budget
    if (campaignData.budget) {
      if (campaignData.budget.total <= 0) {
        errors.push({
          field: "budget.total",
          message: "Budget must be greater than 0",
          severity: "error",
        });
      }

      const totalAllocation =
        campaignData.budget.allocation?.reduce(
          (sum, alloc) => sum + alloc.amount,
          0
        ) || 0;
      if (totalAllocation > campaignData.budget.total) {
        warnings.push({
          field: "budget.allocation",
          message: "Channel allocations exceed total budget",
          impact: "high",
        });
      }
    }

    // Validate timeline
    if (campaignData.timeline) {
      const now = new Date();
      const futurePhases =
        campaignData.timeline.phases?.filter(
          (phase) => phase.startDate > now
        ) || [];
      if (futurePhases.length === 0) {
        warnings.push({
          field: "timeline.phases",
          message: "No future phases scheduled",
          impact: "medium",
        });
      }
    }

    // Validate target audience
    if (campaignData.targetAudience) {
      const hasDemographics =
        Object.keys(campaignData.targetAudience.demographics || {}).length > 0;
      const hasPsychographics =
        Object.keys(campaignData.targetAudience.psychographics || {}).length >
        0;
      const hasCustomSegments =
        (campaignData.targetAudience.customSegments || []).length > 0;

      if (!hasDemographics && !hasPsychographics && !hasCustomSegments) {
        warnings.push({
          field: "targetAudience",
          message: "Target audience is not well defined",
          impact: "high",
        });
      }
    }

    // Generate suggestions
    if (campaignData.channels && campaignData.channels.length === 1) {
      suggestions.push({
        field: "channels",
        suggestion: "Consider adding more channels for better reach",
        reason: "Multi-channel campaigns typically perform better",
        impact: "medium",
      });
    }

    if (
      !campaignData.content?.keyMessages ||
      campaignData.content.keyMessages.length === 0
    ) {
      suggestions.push({
        field: "content.keyMessages",
        suggestion: "Define key messages for consistent communication",
        reason: "Clear messaging improves campaign effectiveness",
        impact: "high",
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
    };
  }

  /**
   * Generate campaign previews
   */
  static async generateCampaignPreviews(
    campaignId: string,
    campaignData: CampaignData
  ): Promise<CampaignPreview[]> {
    const previews: CampaignPreview[] = [];

    for (const channel of campaignData.channels || []) {
      if (channel.enabled) {
        const preview = await this.generateChannelPreview(campaignId, channel);
        previews.push(preview);
      }
    }

    return previews;
  }

  /**
   * Generate preview for a specific channel
   */
  private static async generateChannelPreview(
    campaignId: string,
    channel: ChannelConfig
  ): Promise<CampaignPreview> {
    // This would integrate with actual channel APIs to generate previews
    // For now, we'll create mock previews
    const preview: CampaignPreview = {
      id: `preview_${campaignId}_${channel.type}`,
      campaignId,
      channel: channel.type,
      content: channel.content,
      metadata: {
        device: "desktop",
        platform: channel.type,
        audience: "targeted",
        estimatedReach: Math.floor(Math.random() * 10000) + 1000,
        estimatedCost: Math.floor(Math.random() * 1000) + 100,
        estimatedEngagement: Math.floor(Math.random() * 20) + 5,
      },
      generatedAt: new Date(),
    };

    return preview;
  }

  /**
   * Parse AI response into campaign data
   */
  private static async parseAICampaignResponse(
    aiResponse: string,
    context: GenerationContext
  ): Promise<CampaignData> {
    // This is a simplified parser - in a real implementation,
    // you'd want more sophisticated parsing logic
    try {
      // Try to extract structured data from AI response
      const lines = aiResponse.split("\n");
      const campaignData: CampaignData = {
        type: "multi-channel",
        description: "",
        objectives: [],
        targetAudience: {
          demographics: {},
          psychographics: {},
          technographics: {},
          customSegments: [],
        },
        channels: [],
        content: {
          keyMessages: [],
          tone: "professional",
          brandVoice: "friendly",
          creativeDirection: "",
          contentPillars: [],
          assetRequirements: [],
        },
        budget: {
          total: 5000,
          currency: "USD",
          allocation: [],
          constraints: [],
        },
        timeline: {
          phases: [],
          milestones: [],
          dependencies: [],
        },
        metrics: {
          primary: [],
          secondary: [],
          custom: [],
          reporting: {
            frequency: "daily",
            recipients: [],
            format: "dashboard",
            alerts: [],
          },
        },
        generationContext: context,
        customizations: [],
      };

      // Extract objectives
      const objectiveMatch = aiResponse.match(
        /objectives?[:\s]+(.*?)(?:\n|$)/i
      );
      if (objectiveMatch) {
        campaignData.objectives = objectiveMatch[1]
          .split(",")
          .map((obj) => obj.trim());
      }

      // Extract description
      const descMatch = aiResponse.match(/description[:\s]+(.*?)(?:\n|$)/i);
      if (descMatch) {
        campaignData.description = descMatch[1].trim();
      }

      // Set default channels based on campaign type
      campaignData.channels = [
        {
          type: "email",
          enabled: true,
          priority: 1,
          settings: {},
          content: {
            headline: "Generated Email Campaign",
            body: "This is a generated email campaign content.",
            callToAction: "Learn More",
          },
        },
        {
          type: "facebook",
          enabled: true,
          priority: 2,
          settings: {},
          content: {
            headline: "Generated Social Campaign",
            body: "This is a generated social media campaign content.",
            callToAction: "Shop Now",
          },
        },
      ];

      return campaignData;
    } catch (error) {
      console.error("Error parsing AI response:", error);
      throw new Error("Failed to parse AI campaign response");
    }
  }

  /**
   * Generate recommendations for campaign
   */
  private static generateRecommendations(campaignData: CampaignData): string[] {
    const recommendations: string[] = [];

    if (campaignData.channels && campaignData.channels.length < 3) {
      recommendations.push(
        "Consider adding more channels to increase reach and engagement"
      );
    }

    if (
      !campaignData.budget?.allocation ||
      campaignData.budget.allocation.length === 0
    ) {
      recommendations.push(
        "Define budget allocation across channels for better performance tracking"
      );
    }

    if (
      !campaignData.timeline?.phases ||
      campaignData.timeline.phases.length === 0
    ) {
      recommendations.push(
        "Create a phased timeline for better campaign management"
      );
    }

    if (
      !campaignData.metrics?.primary ||
      campaignData.metrics.primary.length === 0
    ) {
      recommendations.push("Define primary metrics to track campaign success");
    }

    return recommendations;
  }

  /**
   * Generate next steps for campaign
   */
  private static generateNextSteps(campaignData: CampaignData): string[] {
    const steps: string[] = [];

    steps.push("Review and customize the generated campaign");
    steps.push("Set up tracking and analytics");
    steps.push("Create content assets for each channel");
    steps.push("Configure audience targeting");
    steps.push("Schedule campaign launch");
    steps.push("Monitor performance and optimize");

    return steps;
  }

  /**
   * Log campaign history
   */
  static async logCampaignHistory(
    campaignId: string,
    action: string,
    userId: string,
    metadata: Record<string, any>
  ): Promise<void> {
    // In a real implementation, you'd store this in a campaign_history table
    console.log(`Campaign ${campaignId} ${action} by user ${userId}`, metadata);
  }

  /**
   * Get campaign history
   */
  static async getCampaignHistory(
    campaignId: string
  ): Promise<CampaignHistory> {
    // Mock implementation - in real app, query campaign_history table
    return {
      campaignId,
      entries: [],
      totalEntries: 0,
      lastUpdated: new Date(),
    };
  }

  /**
   * Get campaign templates
   */
  static async getCampaignTemplates(): Promise<CampaignTemplate[]> {
    // Mock templates - in real app, these would come from database
    return [
      {
        id: "ecommerce-holiday",
        name: "E-commerce Holiday Campaign",
        description:
          "Complete holiday marketing campaign for e-commerce businesses",
        category: "seasonal",
        industry: ["retail", "ecommerce"],
        businessType: ["ecommerce"],
        template: {
          type: "multi-channel",
          channels: [
            {
              type: "email",
              enabled: true,
              priority: 1,
              settings: {},
              content: {},
            },
            {
              type: "facebook",
              enabled: true,
              priority: 2,
              settings: {},
              content: {},
            },
            {
              type: "google",
              enabled: true,
              priority: 3,
              settings: {},
              content: {},
            },
          ],
          budget: {
            total: 10000,
            currency: "USD",
            allocation: [],
            constraints: [],
          },
        },
        variables: [
          {
            id: "business_name",
            name: "Business Name",
            type: "string",
            required: true,
            description: "Your business name",
          },
          {
            id: "product_category",
            name: "Product Category",
            type: "string",
            required: true,
            description: "Main product category",
          },
        ],
        popularity: 85,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
  }

  /**
   * Get campaign analytics
   */
  static async getCampaignAnalytics(
    campaignId: string
  ): Promise<CampaignAnalytics | null> {
    // Mock analytics - in real app, this would query analytics tables
    return {
      id: `analytics_${campaignId}`,
      campaignId,
      metrics: {
        impressions: 50000,
        clicks: 2500,
        conversions: 125,
        cost: 2500,
        revenue: 12500,
        engagement: 8.5,
        reach: 35000,
        frequency: 1.4,
        ctr: 5.0,
        cpc: 1.0,
        cpa: 20.0,
        roas: 5.0,
        roi: 400.0,
      },
      channelBreakdown: [],
      crossChannelInteractions: [],
      overallPerformance: {
        score: 85,
        grade: "B+",
        strengths: ["High CTR", "Good ROAS"],
        weaknesses: ["Limited reach"],
        opportunities: ["Expand audience"],
        threats: ["Competition"],
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
}
