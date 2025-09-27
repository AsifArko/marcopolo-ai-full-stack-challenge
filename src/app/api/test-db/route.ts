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


import { NextResponse } from 'next/server';
import { testDatabaseConnection } from '@/lib/test-db';

export async function GET() {
  try {
    const success = await testDatabaseConnection();
    
    if (success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Database connection and operations successful' 
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Database test failed' 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Database test error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
