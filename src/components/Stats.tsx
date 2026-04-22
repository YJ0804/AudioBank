import React, { useMemo } from 'react';
import { Concert } from '../types';
import { motion } from 'motion/react';
import { TrendingUp, Award, MapPin, Music, DollarSign, Heart, Star } from 'lucide-react';

interface StatsProps {
  concerts: Concert[];
}

export function Stats({ concerts }: StatsProps) {
  const availableYears = useMemo(() => {
    const years = new Set<number>();
    
    concerts.forEach(c => {
      years.add(c.date.toDate().getFullYear());
    });
    
    // If no data, at least show current year as default
    if (years.size === 0) {
      years.add(new Date().getFullYear());
    }
    
    return Array.from(years).sort((a, b) => b - a);
  }, [concerts]);

  const [selectedYear, setSelectedYear] = React.useState(availableYears[0]);

  // Sync selectedYear if concerts change (e.g. first data added)
  React.useEffect(() => {
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0]);
    }
  }, [availableYears, selectedYear]);

  const stats = useMemo(() => {
    const thisYearConcerts = concerts.filter(c => c.date.toDate().getFullYear() === selectedYear);

    const totalExpense = thisYearConcerts.reduce((sum, c) => sum + (c.price || 0), 0);
    
    // Membership Tiers
    let tier = '青銅會員';
    let tierColor = 'text-orange-700 bg-orange-50';
    if (totalExpense >= 100000) {
      tier = '黑鑽會員';
      tierColor = 'text-neutral-900 bg-neutral-200';
    } else if (totalExpense >= 50000) {
      tier = '鑽石會員';
      tierColor = 'text-blue-700 bg-blue-50';
    } else if (totalExpense >= 30000) {
      tier = '白銀會員';
      tierColor = 'text-slate-500 bg-slate-50';
    } else if (totalExpense >= 10000) {
      tier = '黃金會員';
      tierColor = 'text-yellow-600 bg-yellow-50';
    }

    // Venues
    const venues = thisYearConcerts.reduce((acc, c) => {
      acc[c.venue] = (acc[c.venue] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const sortedVenues = Object.entries(venues).sort((a, b) => b[1] - a[1]);
    const topVenue = sortedVenues[0]?.[0] || 'N/A';

    // Genres
    const genres = thisYearConcerts.reduce((acc, c) => {
      acc[c.genre] = (acc[c.genre] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const sortedGenres = Object.entries(genres).sort((a, b) => b[1] - a[1]);
    const topGenre = sortedGenres[0]?.[0] || 'N/A';

    // Avg ROI
    const avgROI = thisYearConcerts.length > 0
      ? (thisYearConcerts.reduce((sum, c) => sum + (c.rating || 0), 0) / thisYearConcerts.length).toFixed(1)
      : '0';

    // Avg Happiness Price
    const totalDuration = thisYearConcerts.reduce((sum, c) => sum + (c.duration || 0), 0);
    const avgHappinessPrice = totalDuration > 0
      ? (totalExpense / totalDuration).toFixed(1)
      : '0';

    // Total Songs
    const totalSongs = thisYearConcerts.reduce((sum, c) => {
      if (c.programList && c.programList.length > 0) {
        return sum + c.programList.length;
      }
      const songs = c.repertoire ? c.repertoire.split(/\n|,/).filter(s => s.trim()).length : 0;
      return sum + songs;
    }, 0);
    const avgCostPerSong = totalSongs > 0 ? (totalExpense / totalSongs).toFixed(0) : '0';

    return {
      totalExpense,
      tier,
      tierColor,
      topVenue,
      topGenre,
      avgROI,
      avgHappinessPrice,
      avgCostPerSong,
      count: thisYearConcerts.length,
      totalSongs
    };
  }, [concerts, selectedYear]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="serif text-3xl font-bold text-natural-primary">年度聲存報告</h2>
          <p className="text-sm text-natural-text/50 font-sans italic tracking-wide">
            Your Auditory Asset Statement for {selectedYear}
          </p>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {availableYears.map(year => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                selectedYear === year 
                ? 'bg-natural-primary text-white border-natural-primary' 
                : 'bg-white text-natural-accent/60 border-natural-primary/10 hover:border-natural-primary/30'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Membership Card */}
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="col-span-full md:col-span-1 bg-white p-8 rounded-3xl shadow-sm border border-natural-primary/10 flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Award className="w-32 h-32" />
          </div>
          <div className="space-y-4">
            <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${stats.tierColor}`}>
              Membership Tier
            </div>
            <div className="serif text-4xl font-bold text-natural-text">{stats.tier}</div>
          </div>
          <div className="mt-12">
            <div className="text-[10px] text-natural-accent font-bold uppercase tracking-widest mb-1">Yearly Investment</div>
            <div className="serif text-3xl font-bold text-natural-primary">NT$ {stats.totalExpense.toLocaleString()}</div>
          </div>
        </motion.div>

        {/* ROI Stats */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-natural-primary/10 space-y-6">
          <div className="flex items-center gap-3 text-natural-accent">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">Efficiency 投資效益</span>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Avg Mental ROI</div>
              <div className="flex items-center gap-2">
                <span className="serif text-2xl font-bold text-natural-text">{stats.avgROI}</span>
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              </div>
            </div>
            <div>
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Happiness Price</div>
              <div className="serif text-2xl font-bold text-natural-text">NT$ {stats.avgHappinessPrice} <span className="text-xs opacity-50">/ min</span></div>
            </div>
            <div>
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Cost Per Track</div>
              <div className="serif text-2xl font-bold text-natural-text">NT$ {stats.avgCostPerSong} <span className="text-xs opacity-50">/ song</span></div>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-natural-primary/10 space-y-6">
          <div className="flex items-center gap-3 text-natural-accent">
            <Heart className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">Curiosity 偏好分析</span>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-natural-bg flex items-center justify-center">
                <Music className="w-5 h-5 text-natural-primary" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Top Genre</div>
                <div className="serif text-lg font-bold text-natural-text">{stats.topGenre}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-natural-bg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-natural-primary" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Favorite Venue</div>
                <div className="serif text-lg font-bold text-natural-text">{stats.topVenue}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-natural-bg flex items-center justify-center">
                <Music className="w-5 h-5 text-natural-primary" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Asset Count</div>
                <div className="serif text-lg font-bold text-natural-text">{stats.count} 场展演 / {stats.totalSongs} 首曲目</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-natural-primary/5 p-8 rounded-3xl border border-natural-primary/10 text-center space-y-2">
        <p className="text-sm font-sans italic text-natural-text/60">
          「聲音是無形的資產，每一次紀錄都是對靈魂的儲蓄。」
        </p>
      </div>
    </div>
  );
}
