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

export interface SMSProvider {
  name: string;
  apiKey: string;
  baseUrl: string;
  region?: string;
}

export interface SMSTemplate {
  id: string;
  name: string;
  content: string;
  variables: string[];
  characterLimit: number;
}

export interface SMSRecipient {
  phoneNumber: string;
  name?: string;
  variables?: Record<string, any>;
  tags?: string[];
}

export interface SMSCampaign {
  id: string;
  name: string;
  content: string;
  fromNumber: string;
  messageType: "text" | "mms";
  recipients: SMSRecipient[];
  scheduledAt?: Date;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
}

export class SMSChannelService {
  private provider: SMSProvider;
  private templates: Map<string, SMSTemplate> = new Map();

  constructor(provider: SMSProvider) {
    this.provider = provider;
  }

  /**
   * Create SMS campaign
   */
  async createCampaign(campaign: SMSCampaign): Promise<string> {
    try {
      // Validate campaign data
      this.validateCampaign(campaign);

      // Create campaign via provider API
      const response = await this.sendToProvider("POST", "/campaigns", {
        name: campaign.name,
        content: campaign.content,
        from_number: campaign.fromNumber,
        message_type: campaign.messageType,
        recipients: campaign.recipients,
        scheduled_at: campaign.scheduledAt,
      });

      return response.id;
    } catch (error) {
      console.error("Failed to create SMS campaign:", error);
      throw new Error(
        `SMS campaign creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Send SMS campaign
   */
  async sendCampaign(campaignId: string): Promise<ChannelDelivery> {
    try {
      const response = await this.sendToProvider(
        "POST",
        `/campaigns/${campaignId}/send`
      );

      return {
        id: `sms_${Date.now()}`,
        channelId: "sms",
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
      console.error("Failed to send SMS campaign:", error);
      throw new Error(
        `SMS campaign send failed: ${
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
          clicked: response.clicked || 0,
          converted: response.converted || 0,
          bounced: response.bounced || 0,
          unsubscribed: response.unsubscribed || 0,
        },
        rates: {
          deliveryRate: response.delivery_rate || 0,
          clickRate: response.click_rate || 0,
          conversionRate: response.conversion_rate || 0,
          bounceRate: response.bounce_rate || 0,
          unsubscribeRate: response.unsubscribe_rate || 0,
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
      console.error("Failed to get SMS campaign performance:", error);
      throw new Error(
        `Failed to get SMS performance: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Create SMS template
   */
  async createTemplate(template: SMSTemplate): Promise<string> {
    try {
      const response = await this.sendToProvider("POST", "/templates", {
        name: template.name,
        content: template.content,
        variables: template.variables,
        character_limit: template.characterLimit,
      });

      // Store template locally
      this.templates.set(response.id, template);

      return response.id;
    } catch (error) {
      console.error("Failed to create SMS template:", error);
      throw new Error(
        `SMS template creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get SMS template
   */
  async getTemplate(templateId: string): Promise<SMSTemplate | null> {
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

      const template: SMSTemplate = {
        id: response.id,
        name: response.name,
        content: response.content,
        variables: response.variables || [],
        characterLimit: response.character_limit || 160,
      };

      // Cache template
      this.templates.set(templateId, template);

      return template;
    } catch (error) {
      console.error("Failed to get SMS template:", error);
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
        case "sms.delivered":
          await this.handleSMSDelivered(data);
          break;
        case "sms.failed":
          await this.handleSMSFailed(data);
          break;
        case "sms.clicked":
          await this.handleSMSClicked(data);
          break;
        case "sms.unsubscribed":
          await this.handleSMSUnsubscribed(data);
          break;
        default:
          console.log("Unhandled SMS webhook event:", type);
      }
    } catch (error) {
      console.error("Failed to handle SMS webhook:", error);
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

  private validateCampaign(campaign: SMSCampaign): void {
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
    if (campaign.content.length > 160) {
      throw new Error("SMS content exceeds character limit");
    }
  }

  private async handleSMSDelivered(data: any): Promise<void> {
    // Update tracking data
    console.log("SMS delivered:", data);
  }

  private async handleSMSFailed(data: any): Promise<void> {
    // Handle delivery failure
    console.log("SMS failed:", data);
  }

  private async handleSMSClicked(data: any): Promise<void> {
    // Update tracking data
    console.log("SMS clicked:", data);
  }

  private async handleSMSUnsubscribed(data: any): Promise<void> {
    // Handle unsubscribe
    console.log("SMS unsubscribed:", data);
  }
}

// SMS channel configuration
export const createSMSChannel = (
  settings: ChannelConfig["settings"]["sms"]
): ChannelConfig => {
  return {
    id: `sms_${Date.now()}`,
    type: "sms",
    name: "SMS Channel",
    enabled: true,
    priority: "medium",
    status: "draft",
    settings: { sms: settings },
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
      tags: ["sms", "marketing"],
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
