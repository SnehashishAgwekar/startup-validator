import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loader() {
  return (
    <div className="card text-center fade-in mt-8" style={{ padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div className="animate-spin mb-4" style={{ display: 'flex', justifyContent: 'center', color: 'var(--primary-color)' }}>
        <Loader2 size={56} />
      </div>
      <h3 className="mb-4" style={{ fontSize: '1.5rem', fontWeight: 600, color: "var(--text-primary)" }}>Agents are working...</h3>
      <p style={{ color: "var(--text-secondary)", maxWidth: '500px', margin: '0 auto', lineHeight: '1.6' }}>
        Our AI agents are currently analyzing the market, scoping out competitors, and evaluating your idea. 
        This might take a minute.
      </p>
    </div>
  );
}
