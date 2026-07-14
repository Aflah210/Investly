import React, { useState, useMemo } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Dropdown from '../components/ui/Dropdown';
import { toast } from '../components/ui/Toast';
import { 
  IoSearch, 
  IoBookmark, 
  IoBookmarkOutline, 
  IoSparkles, 
  IoNewspaper,
  IoShareSocial
} from 'react-icons/io5';

const initialNews = [
  {
    id: 1,
    symbol: 'RELIANCE',
    headline: 'Reliance Industries Plans ₹25,000 Crore Expansion in Solar Gigafactories',
    summary: 'RIL is accelerating its clean energy projects at Jamnagar with capital infusions targeted at high efficiency solar modules and battery storage systems over the next 18 months.',
    aiSummary: 'Capital spending program is long-term margin accretive. Expect clean energy revenue stream to contribute 15% to EBITDA by FY28. Trend represents highly favorable accumulation metrics.',
    sentiment: 'Bullish',
    source: 'Financial Intelligence Feed',
    time: '2h ago'
  },
  {
    id: 2,
    symbol: 'TCS',
    headline: 'TCS Bags $1.5 Billion Cloud Migration Deal with European Telecom Group',
    summary: 'Tata Consultancy Services has secured a multi-year IT infrastructure and application modernization contract, bolstering its digital operations segment in Europe.',
    aiSummary: 'Largest contract win in Europe this quarter. ROE metrics expected to hold firm at 29%. Tech indicators remain fundamentally solid.',
    sentiment: 'Bullish',
    source: 'Tech Ledger stream',
    time: '4h ago'
  },
  {
    id: 3,
    symbol: 'HDFCBANK',
    headline: 'RBI Imposes Minor Operational Penalty of ₹1.5 Crore on HDFC Bank',
    summary: 'The central bank cited compliance deviations in KYC norms during automated branch migrations. HDFC Bank stated it has implemented corrected protocols.',
    aiSummary: 'Extremely negligible impact on bottom-line margins. Operational standards have been updated. Temporary correction offers a safe entry point.',
    sentiment: 'Neutral',
    source: 'Central Bank Ledger',
    time: '6h ago'
  },
  {
    id: 4,
    symbol: 'TATAMOTORS',
    headline: 'Tata Motors Reports 4% Decline in CV Domestic Wholesale Volumes',
    summary: 'Commercial vehicle sales volume dipped during the past quarter due to slower fleet expansions and infrastructural rain delays in crucial states.',
    aiSummary: 'Short term cyclical slowdown. Long term EV passenger car transition acts as a structural buffer. Downside risks remain mitigated.',
    sentiment: 'Bearish',
    source: 'Automotive Journal',
    time: '12h ago'
  },
  {
    id: 5,
    symbol: 'WIPRO',
    headline: 'Wipro Collaborates with NVIDIA to Launch GenAI Healthcare Automation Tools',
    summary: 'Wipro will integrate NVIDIA AI Enterprise software into its automation segments, allowing clinical clients to parse patient files with LLM agents.',
    aiSummary: 'Expands digital software moats. Partnership increases AI score weightings and long-term valuation indexes. Bullish crossover indicators active.',
    sentiment: 'Bullish',
    source: 'Silicon Intelligence Feed',
    time: '1 day ago'
  }
];

const MarketNews = () => {
  const [newsList, setNewsList] = useState(initialNews);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSentiment, setSelectedSentiment] = useState('ALL'); // ALL, Bullish, Bearish, Neutral
  const [bookmarks, setBookmarks] = useState([1, 3]); // Mock bookmarked IDs

  const handleBookmarkToggle = (id) => {
    const isBookmarked = bookmarks.includes(id);
    if (isBookmarked) {
      setBookmarks(prev => prev.filter(b => b !== id));
      toast.info("Removed article from bookmarks.");
    } else {
      setBookmarks(prev => [...prev, id]);
      toast.success("Bookmarked article successfully!");
    }
  };

  const handleShare = (headline) => {
    navigator.clipboard.writeText(`Investly Market Insight: ${headline}`);
    toast.success("News link copied to clipboard!");
  };

  // Filtered news list
  const filteredNews = useMemo(() => {
    return newsList.filter(news => {
      const matchesSearch = news.headline.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            news.symbol.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSentiment = selectedSentiment === 'ALL' || news.sentiment === selectedSentiment;
      
      return matchesSearch && matchesSentiment;
    });
  }, [newsList, searchTerm, selectedSentiment]);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-text-primary tracking-tight">Market News & Analysis</h1>
        <p className="text-muted text-sm mt-1">AI-summarized news feed and sentiment metrics on core assets.</p>
      </div>

      {/* Query Filters */}
      <div className="p-4 bg-card-bg/40 border border-border-color/30 rounded-custom flex flex-col sm:flex-row gap-4">
        <div className="flex-1 max-w-md">
          <Input 
            icon={IoSearch}
            placeholder="Search news by keyword or stock symbol..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Dropdown 
            options={[
              { value: 'ALL', label: 'All Sentiment' },
              { value: 'Bullish', label: 'Bullish Trends (▲)' },
              { value: 'Bearish', label: 'Bearish Risks (▼)' },
              { value: 'Neutral', label: 'Neutral Signals' },
            ]}
            value={selectedSentiment}
            onChange={setSelectedSentiment}
          />
        </div>
      </div>

      {/* News Listings */}
      {filteredNews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredNews.map((news) => {
            const isBookmarked = bookmarks.includes(news.id);
            const sentimentColors = {
              Bullish: 'success',
              Bearish: 'danger',
              Neutral: 'secondary'
            };

            return (
              <Card 
                key={news.id}
                title={news.headline}
                subtitle={`${news.source} • ${news.time}`}
                action={
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleBookmarkToggle(news.id)}
                      className="p-1 rounded-lg text-muted hover:text-warning hover:bg-secondary-bg transition-colors"
                      title={isBookmarked ? "Remove bookmark" : "Save article"}
                    >
                      {isBookmarked ? <IoBookmark className="w-4 h-4 text-warning" /> : <IoBookmarkOutline className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => handleShare(news.headline)}
                      className="p-1 rounded-lg text-muted hover:text-text-primary hover:bg-secondary-bg transition-colors"
                      title="Share article"
                    >
                      <IoShareSocial className="w-4 h-4" />
                    </button>
                  </div>
                }
                className="flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Symbol Tag and Sentiment */}
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">{news.symbol}</Badge>
                    <Badge variant={sentimentColors[news.sentiment]}>{news.sentiment}</Badge>
                  </div>

                  {/* Summary */}
                  <p className="text-xs text-text-secondary leading-relaxed font-medium">
                    {news.summary}
                  </p>

                  {/* AI impact takeaway */}
                  <div className="p-4 bg-secondary-bg/40 border border-border-color/30 rounded-lg space-y-1.5 border-l-2 border-l-primary-accent">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-secondary-accent uppercase tracking-wider">
                      <IoSparkles />
                      AI Impact Takeaway
                    </div>
                    <p className="text-[11px] text-muted leading-relaxed font-medium">
                      {news.aiSummary}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="p-12 border border-dashed border-border-color/30 rounded-custom text-center text-muted">
          No news articles found matching filter settings.
        </div>
      )}

    </div>
  );
};

export default MarketNews;
