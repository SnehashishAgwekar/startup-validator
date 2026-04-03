import React from 'react';
import { Target } from 'lucide-react';

interface ScoreCardProps {
  score: number;
  verdict: string;
}

export default function ScoreCard({ score, verdict }: ScoreCardProps) {
  // Determine color class based on score
  let scoreClass = 'score-poor';
  if (score >= 80) scoreClass = 'score-excellent';
  else if (score >= 60) scoreClass = 'score-good';
  else if (score >= 40) scoreClass = 'score-average';

  return (
    <div className="card score-card mt-8 fade-in">
      <h3 className="card-title justify-center mb-6">
        <Target size={28} className="text-primary-color" />
        Validation Score
      </h3>
      
      <div className="score-mega-container animate-pulse-slow">
        <div className="score-gradient-text">
          {score}<span className="score-max">/100</span>
        </div>
      </div>
      
      <div className="mt-6 verdict-box">
        <h4 className="verdict-label uppercase tracking-widest text-muted text-sm font-semibold mb-3">Final Verdict</h4>
        <p className="verdict-text mx-auto">{verdict}</p>
      </div>
    </div>
  );
}
