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

export interface EmailProvider {
  name: string;
  apiKey: string;
  baseUrl: string;
  region?: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  variables: string[];
}

export interface EmailRecipient {
  email: string;
  name?: string;
  variables?: Record<string, any>;
  tags?: string[];
}

export interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
  templateId?: string;
  htmlContent?: string;
  textContent?: string;
  recipients: EmailRecipient[];
  scheduledAt?: Date;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
}

export class EmailChannelService {
  private provider: EmailProvider;
  private templates: Map<string, EmailTemplate> = new Map();

  constructor(provider: EmailProvider) {
    this.provider = provider;
  }

  /**
   * Create email campaign
   */
  async createCampaign(campaign: EmailCampaign): Promise<string> {
    try {
      // Validate campaign data
      this.validateCampaign(campaign);

      // Create campaign via provider API
      const response = await this.sendToProvider("POST", "/campaigns", {
        name: campaign.name,
        subject: campaign.subject,
        from_email: campaign.fromEmail,
        from_name: campaign.fromName,
        reply_to: campaign.replyTo,
        template_id: campaign.templateId,
        html_content: campaign.htmlContent,
        text_content: campaign.textContent,
        recipients: campaign.recipients,
        scheduled_at: campaign.scheduledAt,
      });

      return response.id;
    } catch (error) {
      console.error("Failed to create email campaign:", error);
      throw new Error(
        `Email campaign creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Send email campaign
   */
  async sendCampaign(campaignId: string): Promise<ChannelDelivery> {
    try {
      const response = await this.sendToProvider(
        "POST",
        `/campaigns/${campaignId}/send`
      );

      return {
        id: `email_${Date.now()}`,
        channelId: "email",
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
      console.error("Failed to send email campaign:", error);
      throw new Error(
        `Email campaign send failed: ${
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
          bounced: response.bounced || 0,
          unsubscribed: response.unsubscribed || 0,
          complained: response.complained || 0,
        },
        rates: {
          deliveryRate: response.delivery_rate || 0,
          openRate: response.open_rate || 0,
          clickRate: response.click_rate || 0,
          conversionRate: response.conversion_rate || 0,
          bounceRate: response.bounce_rate || 0,
          unsubscribeRate: response.unsubscribe_rate || 0,
          complaintRate: response.complaint_rate || 0,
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
      console.error("Failed to get email campaign performance:", error);
      throw new Error(
        `Failed to get email performance: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Create email template
   */
  async createTemplate(template: EmailTemplate): Promise<string> {
    try {
      const response = await this.sendToProvider("POST", "/templates", {
        name: template.name,
        subject: template.subject,
        html_content: template.htmlContent,
        text_content: template.textContent,
        variables: template.variables,
      });

      // Store template locally
      this.templates.set(response.id, template);

      return response.id;
    } catch (error) {
      console.error("Failed to create email template:", error);
      throw new Error(
        `Email template creation failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get email template
   */
  async getTemplate(templateId: string): Promise<EmailTemplate | null> {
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

      const template: EmailTemplate = {
        id: response.id,
        name: response.name,
        subject: response.subject,
        htmlContent: response.html_content,
        textContent: response.text_content,
        variables: response.variables || [],
      };

      // Cache template
      this.templates.set(templateId, template);

      return template;
    } catch (error) {
      console.error("Failed to get email template:", error);
      return null;
    }
  }

  /**
   * Validate email addresses
   */
  async validateEmails(
    emails: string[]
  ): Promise<{ valid: string[]; invalid: string[] }> {
    try {
      const response = await this.sendToProvider("POST", "/validate", {
        emails,
      });

      return {
        valid: response.valid || [],
        invalid: response.invalid || [],
      };
    } catch (error) {
      console.error("Failed to validate emails:", error);
      return { valid: emails, invalid: [] }; // Fallback to assuming all valid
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
        case "email.opened":
          await this.handleEmailOpened(data);
          break;
        case "email.clicked":
          await this.handleEmailClicked(data);
          break;
        case "email.bounced":
          await this.handleEmailBounced(data);
          break;
        case "email.unsubscribed":
          await this.handleEmailUnsubscribed(data);
          break;
        case "email.complained":
          await this.handleEmailComplained(data);
          break;
        default:
          console.log("Unhandled email webhook event:", type);
      }
    } catch (error) {
      console.error("Failed to handle email webhook:", error);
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

  private validateCampaign(campaign: EmailCampaign): void {
    if (!campaign.name) {
      throw new Error("Campaign name is required");
    }
    if (!campaign.subject) {
      throw new Error("Campaign subject is required");
    }
    if (!campaign.fromEmail) {
      throw new Error("From email is required");
    }
    if (!campaign.recipients || campaign.recipients.length === 0) {
      throw new Error("At least one recipient is required");
    }
    if (!campaign.templateId && !campaign.htmlContent) {
      throw new Error("Either template ID or HTML content is required");
    }
  }

  private async handleEmailOpened(data: any): Promise<void> {
    // Update tracking data
    console.log("Email opened:", data);
  }

  private async handleEmailClicked(data: any): Promise<void> {
    // Update tracking data
    console.log("Email clicked:", data);
  }

  private async handleEmailBounced(data: any): Promise<void> {
    // Handle bounce
    console.log("Email bounced:", data);
  }

  private async handleEmailUnsubscribed(data: any): Promise<void> {
    // Handle unsubscribe
    console.log("Email unsubscribed:", data);
  }

  private async handleEmailComplained(data: any): Promise<void> {
    // Handle complaint
    console.log("Email complained:", data);
  }
}

// Email channel configuration
export const createEmailChannel = (
  settings: ChannelConfig["settings"]["email"]
): ChannelConfig => {
  return {
    id: `email_${Date.now()}`,
    type: "email",
    name: "Email Channel",
    enabled: true,
    priority: "medium",
    status: "draft",
    settings: { email: settings },
    content: {
      text: {
        headline: settings?.subject || "",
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
      tags: ["email", "marketing"],
      category: "communication",
      compliance: {
        gdpr: true,
        ccpa: true,
        canSpam: true,
        tcpa: false,
      },
      customFields: {},
    },
  };
};
