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

export async function testDatabaseConnection() {
  try {
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connection successful');

    // Test creating a user
    const testUser = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
      },
    });
    console.log('✅ User creation successful:', testUser.id);

    // Test creating a chat session
    const testSession = await prisma.chatSession.create({
      data: {
        userId: testUser.id,
        title: 'Test Chat Session',
      },
    });
    console.log('✅ Chat session creation successful:', testSession.id);

    // Test creating a chat message
    const testMessage = await prisma.chatMessage.create({
      data: {
        sessionId: testSession.id,
        role: 'user',
        content: 'Hello, this is a test message!',
      },
    });
    console.log('✅ Chat message creation successful:', testMessage.id);

    // Test creating a campaign
    const testCampaign = await prisma.campaign.create({
      data: {
        userId: testUser.id,
        sessionId: testSession.id,
        name: 'Test Campaign',
        data: {
          channels: [
            {
              type: 'email',
              enabled: true,
              priority: 1,
              settings: {},
            },
          ],
          audience: {
            segments: ['test-segment'],
          },
          timing: {
            schedule: {
              type: 'immediate',
            },
          },
          content: {
            personalization: true,
            templates: {},
            variables: {},
            aiGenerated: true,
          },
        },
        status: 'draft',
      },
    });
    console.log('✅ Campaign creation successful:', testCampaign.id);

    // Clean up test data
    await prisma.campaign.delete({ where: { id: testCampaign.id } });
    await prisma.chatMessage.delete({ where: { id: testMessage.id } });
    await prisma.chatSession.delete({ where: { id: testSession.id } });
    await prisma.user.delete({ where: { id: testUser.id } });
    console.log('✅ Test data cleaned up');

    return true;
  } catch (error) {
    console.error('❌ Database test failed:', error);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}
