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
  ChannelConfig,
  ChannelType,
  ChannelPerformance,
  ChannelDelivery,
} from "@/types/multi-channel";

export interface WhatsAppProvider {
  name: string;
  apiKey: string;
  baseUrl: string;
  region?: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  content: string;
  messageType: "text" | "template" | "media";
  language: string;
  variables: string[];
  mediaUrl?: string;
  caption?: string;
}

export interface WhatsAppRecipient {
  phoneNumber: string;
  name?: string;
  variables?: Record<string, any>;
  tags?: string[];
}

export interface WhatsAppCampaign {
  id: string;
  name: string;
  content: string;
  fromNumber: string;
  messageType: "text" | "template" | "media";
  templateId?: string;
  language: string;
  mediaUrl?: string;
  caption?: string;
  recipients: WhatsAppRecipient[];
  scheduledAt?: Date;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
}

export class WhatsAppChannelService {
  private provider: WhatsAppProvider;
  private templates: Map<string, WhatsAppTemplate> = new Map();

  constructor(provider: WhatsAppProvider) {
    this.provider = provider;
  }

  /**
   * Create WhatsApp campaign
   */
  async createCampaign(campaign: WhatsAppCampaign): Promise<string> {
    try {
      // Validate campaign data
      this.validateCampaign(campaign);

      // Create campaign via provider API
      const response = await this.sendToProvider("POST", "/campaigns", {
        name: campaign.name,
        content: campaign.content,
        from_number: campaign.fromNumber,
        message_type: campaign.messageType,
        template_id: campaign.templateId,
        language: campaign.language,
        media_url: campaign.mediaUrl,
        caption: campaign.caption,
        recipients: campaign.recipients,
        scheduled_at: campaign.scheduledAt,
      });

      return response.id;
    } catch (error) {
      console.error("Failed to create WhatsApp campaign:", error);
      throw new Error(
        `WhatsApp campaign creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Send WhatsApp campaign
   */
  async sendCampaign(campaignId: string): Promise<ChannelDelivery> {
    try {
      const response = await this.sendToProvider(
        "POST",
        `/campaigns/${campaignId}/send`
      );

      return {
        id: `whatsapp_${Date.now()}`,
        channelId: "whatsapp",
        campaignId,
        delivery: {
          status: "sent",
          timestamp: new Date(),
          provider: this.provider.name,
          providerId: response.messageId,
          cost: response.cost || 0,
        },
        tracking: {
          opens: [],
          clicks: [],
          conversions: [],
        },
        errors: [],
      };
    } catch (error) {
      console.error("Failed to send WhatsApp campaign:", error);
      throw new Error(
        `WhatsApp campaign send failed: ${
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
  ): Promise<ChannelPerformance> {
    try {
      const response = await this.sendToProvider(
        "GET",
        `/campaigns/${campaignId}/stats`
      );

      return {
        metrics: {
          sent: response.sent || 0,
          delivered: response.delivered || 0,
          opened: response.opened || 0,
          clicked: response.clicked || 0,
          converted: response.converted || 0,
        },
        rates: {
          deliveryRate: response.delivery_rate || 0,
          openRate: response.open_rate || 0,
          clickRate: response.click_rate || 0,
          conversionRate: response.conversion_rate || 0,
        },
        costs: {
          totalCost: response.total_cost || 0,
          costPerMessage: response.cost_per_message || 0,
          costPerClick: response.cost_per_click || 0,
          costPerConversion: response.cost_per_conversion || 0,
          roi: response.roi || 0,
        },
        timestamps: {
          firstSent: response.first_sent
            ? new Date(response.first_sent)
            : undefined,
          lastSent: response.last_sent
            ? new Date(response.last_sent)
            : undefined,
          lastUpdated: new Date(),
        },
      };
    } catch (error) {
      console.error("Failed to get WhatsApp campaign performance:", error);
      throw new Error(
        `Failed to get WhatsApp performance: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Create WhatsApp template
   */
  async createTemplate(template: WhatsAppTemplate): Promise<string> {
    try {
      const response = await this.sendToProvider("POST", "/templates", {
        name: template.name,
        content: template.content,
        message_type: template.messageType,
        language: template.language,
        variables: template.variables,
        media_url: template.mediaUrl,
        caption: template.caption,
      });

      // Store template locally
      this.templates.set(response.id, template);

      return response.id;
    } catch (error) {
      console.error("Failed to create WhatsApp template:", error);
      throw new Error(
        `WhatsApp template creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get WhatsApp template
   */
  async getTemplate(templateId: string): Promise<WhatsAppTemplate | null> {
    try {
      // Check local cache first
      if (this.templates.has(templateId)) {
        return this.templates.get(templateId)!;
      }

      // Fetch from provider
      const response = await this.sendToProvider(
        "GET",
        `/templates/${templateId}`
      );

      const template: WhatsAppTemplate = {
        id: response.id,
        name: response.name,
        content: response.content,
        messageType: response.message_type,
        language: response.language,
        variables: response.variables || [],
        mediaUrl: response.media_url,
        caption: response.caption,
      };

      // Cache template
      this.templates.set(templateId, template);

      return template;
    } catch (error) {
      console.error("Failed to get WhatsApp template:", error);
      return null;
    }
  }

  /**
   * Validate phone numbers
   */
  async validatePhoneNumbers(
    phoneNumbers: string[]
  ): Promise<{ valid: string[]; invalid: string[] }> {
    try {
      const response = await this.sendToProvider("POST", "/validate", {
        phone_numbers: phoneNumbers,
      });

      return {
        valid: response.valid || [],
        invalid: response.invalid || [],
      };
    } catch (error) {
      console.error("Failed to validate phone numbers:", error);
      return { valid: phoneNumbers, invalid: [] }; // Fallback to assuming all valid
    }
  }

  /**
   * Get delivery status
   */
  async getDeliveryStatus(
    messageId: string
  ): Promise<ChannelDelivery["delivery"]["status"]> {
    try {
      const response = await this.sendToProvider(
        "GET",
        `/messages/${messageId}`
      );
      return response.status;
    } catch (error) {
      console.error("Failed to get delivery status:", error);
      return "failed";
    }
  }

  /**
   * Handle webhook events
   */
  async handleWebhook(event: any): Promise<void> {
    try {
      const { type, data } = event;

      switch (type) {
        case "whatsapp.delivered":
          await this.handleWhatsAppDelivered(data);
          break;
        case "whatsapp.failed":
          await this.handleWhatsAppFailed(data);
          break;
        case "whatsapp.opened":
          await this.handleWhatsAppOpened(data);
          break;
        case "whatsapp.clicked":
          await this.handleWhatsAppClicked(data);
          break;
        default:
          console.log("Unhandled WhatsApp webhook event:", type);
      }
    } catch (error) {
      console.error("Failed to handle WhatsApp webhook:", error);
    }
  }

  /**
   * Private helper methods
   */
  private async sendToProvider(
    method: string,
    endpoint: string,
    data?: any
  ): Promise<any> {
    const url = `${this.provider.baseUrl}${endpoint}`;
    const headers = {
      Authorization: `Bearer ${this.provider.apiKey}`,
      "Content-Type": "application/json",
    };

    const response = await fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      throw new Error(
        `Provider API error: ${response.status} ${response.statusText}`
      );
    }

    return response.json();
  }

  private validateCampaign(campaign: WhatsAppCampaign): void {
    if (!campaign.name) {
      throw new Error("Campaign name is required");
    }
    if (!campaign.content) {
      throw new Error("Campaign content is required");
    }
    if (!campaign.fromNumber) {
      throw new Error("From number is required");
    }
    if (!campaign.recipients || campaign.recipients.length === 0) {
      throw new Error("At least one recipient is required");
    }
    if (campaign.messageType === "template" && !campaign.templateId) {
      throw new Error("Template ID is required for template messages");
    }
    if (campaign.messageType === "media" && !campaign.mediaUrl) {
      throw new Error("Media URL is required for media messages");
    }
  }

  private async handleWhatsAppDelivered(data: any): Promise<void> {
    // Update tracking data
    console.log("WhatsApp delivered:", data);
  }

  private async handleWhatsAppFailed(data: any): Promise<void> {
    // Handle delivery failure
    console.log("WhatsApp failed:", data);
  }

  private async handleWhatsAppOpened(data: any): Promise<void> {
    // Update tracking data
    console.log("WhatsApp opened:", data);
  }

  private async handleWhatsAppClicked(data: any): Promise<void> {
    // Update tracking data
    console.log("WhatsApp clicked:", data);
  }
}

// WhatsApp channel configuration
export const createWhatsAppChannel = (
  settings: ChannelConfig["settings"]["whatsapp"]
): ChannelConfig => {
  return {
    id: `whatsapp_${Date.now()}`,
    type: "whatsapp",
    name: "WhatsApp Channel",
    enabled: true,
    priority: "medium",
    status: "draft",
    settings: { whatsapp: settings },
    content: {
      text: {
        body: "",
        callToAction: "",
      },
    },
    schedule: {
      timing: {
        type: "immediate",
        timezone: "UTC",
      },
      dependencies: {
        channels: [],
        conditions: [],
      },
      optimization: {
        enabled: false,
        strategy: "time_based",
        parameters: {},
      },
    },
    performance: {
      metrics: {},
      rates: {},
      costs: {},
      timestamps: {},
    },
    errorHandling: {
      retry: {
        enabled: true,
        maxAttempts: 3,
        backoffStrategy: "exponential",
        backoffDelay: 1000,
      },
      fallbacks: {
        enabled: false,
        channels: [],
        conditions: [],
      },
      notifications: {
        enabled: true,
        recipients: [],
        channels: ["email"],
        thresholds: {
          errorRate: 0.05,
          failureCount: 10,
        },
      },
      tracking: {
        enabled: true,
        logLevel: "error",
        retentionDays: 30,
      },
    },
    metadata: {
      created: {
        by: "system",
        at: new Date(),
        version: "1.0.0",
      },
      modified: {
        by: "system",
        at: new Date(),
        changes: ["created"],
      },
      tags: ["whatsapp", "messaging", "marketing"],
      category: "communication",
      compliance: {
        gdpr: true,
        ccpa: true,
        canSpam: false,
        tcpa: true,
      },
      customFields: {},
    },
  };
};
