'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Lightbulb } from 'lucide-react';
import Link from 'next/link';

const IDEAS = [
  {
    title: "AI Fitness Coach",
    description: "An AI-powered mobile app that tracks your workouts via camera and gives real-time form correction and adaptive meal plans.",
    industry: "Healthtech"
  },
  {
    title: "Sustainable E-commerce Marketplace",
    description: "A centralized platform verifying and selling exclusively carbon-neutral and sustainable goods, offering supply-chain transparency.",
    industry: "E-commerce"
  },
  {
    title: "AI Resume Analyzer",
    description: "A B2C tool that ingests your resume, queries live job boards, and auto-tunes your bullet points to match ATS scanning systems.",
    industry: "SaaS"
  },
  {
    title: "Smart Expense Tracker",
    description: "Micro-SaaS for freelancers that connects to bank feeds and uses ML to auto-categorize tax deductions.",
    industry: "Fintech"
  },
  {
    title: "AI Travel Planner",
    description: "An AI agent that constructs highly bespoke travel itineraries including live booking integrations, based on a single prompt.",
    industry: "Web3/Crypto" // Using existing dropdown tags for demonstration, could also be SaaS
  }
];

export default function IdeasPage() {
  const router = useRouter();

  const handleSelectIdea = (ideaText: string) => {
    // Save to local storage as requested
    localStorage.setItem("selectedIdea", ideaText);
    // Redirect to home
    router.push("/");
  };

  return (
    <main className="container fade-in">
      <Link href="/" className="inline-flex items-center text-secondary hover:text-primary transition-colors mb-6" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="text-center mb-10">
        <h1 className="hero-title flex items-center justify-center gap-3" style={{ fontSize: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Lightbulb className="text-primary-color" size={40} style={{ color: 'var(--primary-color)' }} />
          Explore Startup Ideas
        </h1>
        <p className="hero-subtitle mb-8 mx-auto" style={{ margin: '1rem auto' }}>
          Select a predefined concept below to instantly load it into the validator.
        </p>
      </div>

      <div className="grid-2">
        {IDEAS.map((idea, index) => (
          <div 
            key={index} 
            className="card" 
            onClick={() => handleSelectIdea(idea.description)}
            style={{ 
              cursor: 'pointer', 
              padding: '2rem', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '1rem',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-hover)';
              e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
              e.currentTarget.style.borderColor = 'var(--border-color)';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                {idea.title}
              </h3>
              <span style={{ 
                background: 'rgba(16, 185, 129, 0.1)', 
                color: 'var(--primary-color)', 
                padding: '0.2rem 0.8rem', 
                borderRadius: '2rem', 
                fontSize: '0.75rem', 
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }}>
                {idea.industry}
              </span>
            </div>
            <p className="prose" style={{ color: 'var(--text-secondary)', fontSize: '1rem', flex: 1 }}>
              {idea.description}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
