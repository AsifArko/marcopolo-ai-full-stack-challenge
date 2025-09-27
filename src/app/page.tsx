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

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Brain,
  BarChart3,
  TrendingUp,
  Target,
  Zap,
  Tag,
  Smartphone,
  ShoppingBag,
  MessageSquare,
  Mail,
  Bell,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Rocket,
} from "lucide-react";

// Animation components
const FloatingIcon = ({
  icon: Icon,
  delay = 0,
  className = "",
}: {
  icon: React.ComponentType<{ className?: string }>;
  delay?: number;
  className?: string;
}) => (
  <div
    className={`absolute animate-float ${className}`}
    style={{ animationDelay: `${delay}s` }}
  >
    <Icon className="w-8 h-8 text-gray-600 dark:text-gray-400 opacity-80" />
  </div>
);

const DataFlowArrow = ({
  delay = 0,
  className = "",
}: {
  delay?: number;
  className?: string;
}) => (
  <div
    className={`absolute animate-pulse ${className}`}
    style={{ animationDelay: `${delay}s` }}
  >
    <svg width="40" height="20" viewBox="0 0 40 20" className="text-gray-500">
      <path
        d="M5 10 L35 10 M30 5 L35 10 L30 15"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        className="animate-draw"
      />
    </svg>
  </div>
);

const PulsingDot = ({
  delay = 0,
  color = "bg-blue-500",
  className = "",
}: {
  delay?: number;
  color?: string;
  className?: string;
}) => (
  <div
    className={`absolute w-3 h-3 rounded-full ${color} animate-ping ${className}`}
    style={{ animationDelay: `${delay}s` }}
  />
);

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check for user session via API instead of direct import
    const checkUser = async () => {
      try {
        const response = await fetch("/api/auth/session");
        if (response.ok) {
          const session = await response.json();
          setUser(session.user || null);
        }
      } catch (error) {
        console.log("No user session");
      }
      setIsLoaded(true);
    };
    checkUser();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700">
      {/* Header */}
      <header className="relative z-10 w-full">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-gray-700 to-gray-900 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  MarcoPolo Campaign Manager
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  AI-Powered Campaign Generator
                </p>
              </div>
            </div>

            {isLoaded && (
              <div className="flex items-center space-x-4">
                {user ? (
                  <Link
                    href="/dashboard"
                    className="bg-gradient-to-r from-gray-700 to-gray-900 text-white px-6 py-2 rounded-lg hover:from-gray-800 hover:to-black transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/auth/signin"
                    className="bg-gradient-to-r from-gray-700 to-gray-900 text-white px-6 py-2 rounded-lg hover:from-gray-800 hover:to-black transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6">
              Welcome to{" "}
              <span className="text-gray-600 dark:text-gray-300">
                MarcoPolo
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Transform your marketing with AI-powered campaign generation,
              intelligent data analysis, and multi-channel automation.
            </p>
          </div>

          {/* Architecture Diagram */}
          <div className="relative max-w-6xl mx-auto">
            {/* Central AI Brain */}
            <div className="relative flex justify-center mb-16">
              <div className="relative">
                {/* AI Brain with pulsing animation */}
                <div className="w-32 h-32 bg-gradient-to-r from-gray-600 to-gray-800 rounded-full flex items-center justify-center shadow-2xl animate-pulse-slow">
                  <Brain className="w-16 h-16 text-white" />
                </div>

                {/* Pulsing dots for data flow */}
                <PulsingDot
                  delay={0}
                  color="bg-gray-500"
                  className="top-8 left-8"
                />
                <PulsingDot
                  delay={0.3}
                  color="bg-gray-500"
                  className="top-8 right-8"
                />
                <PulsingDot
                  delay={0.6}
                  color="bg-gray-500"
                  className="bottom-8 left-8"
                />
                <PulsingDot
                  delay={0.9}
                  color="bg-gray-500"
                  className="bottom-8 right-8"
                />
              </div>
            </div>

            {/* Data Flow Visualization */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
                How It Works
              </h2>
              <div className="relative">
                {/* Flow Steps */}
                <div className="grid md:grid-cols-4 gap-8">
                  {/* Step 1 */}
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Tag className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Connect Data
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Link your GTM, Facebook Pixel, and Shopify accounts
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-gray-700 to-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <MessageSquare className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Chat with AI
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Describe your campaign goals in natural language
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-gray-800 to-gray-900 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      AI Analysis
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      AI analyzes your data and creates optimized campaigns
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-gray-900 to-black rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Rocket className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Multi-Channel Launch
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Deploy across Email, SMS, Push, and WhatsApp
                    </p>
                  </div>
                </div>

                {/* Connecting Lines */}
                <div className="hidden md:block absolute top-10 left-1/4 w-1/2 h-0.5 bg-gradient-to-r from-gray-500 to-gray-600 opacity-30"></div>
                <div className="hidden md:block absolute top-10 left-1/2 w-1/2 h-0.5 bg-gradient-to-r from-gray-600 to-gray-700 opacity-30"></div>
                <div className="hidden md:block absolute top-10 left-3/4 w-1/2 h-0.5 bg-gradient-to-r from-gray-700 to-gray-800 opacity-30"></div>
              </div>
            </div>

            {/* Data Sources Section */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
                Connect Your Data Sources
              </h2>
              <div className="grid md:grid-cols-3 gap-8">
                {/* GTM */}
                <div className="group relative">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                        <BarChart3 className="w-8 h-8 text-gray-600 dark:text-gray-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Google Tag Manager
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        Track website events and user interactions with
                        precision
                      </p>
                    </div>
                  </div>
                  <DataFlowArrow delay={0} className="top-1/2 -right-5" />
                </div>

                {/* Facebook Pixel */}
                <div className="group relative">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                        <Smartphone className="w-8 h-8 text-gray-600 dark:text-gray-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Facebook Pixel
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        Track conversions and optimize ad campaigns effectively
                      </p>
                    </div>
                  </div>
                  <DataFlowArrow delay={0.3} className="top-1/2 -right-5" />
                </div>

                {/* Shopify */}
                <div className="group relative">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                        <ShoppingBag className="w-8 h-8 text-gray-600 dark:text-gray-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Shopify
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        E-commerce data and customer insights integration
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Interface Section */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
                Perplexity-Like Chat Interface
              </h2>
              <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
                  {/* Chat Header */}
                  <div className="bg-gradient-to-r from-gray-600 to-gray-800 p-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                        <Brain className="w-6 h-6 text-gray-700" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">
                          AI Campaign Assistant
                        </h3>
                        <p className="text-gray-200 text-sm">
                          Ready to help you create amazing campaigns
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="p-6 space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <MessageSquare className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </div>
                      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 max-w-md">
                        <p className="text-gray-900 dark:text-white">
                          Create a summer sale campaign for my e-commerce store
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 justify-end">
                      <div className="bg-gradient-to-r from-gray-600 to-gray-800 rounded-lg p-3 max-w-md">
                        <p className="text-white">
                          I'll analyze your data sources and create a
                          comprehensive multi-channel campaign strategy...
                        </p>
                      </div>
                      <div className="w-8 h-8 bg-gradient-to-r from-gray-600 to-gray-800 rounded-full flex items-center justify-center">
                        <Brain className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Multi-Channel Campaigns */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
                Multi-Channel Campaign Distribution
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Email */}
                <div className="group">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                        <Mail className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        Email
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Personalized campaigns
                      </p>
                    </div>
                  </div>
                </div>

                {/* SMS */}
                <div className="group">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                        <Smartphone className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        SMS
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Instant messaging
                      </p>
                    </div>
                  </div>
                </div>

                {/* Push */}
                <div className="group">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                        <Bell className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        Push
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Real-time notifications
                      </p>
                    </div>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="group">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300">
                        <MessageSquare className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        WhatsApp
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Global messaging
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Features */}
            <div className="mb-16">
              <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
                Why Choose MarcoPolo?
              </h2>
              <div className="grid md:grid-cols-3 gap-8">
                {/* Feature 1 */}
                <div className="group text-center feature-card animate-fade-in-up">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover-lift border border-gray-200 dark:border-gray-700">
                    <div className="w-16 h-16 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 animate-glow">
                      <Zap className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                      Lightning Fast
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Generate complete campaigns in seconds, not hours. Our AI
                      processes your data and creates optimized strategies
                      instantly.
                    </p>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="group text-center feature-card animate-fade-in-up">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover-lift border border-gray-200 dark:border-gray-700">
                    <div className="w-16 h-16 bg-gradient-to-r from-gray-700 to-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 animate-glow">
                      <Target className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                      Data-Driven
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Every campaign is built on real data from your connected
                      sources. No guesswork, just proven strategies.
                    </p>
                  </div>
                </div>

                {/* Feature 3 */}
                <div className="group text-center feature-card animate-fade-in-up">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover-lift border border-gray-200 dark:border-gray-700">
                    <div className="w-16 h-16 bg-gradient-to-r from-gray-800 to-gray-900 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 animate-glow">
                      <Rocket className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                      Multi-Channel
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Deploy across Email, SMS, Push Notifications, and WhatsApp
                      simultaneously. Reach your audience everywhere.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="text-center">
              <div className="bg-gradient-to-r from-gray-700 to-gray-900 rounded-2xl p-8 shadow-2xl">
                <h2 className="text-3xl font-bold text-white mb-4">
                  Ready to Transform Your Marketing?
                </h2>
                <p className="text-gray-200 mb-6 max-w-2xl mx-auto">
                  Join thousands of marketers who are already using AI to
                  create, optimize, and scale their campaigns across multiple
                  channels.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href={user ? "/dashboard" : "/auth/signin"}
                    className="bg-white text-gray-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    {user ? "Go to Dashboard" : "Get Started Free"}
                  </Link>
                  <Link
                    href="/chat"
                    className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-gray-800 transition-all duration-300"
                  >
                    Try AI Assistant
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(5deg);
          }
        }

        @keyframes pulse-slow {
          0%,
          100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.8;
          }
        }

        @keyframes draw {
          from {
            stroke-dasharray: 1000;
            stroke-dashoffset: 1000;
          }
          to {
            stroke-dasharray: 1000;
            stroke-dashoffset: 0;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        @keyframes glow {
          0%,
          100% {
            box-shadow: 0 0 20px rgba(107, 114, 128, 0.5);
          }
          50% {
            box-shadow: 0 0 40px rgba(107, 114, 128, 0.8);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }

        .animate-draw {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: draw 2s ease-in-out forwards;
        }

        .animate-shimmer {
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.2),
            transparent
          );
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }

        .animate-glow {
          animation: glow 2s ease-in-out infinite;
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }

        /* Staggered animations for cards */
        .feature-card:nth-child(1) {
          animation-delay: 0.1s;
        }
        .feature-card:nth-child(2) {
          animation-delay: 0.2s;
        }
        .feature-card:nth-child(3) {
          animation-delay: 0.3s;
        }

        /* Hover effects */
        .hover-lift:hover {
          transform: translateY(-8px) scale(1.02);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Gradient text animation - removed since we're using grayscale */
      `}</style>
    </main>
  );
}
