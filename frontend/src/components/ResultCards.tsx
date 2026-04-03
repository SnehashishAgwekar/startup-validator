import React from 'react';
import { BarChart3, Users, LineChart } from 'lucide-react';

interface ResultCardsProps {
  market: string;
  competitor: string;
  swot: string;
}

// Helper to render markdown-like text nicely
const formatContent = (text: string) => {
  if (!text) return null;
  // This is a naive way to render simple markdown returned by the LLM
  // Since we don't have react-markdown installed to keep things light,
  // we'll split by newlines and handle basic bolding.
  
  const blocks = text.split('\n\n').filter(Boolean);
  
  return (
    <div className="prose">
      {blocks.map((block, idx) => {
        // Handle list items manually if they start with - or *
        if (block.trim().startsWith('- ') || block.trim().startsWith('* ')) {
          const items = block.split('\n').filter(Boolean);
          return (
            <ul key={idx}>
              {items.map((item, i) => {
                const cleanedItem = item.replace(/^[-*]\s/, '');
                return <li key={i} dangerouslySetInnerHTML={{ __html: renderInline(cleanedItem) }} />
              })}
            </ul>
          );
        }
        
        return <p key={idx} dangerouslySetInnerHTML={{ __html: renderInline(block) }} />
      })}
    </div>
  );
};

const renderInline = (text: string) => {
  // Convert **bold** to <strong>bold</strong>
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
};

export default function ResultCards({ market, competitor, swot }: ResultCardsProps) {
  return (
    <div className="mt-8 grid-2 text-primary fade-in">
      {/* Market Research Card */}
      <div className="card">
        <h3 className="card-title">
          <BarChart3 className="text-primary-color" size={24} />
          Market Research
        </h3>
        {formatContent(market)}
      </div>

      {/* Competitor Analysis Card */}
      <div className="card">
        <h3 className="card-title">
          <Users className="text-warning-color" size={24} />
          Competitor Analysis
        </h3>
        {formatContent(competitor)}
      </div>

      {/* SWOT Analysis Card - spans both columns on large screens */}
      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 className="card-title">
          <LineChart className="text-success-color" size={24} />
          SWOT Analysis
        </h3>
        {formatContent(swot)}
      </div>
    </div>
  );
}
