import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db, auth } from '../lib/firebase';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Concert } from '../types';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { ArrowLeft, Edit2, Trash2, MapPin, User, Tag, Armchair, Music, Youtube, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

export function ConcertDetail() {
  const { id } = useParams<{ id: string }>();
  const [user] = useAuthState(auth);
  const [concert, setConcert] = useState<Concert | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchConcert() {
      if (!id || !user) return;
      try {
        const docRef = doc(db, 'concerts', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as Omit<Concert, 'id'>;
          if (data.userId !== user.uid) {
            navigate('/');
            return;
          }
          setConcert({ id: docSnap.id, ...data } as Concert);
        } else {
          navigate('/');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchConcert();
  }, [id, user, navigate]);

  const handleDelete = async () => {
    if (!id || !window.confirm('確定要刪除這筆音樂會紀錄嗎？')) return;
    try {
      await deleteDoc(doc(db, 'concerts', id));
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('刪除失敗');
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-brand-olive border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!concert) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-20"
    >
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-sm text-natural-text/40 hover:text-natural-primary transition-colors font-sans font-bold uppercase tracking-widest">
          <ArrowLeft className="w-4 h-4" />
          Archive 展演回顧
        </Link>
        <div className="flex items-center gap-3">
          <Link to={`/edit/${concert.id}`} className="p-3 bg-white border border-natural-primary/10 rounded-2xl hover:bg-neutral-50 transition-colors shadow-sm">
            <Edit2 className="w-5 h-5 text-natural-primary" />
          </Link>
          <button onClick={handleDelete} className="p-3 bg-white border border-natural-primary/10 rounded-2xl hover:bg-neutral-50 transition-colors shadow-sm">
            <Trash2 className="w-5 h-5 text-red-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl p-8 shadow-sm border border-natural-primary/10">
        <div className="space-y-8 md:pr-8 md:border-r border-natural-bg">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="bg-natural-primary text-white text-[10px] px-2 py-0.5 rounded uppercase tracking-tighter">
                {concert.date.toDate() < new Date() ? 'Archived' : 'Confirmed'}
              </span>
              <span className="text-sm text-natural-accent font-medium">{concert.genre}</span>
            </div>
            <h1 className="serif text-5xl text-natural-text leading-tight tracking-tight">
              {concert.title}
            </h1>
            <p className="text-natural-text/50 flex items-center gap-2 font-sans italic">
              <MapPin className="w-4 h-4 text-natural-accent" />
              {concert.venue}
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-natural-accent mb-4 border-b border-natural-bg pb-2">Information 展演資訊</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-natural-bg/50 p-4 rounded-xl border border-natural-primary/5">
                  <div className="text-[10px] uppercase text-gray-400 tracking-widest font-bold mb-1">Performer</div>
                  <div className="serif text-lg text-natural-text">{concert.performer}</div>
                </div>
                <div className="bg-natural-bg/50 p-4 rounded-xl border border-natural-primary/5">
                  <div className="text-[10px] uppercase text-gray-400 tracking-widest font-bold mb-1">席次</div>
                  <div className="serif text-lg text-natural-text">{concert.seat || '未填寫'}</div>
                </div>
                <div className="bg-natural-bg/50 p-4 rounded-xl border border-natural-primary/5">
                  <div className="text-[10px] uppercase text-gray-400 tracking-widest font-bold mb-1">Ticket Price</div>
                  <div className="serif text-lg text-natural-text">NT$ {concert.price?.toLocaleString() || '0'}</div>
                </div>
                <div className="bg-natural-bg/50 p-4 rounded-xl border border-natural-primary/5">
                  <div className="text-[10px] uppercase text-gray-400 tracking-widest font-bold mb-1">Happiness Price</div>
                  <div className="serif text-lg text-natural-text">
                    {concert.price && concert.duration ? `NT$ ${(concert.price / concert.duration).toFixed(1)}/min` : 'N/A'}
                  </div>
                </div>
                <div className="col-span-full bg-natural-primary/5 p-4 rounded-xl border border-natural-primary/10">
                  <div className="flex justify-between items-center mb-1">
                    <div className="text-[10px] uppercase text-natural-accent tracking-widest font-bold">Mental ROI 精神回報率</div>
                    <div className="serif text-xl text-natural-primary font-bold">{concert.rating}/10</div>
                  </div>
                  <div className="w-full bg-natural-bg h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-natural-accent h-full transition-all" 
                      style={{ width: `${(concert.rating || 0) * 10}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-natural-accent mb-4 border-b border-natural-bg pb-2">Program List 演出曲目</h3>
              <div className="space-y-3">
                {concert.programList && concert.programList.length > 0 ? (
                  concert.programList.map((item, idx) => (
                    <div key={idx} className="flex flex-col gap-1 p-3 bg-natural-bg/10 rounded-xl border border-natural-primary/5">
                      <div className="flex justify-between items-start gap-4">
                        <span className="serif text-sm text-natural-text leading-snug">{item.title}</span>
                      </div>
                      {item.youtubeLink && (
                        <a 
                          href={item.youtubeLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-[10px] text-red-600/60 hover:text-red-600 transition-colors uppercase font-bold tracking-wider"
                        >
                          <Youtube className="w-3 h-3" />
                          Listen on YouTube
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="font-sans text-sm italic text-natural-text/70 opacity-50">尚無曲目資訊</div>
                )}
                {concert.repertoire && (
                  <div className="mt-4 pt-4 border-t border-natural-bg border-dashed">
                    <div className="text-[10px] uppercase text-gray-400 tracking-widest font-bold mb-2">Additional Program Notes</div>
                    <div className="font-sans text-xs italic text-natural-text/60 whitespace-pre-wrap leading-relaxed">
                      {concert.repertoire}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8 flex flex-col h-full">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-natural-accent mb-3">Notes 心得隨筆</h3>
            <div className="bg-natural-bg/30 border border-natural-primary/5 p-6 rounded-2xl text-sm italic text-natural-text/70 leading-loose min-h-[160px] font-sans">
              {concert.notes || '尚未撰寫心得...'}
            </div>
          </div>

          <div className="flex-1">
            <h3 className="text-xs font-bold uppercase tracking-widest text-natural-accent mb-3">Certification 認證照片/票夾照片</h3>
            {(concert.certUrl || concert.imageUrl) ? (
              <div className="rounded-2xl overflow-hidden shadow-sm border border-natural-primary/5">
                <img
                  src={concert.certUrl || concert.imageUrl}
                  alt="現場認證"
                  className="w-full h-auto object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <div className="aspect-video bg-natural-bg/50 rounded-2xl border-2 border-dashed border-natural-primary/10 flex flex-col items-center justify-center text-natural-text/20 italic text-xs">
                尚無認證照片
              </div>
            )}
          </div>

          <footer className="mt-auto pt-6 border-t border-natural-bg flex justify-between items-center text-[10px] text-natural-text/30 font-sans tracking-widest uppercase font-bold">
            <div>LAST UPDATED: {format(concert.updatedAt.toDate(), 'yyyy.MM.dd')}</div>
          </footer>
        </div>
      </div>
    </motion.div>
  );
}
