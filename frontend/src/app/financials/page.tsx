'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { ArrowLeft, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FinancialResult } from '@/types';
import Loader from '@/components/Loader';

const API_URL = "http://127.0.0.1:8000";

function FinancialsContent() {
  const searchParams = useSearchParams();
  const rawIdea = searchParams.get('idea');
  
  const [idea, setIdea] = useState(rawIdea || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FinancialResult | null>(null);

  useEffect(() => {
    // Automatically generate if idea was passed via URL params
    if (rawIdea && !result && !isLoading) {
      handleGenerate(rawIdea);
    }
  }, [rawIdea]);

  const handleGenerate = async (targetIdea: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post<FinancialResult>(`${API_URL}/financials`, { idea: targetIdea });
      if (response.data && response.data.estimated_revenue) {
        setResult(response.data);
      } else {
        // @ts-ignore
        setError(response.data?.error || "Received unexpected format from the server.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Failed to connect to the backend API.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea) return;
    handleGenerate(idea);
  };

  // Prepare Recharts data format
  const chartData = React.useMemo(() => {
    if (!result) return [];
    return Array.from({ length: 12 }, (_, i) => ({
      month: `Month ${i + 1}`,
      Revenue: result.estimated_revenue[i],
      Cost: result.estimated_cost[i],
      Profit: result.profit[i]
    }));
  }, [result]);

  return (
    <main className="container">
      <Link href="/" className="inline-flex items-center text-secondary hover:text-primary transition-colors mb-6" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="text-center mb-8 fade-in">
        <h1 className="header-title flex items-center justify-center gap-3" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <TrendingUp className="text-primary-color" size={40} />
          Financial Projections
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          12-month automated revenue, cost, and profit trajectories based on your startup idea.
        </p>
      </div>

      {(!result && !isLoading) && (
        <div className="card fade-in mb-8">
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
            <div className="form-group">
              <label htmlFor="idea" className="form-label">Recalculate Projections for Idea</label>
              <textarea
                id="idea"
                className="form-input"
                rows={3}
                placeholder="Enter your startup idea..."
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary mt-2">
              Generate Financials
            </button>
          </form>
        </div>
      )}

      {error && (
        <div className="error-message fade-in mt-8">
          <AlertCircle size={24} />
          <span>{error}</span>
        </div>
      )}

      {isLoading && <Loader />}

      {result && !isLoading && (
        <div className="fade-in">
          {/* Summary Card */}
          <div className="card mb-8">
            <h3 className="card-title">Executive Summary</h3>
            <p className="prose">{result.summary}</p>
          </div>

          {/* Key Metrics row */}
          <div className="grid-2 mb-8">
            <div className="card text-center" style={{ padding: '2rem' }}>
              <h4 className="text-muted text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: 'var(--text-muted)' }}>Break-even Target</h4>
              <div className="score-gradient-text" style={{ fontSize: '3rem' }}>
                {result.break_even_month > 0 && result.break_even_month <= 12 
                  ? `Month ${result.break_even_month}` 
                  : "N/A"
                }
              </div>
            </div>
            <div className="card text-center" style={{ padding: '2rem' }}>
              <h4 className="text-muted text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: 'var(--text-muted)' }}>Year 1 Profit</h4>
              <div className="score-gradient-text" style={{ fontSize: '3rem', background: result.profit[11] >= 0 ? 'linear-gradient(135deg, #06b6d4, #10b981)' : 'linear-gradient(135deg, #f43f5e, #ef4444)' }}>
                ${result.profit[11] > 0 ? (result.profit[11] / 1000).toFixed(1) + 'k' : result.profit[11]}
              </div>
            </div>
          </div>

          {/* Main Chart */}
          <div className="card" style={{ padding: '2rem 1rem' }}>
            <h3 className="card-title px-4">12-Month Trajectory</h3>
            <div style={{ width: '100%', height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#444654" />
                  <XAxis dataKey="month" stroke="#8e8ea0" />
                  <YAxis stroke="#8e8ea0" tickFormatter={(value) => `$${value/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#2a2b32', border: '1px solid #444654', borderRadius: '8px' }}
                    itemStyle={{ fontWeight: 500 }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  {result.break_even_month > 0 && result.break_even_month <= 12 && (
                    <ReferenceLine x={`Month ${result.break_even_month}`} stroke="#10a37f" strokeDasharray="3 3" label={{ position: 'top', value: 'Break-even', fill: '#10a37f' }} />
                  )}
                  <Line type="monotone" dataKey="Revenue" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Cost" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="Profit" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function FinancialsPage() {
  return (
    <React.Suspense fallback={<Loader />}>
      <FinancialsContent />
    </React.Suspense>
  );
}
