import React, { useState, useEffect } from 'react';
import ParallaxCard from './components/ParallaxCard';
import { GuestEntry } from './types';

// --- PHOTO CONFIGURATION ---
// Make sure these images exist in your public/photos folder
const HERO_PHOTO = "/photo_2025-11-22_07-58-47.jpg"; 

const PILOT_PHOTOS = [
  {
    url: "/photo_2025-11-22_08-12-15.jpg",
    caption: "Calling Air Traffic Control (Grandma) 📞",
  },
  { url: "/photo_2025-11-22_08-12-17.jpg", caption: "Is it cake time yet? ⌚" },
  {
    url: "/photo_2025-11-22_08-12-19.jpg",
    caption: "Emergency landing on the grass 🌱",
  },
];

const PRINCESS_PHOTOS = [
  {
    url: "/photo_2025-11-22_08-11-07.jpg",
    caption: "Tea time with Mr. Bear 🧸",
  },
  {
    url: "/photo_2025-11-22_08-11-50.jpg",
    caption: "Apples are my favorite! 🍎",
  },
  {
    url: "/photo_2025-11-22_08-12-05.jpg",
    caption: "My magical birthday castle ⛺",
  },
  { url: "/photo_2025-11-22_08-11-08.jpg", caption: "I'm officially ONE! ☝️" },
];

const CHIC_PHOTOS = [
  { url: "/photo_2025-11-22_09-49-34.jpg", caption: "Queen of the Throne 👑" },
  { url: "/photo_2025-11-22_09-49-35.jpg", caption: "Best giggles in town 😄" },
  {
    url: "/photo_2025-11-22_09-49-36.jpg",
    caption: "Wait, I get PRESENTS?! 🎁",
  },
];

const FAMILY_PHOTOS = [
  {
    url: "/photo_2025-11-22_08-12-50.jpg",
    caption: "The Flight Crew (Mom & Dad) ❤️",
  },
  { url: "/IMG_0331.JPG", caption: "Wrapped in love" },
];

// --- Icons ---
const HeartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-red-400">
    <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
  </svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 12.75l-3-3m0 0l3-3m-3 3h7.5" />
  </svg>
);

// --- Components ---

const Balloon = ({ color, delay, left, size = "w-16 h-20" }: { color: string, delay: string, left: string, size?: string }) => (
  <div 
    className={`absolute bottom-[-100px] ${size} rounded-[50%] ${color} opacity-60 animate-float z-0 pointer-events-none`}
    style={{ animationDelay: delay, left: left, boxShadow: 'inset -5px -5px 10px rgba(0,0,0,0.1)' }}
  >
    <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-0.5 h-12 bg-gray-400 opacity-50"></div>
  </div>
);

const WishCard: React.FC<{ entry: GuestEntry; className?: string }> = ({ entry, className = "" }) => (
  <div className={`bg-white p-6 rounded-2xl shadow-lg border border-pink-100 flex flex-col justify-between h-full ${className}`}>
    <div>
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-bold text-lg text-gray-800 font-display">{entry.name}</h4>
        <span className="text-xs text-gray-400">{new Date(entry.timestamp).toLocaleDateString()}</span>
      </div>
      <p className="text-gray-600 italic mb-4">"{entry.message}"</p>
    </div>
  </div>
);

export default function App() {
  // Form State
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false); // Hidden toggle for admin
  
  // Guestbook State
  const [guestbook, setGuestbook] = useState<GuestEntry[]>([]);

  // Load Data on Mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // 1. Fetch the "Server" File (guestbook.json)
        let fileEntries: GuestEntry[] = [];
        try {
          const response = await fetch('/guestbook.json');
          if (response.ok) {
            fileEntries = await response.json();
          }
        } catch (e) {
          console.warn("Could not load guestbook.json (might be first run)", e);
        }

        // 2. Fetch LocalStorage (New un-synced wishes)
        const localData = localStorage.getItem('pomi_guestbook_v5');
        const localEntries: GuestEntry[] = localData ? JSON.parse(localData) : [];

        // 3. Merge them (Removing duplicates by ID)
        const allEntries = [...localEntries, ...fileEntries];
        
        // Deduplicate based on ID
        const uniqueEntries = Array.from(new Map(allEntries.map(item => [item.id, item])).values());
        
        // Sort by date (newest first)
        uniqueEntries.sort((a, b) => b.timestamp - a.timestamp);

        setGuestbook(uniqueEntries);
      } catch (error) {
        console.error("Error loading guestbook:", error);
      }
    };

    loadData();
  }, []);

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setIsSubmitting(true);
    
    try {
      // 1. Create Entry (No AI)
      const newEntry: GuestEntry = {
        id: Date.now().toString(),
        name,
        message,
        timestamp: Date.now()
      };

      // 2. Update State
      const updatedBook = [newEntry, ...guestbook];
      setGuestbook(updatedBook);
      
      // 3. Save to LocalStorage (Persistence for this user)
      localStorage.setItem('pomi_guestbook_v5', JSON.stringify(updatedBook));
      
      // 4. Reset Form & Scroll
      setName('');
      setMessage('');
      document.getElementById('guestbook')?.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Admin Feature: Download the JSON so you can upload it to GitHub
  const downloadDatabase = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(guestbook, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "guestbook.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 relative overflow-x-hidden font-sans pb-20">
      
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <Balloon color="bg-red-300" delay="0s" left="5%" />
        <Balloon color="bg-yellow-300" delay="2.5s" left="20%" />
        <Balloon color="bg-blue-300" delay="5s" left="85%" />
        <Balloon color="bg-pink-300" delay="1s" left="92%" />
        <Balloon color="bg-purple-300" delay="3.5s" left="50%" size="w-12 h-16" />
      </div>

      {/* --- HERO SECTION --- */}
      <header className="relative z-10 min-h-[90vh] flex flex-col items-center justify-center px-4 text-center pt-10">
        
        {/* Admin Trigger (Secret click on EST) */}
        <div className="mb-6 animate-bounce cursor-pointer" onClick={() => setIsAdminMode(!isAdminMode)}>
           <span className="bg-white/80 backdrop-blur px-4 py-2 rounded-full text-pink-500 font-bold text-sm tracking-widest shadow-sm border border-pink-100">
             EST. 2024
           </span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-display text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 drop-shadow-sm mb-4">
          Pomi Turns One!
        </h1>
        
        <p className="text-xl text-gray-600 max-w-lg mb-12 leading-relaxed font-medium">
          One year of giggles, adventures, and being the cutest baby pilot in town.
        </p>

        {/* 3D Main Card */}
        <ParallaxCard className="w-full max-w-md">
          <div className="bg-white p-4 pb-16 rounded-[2.5rem] shadow-2xl border-[10px] border-white transform rotate-[-2deg] hover:rotate-0 transition-transform duration-500 relative group cursor-pointer">
             <div className="aspect-[3/4] rounded-3xl overflow-hidden relative shadow-inner bg-gray-100">
                <img src={HERO_PHOTO} alt="Pomi Birthday" className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-8 pt-20">
                  <p className="text-white font-display text-4xl drop-shadow-md">The Birthday Girl</p>
                </div>
             </div>
             {/* Tape Effect */}
             <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-32 h-12 bg-pink-100/80 rotate-3 shadow-sm"></div>
          </div>
        </ParallaxCard>
      </header>

      {/* --- GALLERY: THE PILOT --- */}
      <section className="relative z-10 py-20 container mx-auto px-4">
        <div className="flex items-center justify-center gap-4 mb-12">
          <div className="h-px w-16 bg-green-300"></div>
          <h2 className="text-3xl md:text-4xl font-display text-green-600">Captain Pomi ✈️</h2>
          <div className="h-px w-16 bg-green-300"></div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
           {PILOT_PHOTOS.map((photo, idx) => (
             <div key={idx} className={`transform ${idx % 2 === 0 ? 'rotate-2' : '-rotate-2'} hover:rotate-0 transition-all duration-300`}>
                <ParallaxCard>
                  <div className="bg-white p-3 rounded-2xl shadow-xl border-4 border-white">
                    <div className="aspect-square overflow-hidden rounded-xl bg-gray-100">
                      <img src={photo.url} alt="Pilot Pomi" className="w-full h-full object-cover" />
                    </div>
                    <p className="text-center font-display text-xl mt-4 text-green-500">{photo.caption}</p>
                  </div>
                </ParallaxCard>
             </div>
           ))}
        </div>
      </section>

      {/* --- GALLERY: PRINCESS & CHIC --- */}
      <section className="relative z-10 py-20 container mx-auto px-4">
         <div className="flex items-center justify-center gap-4 mb-12">
          <div className="h-px w-16 bg-purple-300"></div>
          <h2 className="text-3xl md:text-4xl font-display text-purple-600">Princess Moments 👑</h2>
          <div className="h-px w-16 bg-purple-300"></div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
           {PRINCESS_PHOTOS.map((photo, idx) => (
             <div key={idx} className="hover:-translate-y-2 transition-transform duration-300">
                <div className="bg-white p-3 rounded-2xl shadow-lg border-2 border-purple-100">
                  <div className="aspect-[4/5] overflow-hidden rounded-xl bg-gray-100">
                    <img src={photo.url} alt="Princess Pomi" className="w-full h-full object-cover" />
                  </div>
                  <p className="text-center font-display text-lg mt-3 text-purple-500">{photo.caption}</p>
                </div>
             </div>
           ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
           {CHIC_PHOTOS.map((photo, idx) => (
             <div key={idx} className="hover:-translate-y-2 transition-transform duration-300">
                <div className="bg-white p-3 rounded-2xl shadow-lg border-2 border-pink-100">
                   <div className="aspect-[4/5] overflow-hidden rounded-xl bg-gray-100">
                    <img src={photo.url} alt="Pomi in Pink" className="w-full h-full object-cover" />
                  </div>
                  <p className="text-center font-display text-lg mt-3 text-pink-500">{photo.caption}</p>
                </div>
             </div>
           ))}
        </div>
      </section>

      {/* --- GALLERY: FAMILY --- */}
      <section className="relative z-10 py-16 container mx-auto px-4 bg-white/40 my-12 backdrop-blur-sm rounded-3xl">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-display text-gray-800">Our Family</h2>
        </div>
        <div className="max-w-2xl mx-auto space-y-8">
           {FAMILY_PHOTOS.map((photo, idx) => (
             <div key={idx} className="bg-white p-4 rounded-3xl shadow-xl transform rotate-1 hover:rotate-0 transition-all">
                <img src={photo.url} alt="Family" className="rounded-2xl w-full h-auto bg-gray-100" />
                <p className="text-center font-display text-2xl mt-6 text-gray-600 mb-2">❤️ {photo.caption} ❤️</p>
             </div>
           ))}
        </div>
      </section>

      {/* --- WISH FORM SECTION --- */}
      <section className="relative z-10 py-20 container mx-auto px-4">
        <div className="max-w-2xl mx-auto bg-white/90 backdrop-blur-xl p-8 md:p-12 rounded-[3rem] shadow-2xl border-4 border-white relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-40 h-40 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 translate-y-1/2 -translate-x-1/2"></div>

          <div className="relative">
            <h2 className="text-4xl font-display text-center text-gray-800 mb-2">Make a Wish! ✨</h2>
            <p className="text-center text-gray-500 mb-8 font-medium">Leave a note for Pomi to read when she grows up.</p>

            <form onSubmit={handleSubmitWish} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Your Name</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Auntie Sarah"
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-pink-400 focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium text-gray-700"
                  disabled={isSubmitting}
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Your Message</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write something sweet for the birthday girl..."
                  rows={3}
                  className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-pink-400 focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium text-gray-700 resize-none"
                  disabled={isSubmitting}
                />
              </div>

              <button 
                type="submit"
                disabled={isSubmitting || !name || !message}
                className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-2xl font-bold text-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>Saving...</>
                ) : (
                  <>Send Wish <HeartIcon /></>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* --- GUESTBOOK WALL (Horizontal Scroll) --- */}
      <section id="guestbook" className="relative z-10 py-20 bg-white/60 backdrop-blur-md border-t border-white/50">
        <div className="container mx-auto relative">
          <div className="text-center mb-10 px-4 relative">
            <h3 className="text-3xl font-display text-gray-800">Guestbook Wall</h3>
            <p className="text-gray-500 mt-2 flex items-center justify-center gap-2">
              <span className="animate-bounce">👈</span> Swipe to read wishes <span className="animate-bounce">👉</span>
            </p>

            {/* Admin Save Button - Toggled by clicking 'EST. 2024' at top */}
            {isAdminMode && (
              <button 
                onClick={downloadDatabase}
                className="absolute right-4 top-0 bg-gray-800 text-white text-xs px-3 py-1 rounded flex items-center gap-2 hover:bg-gray-700 transition-colors"
              >
                <DownloadIcon />
                Admin: Save DB
              </button>
            )}
          </div>

          {/* Horizontal Scroll Container - Constrained to 80% on Desktop with Visible Cues */}
          <div className="relative w-full md:w-4/5 mx-auto group">
            
            {/* Stronger Fade Overlay Left */}
            <div className="absolute left-0 top-0 bottom-0 w-12 md:w-24 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none rounded-l-xl opacity-90"></div>
            
            {/* Stronger Fade Overlay Right */}
            <div className="absolute right-0 top-0 bottom-0 w-12 md:w-24 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none rounded-r-xl opacity-90"></div>

            <div className="flex overflow-x-auto pb-12 pt-4 px-4 gap-6 snap-x snap-mandatory items-stretch no-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
               {/* Spacer for initial scroll view */}
               <div className="min-w-[20px] md:min-w-[40px] flex-shrink-0"></div>

               {guestbook.map((entry) => (
                 <div key={entry.id} className="min-w-[300px] md:min-w-[350px] snap-center flex-shrink-0 transform transition-transform duration-300 hover:scale-[1.02]">
                   <WishCard entry={entry} className="h-full shadow-md border-pink-100/50" />
                 </div>
               ))}
               
               {/* End Spacer */}
               <div className="min-w-[20px] md:min-w-[40px] flex-shrink-0"></div>
            </div>
          </div>
          
          {guestbook.length === 0 && (
            <p className="text-center text-gray-400">No wishes yet. Be the first to sign the guestbook!</p>
          )}
        </div>
      </section>

      <footer className="relative z-10 py-8 text-center text-gray-400 text-sm">
        <p>Made with ❤️ for Pomi's 1st Birthday</p>
      </footer>

    </div>
  );
}
