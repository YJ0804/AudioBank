import { Concert } from '../types';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { MapPin, User, Tag, Armchair } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

interface ConcertCardProps {
  concert: Concert;
}

export function ConcertCard({ concert }: ConcertCardProps) {
  const isPast = concert.date.toDate() < new Date();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className={`bg-white rounded-r-3xl rounded-l-lg overflow-hidden concert-card-shadow group border border-natural-primary/5 border-l-4 ${isPast ? 'border-l-neutral-300' : 'border-l-natural-accent'}`}
    >
      <Link to={`/concert/${concert.id}`} className="block">
        <div className="relative aspect-video bg-neutral-200 overflow-hidden">
          {(concert.coverUrl || concert.certUrl) ? (
            <img
              src={concert.coverUrl || concert.certUrl}
              alt={concert.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-natural-text/20">
              <Tag className="w-12 h-12" />
            </div>
          )}
          <div className="absolute top-4 right-4 focus-within:z-10">
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              isPast ? 'bg-neutral-400 text-white' : 'bg-natural-primary text-white'
            }`}>
              {isPast ? 'Archive' : 'Upcoming'}
            </span>
          </div>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[10px] text-natural-accent uppercase tracking-widest font-sans font-bold">
              {concert.genre}
            </div>
            <h3 className="serif text-xl font-bold leading-tight group-hover:text-natural-primary transition-colors text-natural-text">
              {concert.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-1 text-xs text-natural-text/60 font-sans">
            <div className="flex items-center gap-2 font-bold text-natural-accent/80">
              {format(concert.date.toDate(), 'yyyy.MM.dd (eee)', { locale: zhTW })}
            </div>
            <div className="flex items-center gap-2">
              <User className="w-3 h-3 opacity-40" />
              <span className="truncate">{concert.performer}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3 h-3 opacity-40" />
              <span className="truncate">{concert.venue}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
