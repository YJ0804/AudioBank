import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { db, auth, storage } from '../lib/firebase';
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuthState } from 'react-firebase-hooks/auth';
import { ArrowLeft, Save, Upload, X, Loader2, Youtube, PlusCircle, MinusCircle } from 'lucide-react';
import { motion } from 'motion/react';

export function ConcertForm() {
  const { id } = useParams<{ id: string }>();
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    performer: '',
    genre: '',
    date: '',
    venue: '',
    seat: '',
    repertoire: '',
    programList: [{ title: '', youtubeLink: '' }],
    notes: '',
    price: '',
    duration: '',
    rating: '5',
    coverUrl: '',
    certUrl: '',
    youtubeLinks: ['']
  });

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [certFile, setCertFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [certPreview, setCertPreview] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit && user) {
      async function fetchConcert() {
        try {
          const docSnap = await getDoc(doc(db, 'concerts', id));
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.userId !== user?.uid) {
              navigate('/');
              return;
            }
            const dateObj = data.date.toDate();
            // Format for datetime-local input
            const dateStr = dateObj.toISOString().slice(0, 16);
            
            setFormData({
              title: data.title,
              performer: data.performer,
              genre: data.genre,
              date: dateStr,
              venue: data.venue,
              seat: data.seat,
              repertoire: data.repertoire || '',
              programList: data.programList && data.programList.length > 0 
                ? data.programList 
                : [{ title: '', youtubeLink: '' }],
              notes: data.notes,
              price: data.price !== undefined ? data.price.toString() : '',
              duration: data.duration !== undefined ? data.duration.toString() : '',
              rating: data.rating !== undefined ? data.rating.toString() : '5',
              coverUrl: data.coverUrl || '',
              certUrl: data.certUrl || data.imageUrl || '',
              youtubeLinks: data.youtubeLinks || ['']
            });
            if (data.coverUrl) setCoverPreview(data.coverUrl);
            if (data.certUrl || data.imageUrl) setCertPreview(data.certUrl || data.imageUrl);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setFetching(false);
        }
      }
      fetchConcert();
    }
  }, [id, isEdit, user, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'cert') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'cover') {
        setCoverFile(file);
        setCoverPreview(URL.createObjectURL(file));
      } else {
        setCertFile(file);
        setCertPreview(URL.createObjectURL(file));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      let coverUrl = formData.coverUrl;
      let certUrl = formData.certUrl;

      if (coverFile) {
        const storageRef = ref(storage, `covers/${user.uid}/${Date.now()}_${coverFile.name}`);
        const snapshot = await uploadBytes(storageRef, coverFile);
        coverUrl = await getDownloadURL(snapshot.ref);
      }

      if (certFile) {
        const storageRef = ref(storage, `certs/${user.uid}/${Date.now()}_${certFile.name}`);
        const snapshot = await uploadBytes(storageRef, certFile);
        certUrl = await getDownloadURL(snapshot.ref);
      }

      const payload = {
        userId: user.uid,
        title: formData.title,
        performer: formData.performer,
        genre: formData.genre,
        date: new Date(formData.date),
        venue: formData.venue,
        seat: formData.seat,
        repertoire: formData.repertoire,
        programList: formData.programList.filter(p => p.title.trim() !== ''),
        notes: formData.notes,
        price: formData.price ? Number(formData.price) : 0,
        duration: formData.duration ? Number(formData.duration) : 0,
        rating: Number(formData.rating),
        coverUrl,
        certUrl,
        youtubeLinks: formData.youtubeLinks.filter(link => link.trim() !== ''),
        updatedAt: serverTimestamp()
      };

      if (isEdit) {
        await updateDoc(doc(db, 'concerts', id), payload);
      } else {
        await addDoc(collection(db, 'concerts'), {
          ...payload,
          createdAt: serverTimestamp()
        });
      }

      navigate('/');
    } catch (err) {
      console.error(err);
      alert('儲存失敗，請檢查欄位格式');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="flex justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-natural-primary" />
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-8"
    >
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-sm text-natural-text/40 hover:text-natural-primary transition-colors font-sans font-bold uppercase tracking-widest">
          <ArrowLeft className="w-4 h-4" />
          Cancel 取消
        </Link>
        <h1 className="serif text-3xl font-bold text-natural-primary">{isEdit ? '編輯展演紀錄' : '紀錄新展演'}</h1>
        <div className="w-10"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-10 rounded-3xl shadow-sm border border-natural-primary/10 font-sans">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="col-span-full space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Concert Title 展演名稱 *</label>
            <input
              required
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
              placeholder="e.g.絢麗系列 — 角野隼斗HUMAN UNIVERSE 世界巡演"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Performer 演出者</label>
            <input
              type="text"
              value={formData.performer}
              onChange={(e) => setFormData({ ...formData, performer: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
              placeholder="e.g.角野隼斗Hayato Sumino"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Genre 音樂類型</label>
            <input
              type="text"
              value={formData.genre}
              onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
              placeholder="e.g.Classical, K-POP, Jazz"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Date & Time 演出時間 *</label>
            <input
              required
              type="datetime-local"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Venue 演出場地</label>
            <input
              type="text"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
              placeholder="e.g.國家音樂廳 演奏廳"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Seat Number 席次</label>
            <input
              type="text"
              value={formData.seat}
              onChange={(e) => setFormData({ ...formData, seat: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
              placeholder="e.g. 2F 5排 12號"
            />
          </div>

          <div className="space-y-2 text-natural-primary">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Ticket Price 票價 (NTD)</label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
              placeholder="e.g. 3200"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Duration 演出時長 (分鐘)</label>
            <input
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="w-full px-1 py-2 bg-transparent border-b border-natural-primary/15 focus:outline-none focus:border-natural-primary transition-all text-natural-text"
              placeholder="e.g. 120"
            />
          </div>

          <div className="col-span-full space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Mental ROI 精神回報率 (1-10)</label>
              <span className="text-xl font-bold text-natural-primary serif">{formData.rating}</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={formData.rating}
              onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
              className="w-full h-2 bg-natural-bg rounded-lg appearance-none cursor-pointer accent-natural-primary"
            />
            <div className="flex justify-between text-[10px] text-natural-accent uppercase tracking-tighter opacity-50 font-bold">
              <span>Low</span>
              <span>Exceptional</span>
            </div>
          </div>

          <div className="col-span-full space-y-4">
            <div className="flex flex-col md:flex-row md:items-end gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Visual Cover 展演視覺圖</label>
                <div className="relative group">
                  {coverPreview ? (
                    <div className="relative rounded-2xl overflow-hidden aspect-video border border-natural-primary/10 shadow-sm bg-natural-bg">
                      <img src={coverPreview} className="w-full h-full object-cover" alt="Cover Preview" />
                      <button
                        type="button"
                        onClick={() => { setCoverFile(null); setCoverPreview(''); setFormData({ ...formData, coverUrl: '' }); }}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-natural-primary/10 rounded-2xl cursor-pointer bg-natural-bg/20 hover:bg-white transition-all group">
                      <Upload className="w-6 h-6 text-natural-accent/30 group-hover:text-natural-primary transition-colors mb-2" />
                      <span className="text-[10px] uppercase font-bold tracking-widest text-natural-accent/50 group-hover:text-natural-primary transition-colors">Upload Visual 圖檔上傳</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'cover')} />
                    </label>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-2">
                <label className="text-[10px] font-bold text-natural-accent/40 uppercase tracking-widest">Or Visual URL 或 視覺圖網址</label>
                <input
                  type="url"
                  value={formData.coverUrl}
                  onChange={(e) => {
                    setFormData({ ...formData, coverUrl: e.target.value });
                    if (e.target.value) setCoverPreview(e.target.value);
                  }}
                  className="w-full px-1 py-1.5 bg-transparent border-b border-natural-primary/10 focus:outline-none focus:border-natural-primary transition-all text-xs italic text-natural-text/60"
                  placeholder="https://example.com/poster.jpg"
                />
                <p className="text-[9px] text-natural-accent/40 italic">※ 直接貼上官方視覺圖網址</p>
              </div>
            </div>
          </div>

          <div className="col-span-full space-y-4">
            <div className="flex flex-col md:flex-row md:items-end gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Certification 認證照片/票夾照片</label>
                <div className="relative group">
                  {certPreview ? (
                    <div className="relative rounded-2xl overflow-hidden aspect-video border border-natural-primary/10 shadow-sm bg-natural-bg">
                      <img src={certPreview} className="w-full h-full object-cover" alt="Cert Preview" />
                      <button
                        type="button"
                        onClick={() => { setCertFile(null); setCertPreview(''); setFormData({ ...formData, certUrl: '' }); }}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-natural-primary/10 rounded-2xl cursor-pointer bg-natural-bg/20 hover:bg-white transition-all group">
                      <Upload className="w-6 h-6 text-natural-accent/30 group-hover:text-natural-primary transition-colors mb-2" />
                      <span className="text-[10px] uppercase font-bold tracking-widest text-natural-accent/50 group-hover:text-natural-primary transition-colors">Upload Certification 認證上傳</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'cert')} />
                    </label>
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-2">
                <label className="text-[10px] font-bold text-natural-accent/40 uppercase tracking-widest">Or Certification URL 或 認證照片網址</label>
                <input
                  type="url"
                  value={formData.certUrl}
                  onChange={(e) => {
                    setFormData({ ...formData, certUrl: e.target.value });
                    if (e.target.value) setCertPreview(e.target.value);
                  }}
                  className="w-full px-1 py-1.5 bg-transparent border-b border-natural-primary/10 focus:outline-none focus:border-natural-primary transition-all text-xs italic text-natural-text/60"
                  placeholder="https://example.com/ticket.jpg"
                />
                <p className="text-[9px] text-natural-accent/40 italic">※ 可上傳自己的票券拍照或貼上雲端網址</p>
              </div>
            </div>
          </div>

          <div className="col-span-full space-y-6">
            <div className="flex items-center justify-between border-b border-natural-bg pb-2">
              <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest flex items-center gap-2">
                <Youtube className="w-4 h-4 text-red-600 opacity-60" />
                Program List 演出曲目
              </label>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, programList: [...formData.programList, { title: '', youtubeLink: '' }] })}
                className="pill flex items-center gap-1 hover:pill-active"
              >
                <PlusCircle className="w-3 h-3" />
                ADD PIECE
              </button>
            </div>
            <div className="space-y-6">
              {formData.programList.map((item, index) => (
                <div key={index} className="space-y-2 p-4 bg-natural-bg/10 rounded-2xl border border-natural-primary/5">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const newList = [...formData.programList];
                        newList[index].title = e.target.value;
                        setFormData({ ...formData, programList: newList });
                      }}
                      className="flex-1 px-1 py-1 bg-transparent border-b border-natural-primary/10 focus:outline-none focus:border-natural-primary transition-all text-sm font-medium"
                      placeholder={`Piece ${index + 1} e.g. Chopin: Polonaise in A-flat major, Op. 53 "Heroic"`}
                    />
                    {formData.programList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newList = formData.programList.filter((_, i) => i !== index);
                          setFormData({ ...formData, programList: newList });
                        }}
                        className="p-1 text-natural-accent/20 hover:text-red-400 transition-colors"
                      >
                        <MinusCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Youtube className="w-3 h-3 text-red-600/40" />
                    <input
                      type="url"
                      value={item.youtubeLink}
                      onChange={(e) => {
                        const newList = [...formData.programList];
                        newList[index].youtubeLink = e.target.value;
                        setFormData({ ...formData, programList: newList });
                      }}
                      className="flex-1 px-1 py-1 bg-transparent border-b border-natural-primary/5 focus:outline-none focus:border-natural-primary transition-all text-xs italic text-natural-text/40"
                      placeholder="YouTube Link (Optional)"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-full space-y-2">
            <label className="text-[10px] font-bold text-natural-accent uppercase tracking-widest">Journal 心得隨筆</label>
            <textarea
              rows={5}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-natural-bg/20 border border-natural-primary/5 focus:outline-none focus:bg-white transition-all resize-none italic font-sans text-sm text-natural-text/70"
              placeholder="分享當下的感動..."
            />
          </div>
        </div>

        <div className="pt-6 border-t border-natural-bg">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-natural-primary text-white rounded-full font-bold tracking-widest uppercase flex items-center justify-center gap-2 hover:bg-natural-primary/90 disabled:opacity-50 transition-all shadow-lg shadow-natural-primary/20"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {isEdit ? 'Update Entry 更新紀錄' : 'Confirm Deposit 確認存款'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
