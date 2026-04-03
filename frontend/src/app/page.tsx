'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { AlertCircle, Rocket } from 'lucide-react';
import InputForm from '@/components/InputForm';
import ResultCards from '@/components/ResultCards';
import ScoreCard from '@/components/ScoreCard';
import Loader from '@/components/Loader';
import { StartupIdea, ValidationResult, ImprovementResult } from '@/types';

// API base URL configuration
const API_URL = "http://127.0.0.1:8000";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [currentIdea, setCurrentIdea] = useState<string>('');
  
  const [isImproving, setIsImproving] = useState(false);
  const [improvementResult, setImprovementResult] = useState<ImprovementResult | null>(null);
  const [improveError, setImproveError] = useState<string | null>(null);

  const handleValidate = async (ideaData: StartupIdea) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setImprovementResult(null);
    setImproveError(null);
    setCurrentIdea(ideaData.idea);

    try {
      const response = await axios.post<ValidationResult>(`${API_URL}/validate`, ideaData);
      
      // Basic check to see if the response is valid
      if (response.data && response.data.score !== undefined) {
        setResult(response.data);
        // Scroll slightly after loading finishes to reveal results
        setTimeout(() => {
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }, 100);
      } else {
        // @ts-ignore
        if (response.data.error) {
          // @ts-ignore
          setError(response.data.error);
        } else {
          setError("Received unexpected response format from the server.");
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Failed to connect to the backend API.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImprove = async () => {
    setIsImproving(true);
    setImproveError(null);
    try {
      const response = await axios.post<ImprovementResult>(`${API_URL}/improve`, { idea: currentIdea });
      if (response.data && response.data.improved_idea) {
        setImprovementResult(response.data);
      } else {
        // @ts-ignore
        setImproveError(response.data?.error || "Received unexpected response format.");
      }
    } catch (err: any) {
      console.error(err);
      setImproveError(err.response?.data?.error || err.message || "Failed to connect to the backend API.");
    } finally {
      setIsImproving(false);
    }
  };

  return (
    <main className="container">
      {/* SaaS Navbar */}
      <nav className="navbar fade-in">
        <a href="/" className="navbar-logo">IdeaForge</a>
      </nav>

      {/* Hero Section */}
      <header className="hero fade-in">
        <div className="hero-badge">
          ✨ AI-powered startup validator
        </div>
        <h1 className="hero-title">
          Type your idea. See your startup come to life.
        </h1>
        <p className="hero-subtitle">
          Get validation, insights, and projections instantly.
        </p>
        
        <div className="hero-actions">
          <button 
            className="btn-primary" 
            onClick={() => {
              document.getElementById('input-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Validate Idea
          </button>
          <button className="btn-outline" onClick={() => router.push("/ideas")}>
            Browse Ideas
          </button>
        </div>
      </header>

      {/* Main Input Component aligned implicitly below Hero */}
      <InputForm onSubmit={handleValidate} isLoading={isLoading} />

      {error && (
        <div className="error-message fade-in mt-8">
          <AlertCircle size={24} />
          <span>{error}</span>
        </div>
      )}

      {isLoading && <Loader />}

      {result && !isLoading && (
        <div className="fade-in">
          <ResultCards 
            market={result.market} 
            competitor={result.competitor} 
            swot={result.swot} 
          />
          <ScoreCard 
            score={result.score} 
            verdict={result.verdict} 
          />
          <div className="mt-8 text-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', marginBottom: '4rem' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <a href={`/financials?idea=${encodeURIComponent(currentIdea)}`} className="btn-outline" style={{ display: 'inline-flex', width: 'auto', padding: '1rem 1.5rem' }}>
                View Financial Projections
              </a>
              <button 
                onClick={handleImprove} 
                className="btn-primary" 
                disabled={isImproving} 
                style={{ display: 'inline-flex', width: 'auto', padding: '1rem 1.5rem', background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.2)' }}
              >
                {isImproving ? 'Generating...' : 'Improve Idea'}
              </button>
            </div>
            
            {improveError && (
              <div className="error-message fade-in w-full text-left" style={{ width: '100%', maxWidth: '800px' }}>
                <AlertCircle size={24} />
                <span>{improveError}</span>
              </div>
            )}
            
            {improvementResult && (
              <div className="card fade-in" style={{ width: '100%', maxWidth: '800px', textAlign: 'left', borderTop: '4px solid var(--warning-color)' }}>
                <h3 className="card-title mb-6" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                  <Rocket size={24} className="text-warning-color" style={{ color: 'var(--warning-color)' }} />
                  AI Concept Improvement
                </h3>
                <div className="mb-6">
                  <h4 className="text-muted text-sm font-semibold tracking-widest uppercase mb-3">Refined Pitch</h4>
                  <div className="prose" style={{ fontSize: '1.15rem', color: 'var(--text-primary)', padding: '1.5rem', background: 'rgba(0,0,0,0.02)', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)' }}>
                    {improvementResult.improved_idea}
                  </div>
                </div>
                <div>
                  <h4 className="text-muted text-sm font-semibold tracking-widest uppercase mb-3">Strategic Suggestions</h4>
                  <ul className="prose" style={{ listStyleType: 'none', paddingLeft: '0', color: 'var(--text-secondary)' }}>
                    {improvementResult.suggestions.map((s, i) => (
                      <li key={i} className="mb-3 flex items-start gap-3" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '1rem', background: '#fff', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.04)', boxShadow: '0 2px 4px rgba(0,0,0,0.01)' }}>
                        <span style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
