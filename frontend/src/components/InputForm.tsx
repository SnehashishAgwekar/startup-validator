import React, { useState, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { StartupIdea } from '../types';

interface InputFormProps {
  onSubmit: (idea: StartupIdea) => void;
  isLoading: boolean;
}

export default function InputForm({ onSubmit, isLoading }: InputFormProps) {
  const [idea, setIdea] = useState('');
  const [industry, setIndustry] = useState('');
  const [target, setTarget] = useState('');

  useEffect(() => {
    const savedIdea = localStorage.getItem("selectedIdea");
    if (savedIdea) {
      setIdea(savedIdea);
      localStorage.removeItem("selectedIdea");
      
      // Auto-scroll to the form section so the user sees the prefilled content
      setTimeout(() => {
        document.getElementById('input-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea || !industry || !target) return;
    onSubmit({ idea, industry, target });
  };

  return (
    <div id="input-section" className="card fade-in" style={{ padding: '3rem', margin: '4rem auto 2rem', maxWidth: '800px', borderTop: '4px solid var(--primary-color)' }}>
      <div className="text-center mb-6">
        <h2 className="card-title justify-center mx-auto" style={{ borderBottom: 'none', paddingBottom: '0.5rem', fontSize: '1.8rem' }}>
          <Sparkles className="text-primary-color" /> Tell us what you're building
        </h2>
        <p className="prose">We'll synthesize the market data instantly.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="form-group" style={{ marginBottom: '2rem' }}>
          <textarea
            id="idea"
            className="form-input"
            rows={5}
            placeholder="Enter your startup idea..."
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            disabled={isLoading}
            style={{ fontSize: '1.25rem', padding: '1.5rem', lineHeight: '1.6', borderRadius: 'var(--radius-xl)' }}
            required
          />
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="industry" className="form-label text-muted uppercase text-sm tracking-wider" style={{ color: 'var(--text-muted)' }}>Industry Category</label>
            <select
              id="industry"
              className="form-input"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              disabled={isLoading}
              required
            >
              <option value="" disabled>Select Industry</option>
              <option value="SaaS">SaaS / Software</option>
              <option value="E-commerce">E-commerce</option>
              <option value="Fintech">Fintech</option>
              <option value="Healthtech">Healthtech</option>
              <option value="Edtech">Edtech</option>
              <option value="AI/ML">AI & Machine Learning</option>
              <option value="Web3/Crypto">Web3 / Crypto</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="target" className="form-label text-muted uppercase text-sm tracking-wider" style={{ color: 'var(--text-muted)' }}>Target Market</label>
            <select
              id="target"
              className="form-input"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              disabled={isLoading}
              required
            >
              <option value="" disabled>Select Target Market</option>
              <option value="B2B">B2B (Business to Business)</option>
              <option value="B2C">B2C (Business to Consumer)</option>
              <option value="B2B2C">B2B2C</option>
              <option value="Enterprise">Enterprise</option>
              <option value="SMB">SMB (Small/Medium Business)</option>
            </select>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button type="submit" className="btn-primary" style={{ width: '100%', maxWidth: '300px', margin: '0 auto', padding: '1.2rem 2rem', fontSize: '1.15rem' }} disabled={isLoading || !idea || !industry || !target}>
            {isLoading ? 'Agents Analyzing...' : (
              <>
                Finalize & Validate
                <Send size={20} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
