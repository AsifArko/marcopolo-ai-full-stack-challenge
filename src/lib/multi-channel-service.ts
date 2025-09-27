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


import {
  MultiChannelCampaign,
  ChannelConfig,
  ChannelType,
  ChannelPerformance,
  ChannelDelivery,
  ChannelTemplate,
} from "@/types/multi-channel";
import {
  EmailChannelService,
  createEmailChannel,
} from "./channels/email-channel";
import { SMSChannelService, createSMSChannel } from "./channels/sms-channel";
import { PushChannelService, createPushChannel } from "./channels/push-channel";
import {
  WhatsAppChannelService,
  createWhatsAppChannel,
} from "./channels/whatsapp-channel";

export interface ChannelProvider {
  email?: EmailChannelService;
  sms?: SMSChannelService;
  push?: PushChannelService;
  whatsapp?: WhatsAppChannelService;
}

export interface MultiChannelStrategy {
  type: "sequential" | "parallel" | "conditional" | "optimized";
  parameters: {
    delayBetweenChannels?: number; // milliseconds
    conditions?: Array<{
      channel: string;
      condition: string;
      threshold?: number;
    }>;
    optimizationRules?: Array<{
      metric: string;
      operator: "greater_than" | "less_than" | "equals";
      value: number;
      action: "pause" | "stop" | "continue";
    }>;
  };
}

export class MultiChannelCampaignService {
  private providers: ChannelProvider = {};
  private campaigns: Map<string, MultiChannelCampaign> = new Map();
  private templates: Map<string, ChannelTemplate> = new Map();

  constructor(providers: ChannelProvider) {
    this.providers = providers;
  }

  /**
   * Create multi-channel campaign
   */
  async createCampaign(
    name: string,
    description: string,
    channels: ChannelConfig[],
    strategy: MultiChannelStrategy
  ): Promise<MultiChannelCampaign> {
    try {
      const campaign: MultiChannelCampaign = {
        id: `mcc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        description,
        channels,
        strategy,
        performance: {
          totalSent: 0,
          totalDelivered: 0,
          totalOpened: 0,
          totalClicked: 0,
          totalConverted: 0,
          overallROI: 0,
        },
        status: "draft",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.campaigns.set(campaign.id, campaign);
      return campaign;
    } catch (error) {
      console.error("Failed to create multi-channel campaign:", error);
      throw new Error(
        `Multi-channel campaign creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Execute multi-channel campaign
   */
  async executeCampaign(campaignId: string): Promise<void> {
    try {
      const campaign = this.campaigns.get(campaignId);
      if (!campaign) {
        throw new Error("Campaign not found");
      }

      campaign.status = "running";
      campaign.startedAt = new Date();

      // Execute based on strategy
      switch (campaign.strategy.type) {
        case "sequential":
          await this.executeSequential(campaign);
          break;
        case "parallel":
          await this.executeParallel(campaign);
          break;
        case "conditional":
          await this.executeConditional(campaign);
          break;
        case "optimized":
          await this.executeOptimized(campaign);
          break;
        default:
          throw new Error(`Unknown strategy type: ${campaign.strategy.type}`);
      }

      campaign.status = "completed";
      campaign.completedAt = new Date();
    } catch (error) {
      console.error("Failed to execute multi-channel campaign:", error);
      const campaign = this.campaigns.get(campaignId);
      if (campaign) {
        campaign.status = "failed";
      }
      throw new Error(
        `Multi-channel campaign execution failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get campaign performance
   */
  async getCampaignPerformance(
    campaignId: string
  ): Promise<MultiChannelCampaign["performance"]> {
    try {
      const campaign = this.campaigns.get(campaignId);
      if (!campaign) {
        throw new Error("Campaign not found");
      }

      // Aggregate performance from all channels
      const channelPerformances = await Promise.all(
        campaign.channels.map((channel) =>
          this.getChannelPerformance(channel.id)
        )
      );

      const aggregatedPerformance = channelPerformances.reduce(
        (acc, performance) => ({
          totalSent: acc.totalSent + (performance.metrics.sent || 0),
          totalDelivered:
            acc.totalDelivered + (performance.metrics.delivered || 0),
          totalOpened: acc.totalOpened + (performance.metrics.opened || 0),
          totalClicked: acc.totalClicked + (performance.metrics.clicked || 0),
          totalConverted:
            acc.totalConverted + (performance.metrics.converted || 0),
          overallROI: acc.overallROI + (performance.costs.roi || 0),
        }),
        {
          totalSent: 0,
          totalDelivered: 0,
          totalOpened: 0,
          totalClicked: 0,
          totalConverted: 0,
          overallROI: 0,
        }
      );

      // Update campaign performance
      campaign.performance = aggregatedPerformance;
      campaign.updatedAt = new Date();

      return aggregatedPerformance;
    } catch (error) {
      console.error("Failed to get campaign performance:", error);
      throw new Error(
        `Failed to get campaign performance: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Create channel template
   */
  async createChannelTemplate(template: ChannelTemplate): Promise<string> {
    try {
      const templateId = `template_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      template.id = templateId;

      this.templates.set(templateId, template);
      return templateId;
    } catch (error) {
      console.error("Failed to create channel template:", error);
      throw new Error(
        `Channel template creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get channel template
   */
  async getChannelTemplate(
    templateId: string
  ): Promise<ChannelTemplate | null> {
    return this.templates.get(templateId) || null;
  }

  /**
   * Get all channel templates
   */
  async getAllChannelTemplates(): Promise<ChannelTemplate[]> {
    return Array.from(this.templates.values());
  }

  /**
   * Private execution methods
   */
  private async executeSequential(
    campaign: MultiChannelCampaign
  ): Promise<void> {
    const delay = campaign.strategy.parameters.delayBetweenChannels || 0;

    for (const channel of campaign.channels) {
      if (channel.enabled) {
        await this.executeChannel(channel);
        if (delay > 0) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }
  }

  private async executeParallel(campaign: MultiChannelCampaign): Promise<void> {
    const enabledChannels = campaign.channels.filter(
      (channel) => channel.enabled
    );
    await Promise.all(
      enabledChannels.map((channel) => this.executeChannel(channel))
    );
  }

  private async executeConditional(
    campaign: MultiChannelCampaign
  ): Promise<void> {
    const conditions = campaign.strategy.parameters.conditions || [];

    for (const channel of campaign.channels) {
      if (channel.enabled) {
        // Check conditions
        const shouldExecute = await this.evaluateConditions(
          channel,
          conditions
        );
        if (shouldExecute) {
          await this.executeChannel(channel);
        }
      }
    }
  }

  private async executeOptimized(
    campaign: MultiChannelCampaign
  ): Promise<void> {
    const rules = campaign.strategy.parameters.optimizationRules || [];

    for (const channel of campaign.channels) {
      if (channel.enabled) {
        // Check optimization rules
        const shouldContinue = await this.evaluateOptimizationRules(
          channel,
          rules
        );
        if (shouldContinue) {
          await this.executeChannel(channel);
        } else {
          break; // Stop execution based on optimization rules
        }
      }
    }
  }

  private async executeChannel(channel: ChannelConfig): Promise<void> {
    try {
      let service;

      switch (channel.type) {
        case "email":
          service = this.providers.email;
          break;
        case "sms":
          service = this.providers.sms;
          break;
        case "push":
          service = this.providers.push;
          break;
        case "whatsapp":
          service = this.providers.whatsapp;
          break;
        default:
          throw new Error(`Unsupported channel type: ${channel.type}`);
      }

      if (!service) {
        throw new Error(
          `Service not available for channel type: ${channel.type}`
        );
      }

      // Create and send campaign
      const campaignId = await service.createCampaign({
        id: channel.id,
        name: channel.name,
        // Map channel config to campaign format
        ...this.mapChannelToCampaign(channel),
      } as any);

      await service.sendCampaign(campaignId);

      // Update channel status
      channel.status = "completed";
    } catch (error) {
      console.error(`Failed to execute channel ${channel.id}:`, error);
      channel.status = "failed";
      throw error;
    }
  }

  private async getChannelPerformance(
    channelId: string
  ): Promise<ChannelPerformance> {
    // This would typically fetch from the channel service
    // For now, return mock data
    return {
      metrics: {
        sent: Math.floor(Math.random() * 1000),
        delivered: Math.floor(Math.random() * 900),
        opened: Math.floor(Math.random() * 200),
        clicked: Math.floor(Math.random() * 50),
        converted: Math.floor(Math.random() * 10),
      },
      rates: {
        deliveryRate: Math.random() * 100,
        openRate: Math.random() * 30,
        clickRate: Math.random() * 10,
        conversionRate: Math.random() * 5,
      },
      costs: {
        totalCost: Math.random() * 100,
        costPerMessage: Math.random() * 0.1,
        costPerClick: Math.random() * 2,
        costPerConversion: Math.random() * 10,
        roi: Math.random() * 500,
      },
      timestamps: {
        firstSent: new Date(),
        lastSent: new Date(),
        lastUpdated: new Date(),
      },
    };
  }

  private async evaluateConditions(
    channel: ChannelConfig,
    conditions: any[]
  ): Promise<boolean> {
    // Implement condition evaluation logic
    return true; // Simplified for now
  }

  private async evaluateOptimizationRules(
    channel: ChannelConfig,
    rules: any[]
  ): Promise<boolean> {
    // Implement optimization rule evaluation logic
    return true; // Simplified for now
  }

  private mapChannelToCampaign(channel: ChannelConfig): any {
    // Map channel configuration to campaign format
    return {
      name: channel.name,
      content: channel.content.text?.body || "",
      // Add other mappings as needed
    };
  }
}

// Channel factory functions
export const createChannelByType = (
  type: ChannelType,
  settings: any
): ChannelConfig => {
  switch (type) {
    case "email":
      return createEmailChannel(settings);
    case "sms":
      return createSMSChannel(settings);
    case "push":
      return createPushChannel(settings);
    case "whatsapp":
      return createWhatsAppChannel(settings);
    default:
      throw new Error(`Unsupported channel type: ${type}`);
  }
};

// Default channel templates
export const getDefaultChannelTemplates = (): ChannelTemplate[] => {
  return [
    {
      id: "email_welcome",
      name: "Welcome Email",
      description: "Welcome new users to your platform",
      channelType: "email",
      content: {
        structure: {
          subject: "Welcome to {{companyName}}!",
          html: "<h1>Welcome {{firstName}}!</h1><p>Thank you for joining us.</p>",
        },
        variables: [
          {
            name: "companyName",
            type: "text",
            required: true,
            description: "Your company name",
          },
          {
            name: "firstName",
            type: "text",
            required: true,
            description: "User's first name",
          },
        ],
        examples: [{ companyName: "MarcoPolo", firstName: "John" }],
      },
      settings: {
        category: "onboarding",
        industry: ["saas", "ecommerce"],
        useCase: ["welcome", "onboarding"],
        complexity: "simple",
      },
      performance: {
        usageCount: 0,
        avgPerformance: {
          metrics: {},
          rates: {},
          costs: {},
          timestamps: {},
        },
        rating: 4.5,
      },
      metadata: {
        created: new Date(),
        updated: new Date(),
        author: "system",
        version: "1.0.0",
        tags: ["welcome", "onboarding", "email"],
      },
    },
    {
      id: "sms_promotion",
      name: "SMS Promotion",
      description: "Send promotional messages via SMS",
      channelType: "sms",
      content: {
        structure: {
          content: "{{promotion}} - Use code {{code}} to save {{discount}}%!",
        },
        variables: [
          {
            name: "promotion",
            type: "text",
            required: true,
            description: "Promotion description",
          },
          {
            name: "code",
            type: "text",
            required: true,
            description: "Promo code",
          },
          {
            name: "discount",
            type: "number",
            required: true,
            description: "Discount percentage",
          },
        ],
        examples: [
          { promotion: "Black Friday Sale", code: "BF2024", discount: 20 },
        ],
      },
      settings: {
        category: "promotion",
        industry: ["retail", "ecommerce"],
        useCase: ["promotion", "sale"],
        complexity: "simple",
      },
      performance: {
        usageCount: 0,
        avgPerformance: {
          metrics: {},
          rates: {},
          costs: {},
          timestamps: {},
        },
        rating: 4.2,
      },
      metadata: {
        created: new Date(),
        updated: new Date(),
        author: "system",
        version: "1.0.0",
        tags: ["promotion", "sms", "sale"],
      },
    },
  ];
};
