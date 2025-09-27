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


import { prisma } from '@/lib/db';
import type { User, ChatSession, ChatMessage, Campaign, DataSourceConnection } from '@/types/database';

// User operations
export async function createUser(data: { email: string; name?: string; avatarUrl?: string }) {
  return await prisma.user.create({ data });
}

export async function getUserById(id: string) {
  return await prisma.user.findUnique({ where: { id } });
}

export async function getUserByEmail(email: string) {
  return await prisma.user.findUnique({ where: { email } });
}

// Chat session operations
export async function createChatSession(data: { userId: string; title?: string }) {
  return await prisma.chatSession.create({ data });
}

export async function getChatSessionsByUserId(userId: string) {
  return await prisma.chatSession.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
        take: 1, // Get the first message for preview
      },
    },
  });
}

export async function getChatSessionWithMessages(sessionId: string) {
  return await prisma.chatSession.findUnique({
    where: { id: sessionId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
}

// Chat message operations
export async function createChatMessage(data: {
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: Record<string, any>;
}) {
  return await prisma.chatMessage.create({ data });
}

export async function getChatMessagesBySessionId(sessionId: string) {
  return await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: 'asc' },
  });
}

// Campaign operations
export async function createCampaign(data: {
  userId: string;
  sessionId?: string;
  name: string;
  data: Record<string, any>;
  status?: 'draft' | 'scheduled' | 'running' | 'completed' | 'failed';
}) {
  return await prisma.campaign.create({ data });
}

export async function getCampaignsByUserId(userId: string) {
  return await prisma.campaign.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getCampaignById(id: string) {
  return await prisma.campaign.findUnique({ where: { id } });
}

export async function updateCampaignStatus(id: string, status: string) {
  return await prisma.campaign.update({
    where: { id },
    data: { status },
  });
}

// Data source connection operations
export async function createDataSourceConnection(data: {
  userId: string;
  sourceType: 'gtm' | 'facebook' | 'shopify';
  status?: 'active' | 'inactive' | 'error';
  connectionData: Record<string, any>;
}) {
  return await prisma.dataSourceConnection.create({ data });
}

export async function getDataSourceConnectionsByUserId(userId: string) {
  return await prisma.dataSourceConnection.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateDataSourceConnectionStatus(id: string, status: string) {
  return await prisma.dataSourceConnection.update({
    where: { id },
    data: { status },
  });
}

export async function deleteDataSourceConnection(id: string) {
  return await prisma.dataSourceConnection.delete({ where: { id } });
}

// Template operations
export async function createEmailTemplate(data: {
  name: string;
  subject: string;
  html: string;
  text?: string;
  variables: Record<string, any>;
  category: string;
}) {
  return await prisma.emailTemplate.create({ data });
}

export async function getEmailTemplates() {
  return await prisma.emailTemplate.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function createSMSTemplate(data: {
  name: string;
  message: string;
  variables: Record<string, any>;
  category: string;
}) {
  return await prisma.sMSTemplate.create({ data });
}

export async function getSMSTemplates() {
  return await prisma.sMSTemplate.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function createPushTemplate(data: {
  name: string;
  title: string;
  body: string;
  actions?: Record<string, any>;
  category: string;
}) {
  return await prisma.pushTemplate.create({ data });
}

export async function getPushTemplates() {
  return await prisma.pushTemplate.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function createWhatsAppTemplate(data: {
  name: string;
  language: string;
  category: string;
  components: Record<string, any>;
  status?: 'APPROVED' | 'PENDING' | 'REJECTED';
}) {
  return await prisma.whatsAppTemplate.create({ data });
}

export async function getWhatsAppTemplates() {
  return await prisma.whatsAppTemplate.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

// Analytics operations
export async function createCampaignAnalytics(data: {
  campaignId: string;
  metrics: Record<string, any>;
  channelBreakdown?: Record<string, any>;
  crossChannelInteractions?: Record<string, any>;
  overallPerformance?: Record<string, any>;
}) {
  return await prisma.campaignAnalytics.create({ data });
}

export async function getCampaignAnalytics(campaignId: string) {
  return await prisma.campaignAnalytics.findUnique({
    where: { campaignId },
  });
}

// Notification operations
export async function createNotification(data: {
  userId: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  actions?: Record<string, any>;
  persistent?: boolean;
}) {
  return await prisma.notification.create({ data });
}

export async function getNotificationsByUserId(userId: string) {
  return await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function markNotificationAsRead(id: string) {
  return await prisma.notification.update({
    where: { id },
    data: { read: true },
  });
}
