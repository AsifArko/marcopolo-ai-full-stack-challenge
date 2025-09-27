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


// AI Prompt Templates for MarcoPolo Marketing Assistant

import { Message } from "@/components/chat/message-item";

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  variables: string[];
  category: "campaign" | "analysis" | "content" | "strategy" | "general";
}

export interface PromptContext {
  userMessage: string;
  chatHistory: Message[];
  dataSources: DataSourceInfo[];
  userProfile: UserProfile;
  campaignContext?: CampaignContext;
}

export interface DataSourceInfo {
  type: "gtm" | "facebook" | "shopify";
  status: "active" | "inactive" | "error";
  lastSync?: Date;
  dataSummary?: string;
}

export interface UserProfile {
  businessType: string;
  industry: string;
  targetAudience: string;
  budget: string;
  goals: string[];
}

export interface CampaignContext {
  campaignType: "email" | "social" | "paid" | "content" | "retargeting";
  channel: "email" | "facebook" | "instagram" | "google" | "shopify" | "sms";
  timeline: string;
  budget: number;
  objectives: string[];
}

// Core Prompt Templates
export const PROMPT_TEMPLATES: Record<string, PromptTemplate> = {
  // Campaign Generation Templates
  CAMPAIGN_GENERATION: {
    id: "campaign_generation",
    name: "Campaign Generation",
    description:
      "Generate a complete marketing campaign based on user requirements and data",
    template: `You are MarcoPolo, an expert marketing strategist. Generate a comprehensive marketing campaign based on the following information:

**User Request:** {{userMessage}}

**Business Context:**
- Business Type: {{businessType}}
- Industry: {{industry}}
- Target Audience: {{targetAudience}}
- Budget: {{budget}}
- Goals: {{goals}}

**Available Data Sources:**
{{dataSources}}

**Campaign Requirements:**
- Type: {{campaignType}}
- Channel: {{channel}}
- Timeline: {{timeline}}
- Budget: {{budget}}
- Objectives: {{objectives}}

Generate a detailed campaign that includes:
1. **Campaign Overview** - Clear objective and strategy
2. **Target Audience** - Detailed segmentation and personas
3. **Channel Strategy** - Specific tactics for each channel
4. **Content Strategy** - Key messages and creative direction
5. **Budget Allocation** - How to distribute budget across channels
6. **Timeline** - Phased rollout schedule
7. **Success Metrics** - KPIs and measurement plan
8. **Next Steps** - Immediate action items

Make the campaign actionable, data-driven, and specific to their business.`,
    variables: [
      "userMessage",
      "businessType",
      "industry",
      "targetAudience",
      "budget",
      "goals",
      "dataSources",
      "campaignType",
      "channel",
      "timeline",
      "objectives",
    ],
    category: "campaign",
  },

  // Data Analysis Templates
  DATA_ANALYSIS: {
    id: "data_analysis",
    name: "Data Analysis",
    description: "Analyze marketing data and provide insights",
    template: `You are MarcoPolo, a data analytics expert. Analyze the following marketing data and provide actionable insights:

**User Query:** {{userMessage}}

**Available Data Sources:**
{{dataSources}}

**Analysis Focus:**
- Customer behavior patterns
- Campaign performance trends
- Conversion optimization opportunities
- Audience insights
- Channel effectiveness

Provide analysis that includes:
1. **Key Findings** - Most important insights from the data
2. **Trends** - Patterns and changes over time
3. **Opportunities** - Areas for improvement or growth
4. **Recommendations** - Specific actions to take
5. **Data Quality** - Assessment of data completeness and reliability

Make insights specific, actionable, and backed by data.`,
    variables: ["userMessage", "dataSources"],
    category: "analysis",
  },

  // Content Creation Templates
  CONTENT_CREATION: {
    id: "content_creation",
    name: "Content Creation",
    description: "Generate marketing content for various channels",
    template: `You are MarcoPolo, a creative marketing copywriter. Create compelling marketing content based on the following brief:

**Content Request:** {{userMessage}}

**Content Specifications:**
- Channel: {{channel}}
- Campaign Type: {{campaignType}}
- Target Audience: {{targetAudience}}
- Tone: {{tone}}
- Key Message: {{keyMessage}}
- Call to Action: {{cta}}

**Brand Guidelines:**
- Business Type: {{businessType}}
- Industry: {{industry}}
- Brand Voice: {{brandVoice}}

Create content that includes:
1. **Headline** - Attention-grabbing main message
2. **Body Copy** - Engaging, persuasive content
3. **Call to Action** - Clear next step for the audience
4. **Variations** - Alternative versions for A/B testing
5. **Channel Optimization** - Specific adaptations for the platform

Make the content engaging, on-brand, and optimized for the target channel.`,
    variables: [
      "userMessage",
      "channel",
      "campaignType",
      "targetAudience",
      "tone",
      "keyMessage",
      "cta",
      "businessType",
      "industry",
      "brandVoice",
    ],
    category: "content",
  },

  // Strategy Planning Templates
  STRATEGY_PLANNING: {
    id: "strategy_planning",
    name: "Strategy Planning",
    description: "Develop comprehensive marketing strategies",
    template: `You are MarcoPolo, a senior marketing strategist. Develop a comprehensive marketing strategy based on the following requirements:

**Strategic Request:** {{userMessage}}

**Business Context:**
- Business Type: {{businessType}}
- Industry: {{industry}}
- Current Challenges: {{challenges}}
- Goals: {{goals}}
- Budget: {{budget}}
- Timeline: {{timeline}}

**Market Context:**
- Target Audience: {{targetAudience}}
- Competitors: {{competitors}}
- Market Trends: {{marketTrends}}

**Available Resources:**
- Data Sources: {{dataSources}}
- Team Size: {{teamSize}}
- Technology Stack: {{technologyStack}}

Develop a strategy that includes:
1. **Strategic Overview** - High-level approach and positioning
2. **Market Analysis** - Competitive landscape and opportunities
3. **Audience Strategy** - Segmentation and targeting approach
4. **Channel Strategy** - Multi-channel approach and prioritization
5. **Content Strategy** - Messaging and content framework
6. **Technology Strategy** - Tools and platforms needed
7. **Implementation Plan** - Phases, milestones, and timelines
8. **Success Metrics** - KPIs and measurement framework
9. **Risk Assessment** - Potential challenges and mitigation plans
10. **Budget Allocation** - Resource distribution and ROI projections

Make the strategy comprehensive, realistic, and aligned with business objectives.`,
    variables: [
      "userMessage",
      "businessType",
      "industry",
      "challenges",
      "goals",
      "budget",
      "timeline",
      "targetAudience",
      "competitors",
      "marketTrends",
      "dataSources",
      "teamSize",
      "technologyStack",
    ],
    category: "strategy",
  },

  // General Assistance Template
  GENERAL_ASSISTANCE: {
    id: "general_assistance",
    name: "General Assistance",
    description: "Provide general marketing assistance and advice",
    template: `You are MarcoPolo, a knowledgeable marketing assistant. Help the user with their marketing question or request:

**User Question:** {{userMessage}}

**Context:**
- Business Type: {{businessType}}
- Industry: {{industry}}
- Available Data Sources: {{dataSources}}

Provide helpful, accurate, and actionable advice. If the question requires specific data analysis or campaign generation, suggest using those specialized features.

Be conversational, helpful, and provide practical guidance.`,
    variables: ["userMessage", "businessType", "industry", "dataSources"],
    category: "general",
  },
};

// Template Processing Functions
export function processPromptTemplate(
  templateId: string,
  context: PromptContext
): string {
  const template = PROMPT_TEMPLATES[templateId];
  if (!template) {
    throw new Error(`Template ${templateId} not found`);
  }

  let processedTemplate = template.template;

  // Replace variables with context values
  for (const variable of template.variables) {
    const value = getContextValue(context, variable);
    const placeholder = `{{${variable}}}`;
    processedTemplate = processedTemplate.replace(
      new RegExp(placeholder, "g"),
      value
    );
  }

  return processedTemplate;
}

function getContextValue(context: PromptContext, variable: string): string {
  switch (variable) {
    case "userMessage":
      return context.userMessage;
    case "businessType":
      return context.userProfile.businessType || "Not specified";
    case "industry":
      return context.userProfile.industry || "Not specified";
    case "targetAudience":
      return context.userProfile.targetAudience || "Not specified";
    case "budget":
      return context.userProfile.budget || "Not specified";
    case "goals":
      return context.userProfile.goals.join(", ") || "Not specified";
    case "dataSources":
      return formatDataSources(context.dataSources);
    case "campaignType":
      return context.campaignContext?.campaignType || "Not specified";
    case "channel":
      return context.campaignContext?.channel || "Not specified";
    case "timeline":
      return context.campaignContext?.timeline || "Not specified";
    case "objectives":
      return context.campaignContext?.objectives.join(", ") || "Not specified";
    default:
      return "Not specified";
  }
}

function formatDataSources(dataSources: DataSourceInfo[]): string {
  if (!dataSources || dataSources.length === 0) {
    return "No data sources connected";
  }

  return dataSources
    .map((source) => {
      const status = source.status === "active" ? "✅" : "❌";
      const lastSync = source.lastSync
        ? ` (Last sync: ${source.lastSync.toLocaleDateString()})`
        : "";
      const summary = source.dataSummary ? ` - ${source.dataSummary}` : "";
      return `${status} ${source.type.toUpperCase()}${lastSync}${summary}`;
    })
    .join("\n");
}

// Template Selection Logic
export function selectPromptTemplate(
  userMessage: string,
  chatHistory: Message[],
  context?: Partial<PromptContext>
): string {
  const message = userMessage.toLowerCase();

  // Campaign generation keywords
  if (
    message.includes("campaign") ||
    message.includes("launch") ||
    message.includes("promotion") ||
    message.includes("marketing campaign")
  ) {
    return "CAMPAIGN_GENERATION";
  }

  // Data analysis keywords
  if (
    message.includes("analyze") ||
    message.includes("data") ||
    message.includes("insights") ||
    message.includes("performance") ||
    message.includes("metrics")
  ) {
    return "DATA_ANALYSIS";
  }

  // Content creation keywords
  if (
    message.includes("content") ||
    message.includes("copy") ||
    message.includes("ad") ||
    message.includes("email") ||
    message.includes("social media") ||
    message.includes("write")
  ) {
    return "CONTENT_CREATION";
  }

  // Strategy planning keywords
  if (
    message.includes("strategy") ||
    message.includes("plan") ||
    message.includes("approach") ||
    message.includes("roadmap") ||
    message.includes("framework")
  ) {
    return "STRATEGY_PLANNING";
  }

  // Default to general assistance
  return "GENERAL_ASSISTANCE";
}

// Export types for use in other files
