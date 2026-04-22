import React, { useState, useEffect, useMemo } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Concert } from '../types';
import { ConcertCard } from '../components/ConcertCard';
import { Stats } from '../components/Stats';
import { Plus, Search, Filter, PieChart, List } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export function Home() {
  const [user] = useAuthState(auth);
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, past, future
  const [viewMode, setViewMode] = useState<'list' | 'stats'>('list');

  const yearlyStats = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const thisYear = concerts.filter(c => c.date.toDate().getFullYear() === currentYear);
    const totalExpense = thisYear.reduce((sum, c) => sum + (c.price || 0), 0);
    const avgROI = thisYear.length > 0 
      ? (thisYear.reduce((sum, c) => sum + (c.rating || 0), 0) / thisYear.length).toFixed(1) 
      : '0';
    return {
      count: thisYear.length,
      expense: totalExpense,
      roi: avgROI,
      year: currentYear
    };
  }, [concerts]);

  useEffect(() => {
    if (!user) {
      setConcerts([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'concerts'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Concert[];
      setConcerts(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredConcerts = concerts.filter(c => {
    const matchesSearch = 
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.performer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.genre.toLowerCase().includes(searchTerm.toLowerCase());
    
    const isPast = c.date.toDate() < new Date();
    const matchesFilter = 
      filterType === 'all' || 
      (filterType === 'past' && isPast) || 
      (filterType === 'future' && !isPast);

    return matchesSearch && matchesFilter;
  });

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
        <h1 className="serif text-5xl font-bold tracking-tight text-natural-primary">聲存存摺</h1>
        <p className="text-xl text-natural-text/60 max-w-md font-sans font-light italic">
          紀錄您生命中的每一場交響與悸動。<br />
          請先登入以開始您的音樂收藏行程。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4 flex-1">
          <header className="flex items-center gap-4">
            <div>
              <h1 className="serif text-4xl font-bold text-natural-primary tracking-tight">聲存存摺</h1>
              <span className="text-[10px] font-bold text-natural-accent uppercase tracking-widest block font-sans">AudioBank Statement</span>
            </div>
            <div className="flex bg-natural-bg/50 p-1 rounded-full border border-natural-primary/10">
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-full transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-natural-primary' : 'text-natural-accent/50'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('stats')}
                className={`p-2 rounded-full transition-all ${viewMode === 'stats' ? 'bg-white shadow-sm text-natural-primary' : 'text-natural-accent/50'}`}
              >
                <PieChart className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Yearly Overview Horizontal Scroll */}
          <div className="overflow-x-auto pb-2 scrollbar-none">
            <div className="flex gap-4 min-w-max">
              <div className="bg-white/40 border border-natural-primary/5 px-4 py-3 rounded-2xl flex flex-col min-w-[120px]">
                <span className="text-[10px] font-bold text-natural-accent/50 uppercase tracking-widest">Year Count</span>
                <div className="flex items-baseline gap-1">
                  <span className="serif text-xl font-bold text-natural-primary">{yearlyStats.count}</span>
                  <span className="text-[10px] text-natural-text/40 font-sans">場次</span>
                </div>
              </div>
              <div className="bg-white/40 border border-natural-primary/5 px-4 py-3 rounded-2xl flex flex-col min-w-[160px]">
                <span className="text-[10px] font-bold text-natural-accent/50 uppercase tracking-widest">Year Expense</span>
                <div className="flex items-baseline gap-1">
                  <span className="serif text-xl font-bold text-natural-primary">{yearlyStats.expense.toLocaleString()}</span>
                  <span className="text-[10px] text-natural-text/40 font-sans">NTD</span>
                </div>
              </div>
              <div className="bg-white/40 border border-natural-primary/5 px-4 py-3 rounded-2xl flex flex-col min-w-[120px]">
                <span className="text-[10px] font-bold text-natural-accent/50 uppercase tracking-widest">Avg ROI</span>
                <div className="flex items-baseline gap-1">
                  <span className="serif text-xl font-bold text-natural-primary">{yearlyStats.roi}</span>
                  <span className="text-[10px] text-natural-text/40 font-sans">★</span>
                </div>
              </div>
            </div>
          </div>

          {viewMode === 'list' && (
            <div className="relative group max-w-md">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-natural-text/30 group-focus-within:text-natural-primary transition-colors" />
              <input
                type="text"
                placeholder="搜尋演出者、場館、展演名稱..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-4 py-2 bg-transparent border-b border-natural-text/20 focus:outline-none focus:border-natural-primary font-sans transition-all text-sm h-10"
              />
            </div>
          )}
        </div>

        {viewMode === 'list' && (
          <div className="flex items-center gap-4">
            <div className="flex font-sans text-xs font-bold uppercase tracking-widest gap-2">
              {[
                { id: 'all', label: '全部' },
                { id: 'past', label: 'Archived' },
                { id: 'future', label: 'Upcoming' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterType(f.id)}
                  className={`pill ${filterType === f.id ? 'pill-active' : 'hover:bg-white/50'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <Link
              to="/add"
              className="p-3 bg-natural-primary text-white rounded-full shadow-lg shadow-natural-primary/20 hover:scale-105 transition-all active:scale-95"
            >
              <Plus className="w-5 h-5" />
            </Link>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-natural-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : viewMode === 'stats' ? (
        <Stats concerts={concerts} />
      ) : filteredConcerts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {filteredConcerts.map(concert => (
                <div key={concert.id}>
                  <ConcertCard concert={concert} />
                </div>
              ))}
            </AnimatePresence>
        </div>
      ) : (
        <div className="bg-white/50 rounded-3xl p-12 text-center border-2 border-dashed border-natural-primary/10">
          <p className="text-natural-text/30 font-sans italic">尚無符合條件的展演紀錄</p>
        </div>
      )}
    </div>
  );
}
