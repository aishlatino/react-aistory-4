import React, { useState, useRef, useEffect } from 'react';
import { Upload, BookOpen, Sparkles, Download, Wand2, Camera, Loader2, Star, Scroll, Moon, Book, Flame } from 'lucide-react';

// ==========================================
// 🛑 STEP 1: PASTE YOUR API KEY INSIDE THE QUOTES BELOW
// ==========================================
const apiKey = "AIzaSyA9b6hO_2k5iu_o5pbwffNcoU7zxD6dXPU"; 
// ==========================================


// --- CONFIGURATION ---
const JEWISH_THEMES = {
  "Holidays": [
    "Shabbat Shalom", "Rosh Hashana", "Yom Kippur", "Sukkot", 
    "Simchat Torah", "Hanukkah", "Tu B'Shvat", "Purim", "Passover", "Shavuot"
  ],
  "Daily Routine": [
    "Modeh Ani", "Netilat Yadayim", "Making Brachot", "Tzedakah", "Gemilut Chasadim", "Kriat Shema"
  ],
  "Special Events": [
    "Upsherin", "First Day of Cheder", "Baking Challah", "Shabbat Candles", "Western Wall", "Afikoman"
  ]
};

const STYLE_PROMPT_SUFFIX = `depicted in a stylized-realist, feature-animation aesthetic: a high-resolution digital 3D render with PBR materials and HDRI natural daylight. Use a complementary warm-accent vs cool-blue palette (teal/blue environment with warm focal tones), high-key exposure, soft global illumination, gentle rim and bounce light, and subtle bloom. Keep surfaces matte-clean with fine micro-detail (fabric/skin roughness), no ink outlines, smooth shading, and crisp anti-aliasing. Compose with the rule of thirds and strong volumetric depth (foreground → midground → background), mild depth-of-field, and an eye-level camera on a normal lens. Maintain an optimistic, family-friendly mood with polished CG finish and restrained grading—no heavy grain or vignette. full body.`;

// --- API FUNCTIONS ---
async function retryOperation(operation, maxRetries = 3, delay = 1000) {
  for (let i = 0; i < maxRetries; i++) {
    try { return await operation(); } 
    catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
}

async function analyzeCharacter(base64Image) {
  if (!apiKey || apiKey.length < 10) throw new Error("API Key is missing. Please edit the code and add your key.");
  
  const prompt = `Analyze this image and create a precise visual prompt description of the main person for an AI image generator. Format: "A stylized 3D animated [boy/girl/man/woman], [hair color] hair in [style], [eye color] eyes, wearing [specific clothing], [skin tone] skin". Keep it strictly descriptive of the person only. No background, no actions.`;
  
  // Using Standard Gemini 1.5 Flash (Most Reliable)
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType: "image/png", data: base64Image } }] }] })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Google API Error");
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? text.replace(/Here is a description.*:/i, '').trim() : "A stylized 3D animated character";
}

async function generateStory(name, theme, age) {
  const systemPrompt = `You are a writer for Aish, creating a high-quality children's book. Write a 10-page story. Style: Active voice, clear, not cheesy. Terms: Use "Jewish" not "Judaism". Output valid JSON: { "title": "Book Title", "cover_scene": "Description...", "end_scene": "Description...", "pages": [ { "text": "Story text...", "scene_description": "Action..." } ] }`;
  const userPrompt = `Name: ${name}, Theme: ${theme}, Audience: ${age}. Create a story teaching this Jewish value. 10 pages.`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: userPrompt }] }], systemInstruction: { parts: [{ text: systemPrompt }] }, generationConfig: { responseMimeType: "application/json" } })
  });

  if (!response.ok) throw new Error("Story Generation Failed");
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return JSON.parse(text);
}

async function generateImage(characterDesc, sceneDesc) {
  const finalPrompt = encodeURIComponent(`Make ${characterDesc}, ${sceneDesc}, ${STYLE_PROMPT_SUFFIX}`);
  const seed = Math.floor(Math.random() * 100000);
  return `https://pollinations.ai/p/${finalPrompt}?width=1024&height=1024&seed=${seed}&nologo=true&model=flux`;
}

// --- COMPONENTS ---
const DancingChasidim = () => (
  <svg width="100" height="80" viewBox="0 0 100 80" className="mx-auto my-4">
    <style>{`@keyframes dance { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } } .d1 { animation: dance 0.8s infinite; } .d2 { animation: dance 0.8s infinite 0.2s; } .d3 { animation: dance 0.8s infinite 0.4s; }`}</style>
    <g className="d1" fill="#1B1B1B"><circle cx="20" cy="30" r="10" /><rect x="12" y="20" width="16" height="4" /><rect x="14" y="10" width="12" height="15" /><path d="M10 40 L30 40 L35 70 L5 70 Z" /></g>
    <g className="d2" fill="#FA4B0E"><circle cx="50" cy="30" r="10" /><rect x="42" y="20" width="16" height="4" /><rect x="44" y="10" width="12" height="15" /><path d="M40 40 L60 40 L65 70 L35 70 Z" /></g>
    <g className="d3" fill="#1B1B1B"><circle cx="80" cy="30" r="10" /><rect x="72" y="20" width="16" height="4" /><rect x="74" y="10" width="12" height="15" /><path d="M70 40 L90 40 L95 70 L65 70 Z" /></g>
  </svg>
);

const LoadingStep = ({ text, active }) => (
  <div className={`flex items-center gap-3 p-3 rounded-lg transition-all ${active ? 'bg-orange-50 border border-orange-200 shadow-sm' : 'opacity-50'}`}>
    {active ? <Loader2 className="w-5 h-5 text-[#FA4B0E] animate-spin" /> : <div className="w-5 h-5 rounded-full border-2 border-gray-300" />}
    <span className={active ? 'text-[#1B1B1B] font-medium' : 'text-gray-500'}>{text}</span>
  </div>
);

// --- MAIN APP ---
export default function MagicStorybook() {
  const [step, setStep] = useState('input');
  const [formData, setFormData] = useState({ name: '', category: 'Holidays', theme: 'Shabbat Shalom', age: 'Toddler (2-4 years)', image: null, imagePreview: null });
  const [progress, setProgress] = useState({ status: '', percent: 0, logs: [] });
  const [bookData, setBookData] = useState(null);
  const [error, setError] = useState(null);
  const bookRef = useRef(null);
  const [isReady, setIsReady] = useState(false); 

  // AUTO-INSTALLER (Force Loads Design & Tools)
  useEffect(() => {
    if (!document.querySelector('#tailwind-script')) {
      const script = document.createElement('script');
      script.id = 'tailwind-script';
      script.src = "https://cdn.tailwindcss.com";
      script.onload = () => setIsReady(true);
      document.head.appendChild(script);
    } else { setIsReady(true); }

    if (!document.querySelector('#pdf-script')) {
      const s = document.createElement('script'); s.id = 'pdf-script'; s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"; s.async = true; document.body.appendChild(s);
    }
    if (!document.querySelector('#font-link')) {
      const l = document.createElement('link'); l.id = 'font-link'; l.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap"; l.rel = "stylesheet"; document.head.appendChild(l);
    }
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result.split(',')[1], imagePreview: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setFormData(prev => ({ ...prev, category: newCategory, theme: JEWISH_THEMES[newCategory][0] }));
  };

  const addLog = (msg) => setProgress(prev => ({ ...prev, logs: [...prev.logs, msg] }));

  const createBook = async () => {
    if (!formData.name || !formData.theme || !formData.image) {
      setError("Please fill in all fields and upload a photo!");
      return;
    }
    setStep('processing');
    setError(null);
    setProgress({ status: 'analyzing', percent: 5, logs: ['Initializing...'] });

    try {
      addLog('Scanning photo...');
      const charDescription = await retryOperation(() => analyzeCharacter(formData.image));
      setProgress(prev => ({ ...prev, percent: 15, status: 'storyboarding' }));
      
      addLog('Writing story...');
      const storyData = await retryOperation(() => generateStory(formData.name, formData.theme, formData.age));
      setProgress(prev => ({ ...prev, percent: 25, status: 'rendering' }));

      addLog('Painting cover...');
      const coverUrl = await retryOperation(() => generateImage(charDescription, storyData.cover_scene));
      
      const finalPages = [];
      for (let i = 0; i < storyData.pages.length; i++) {
        addLog(`Painting page ${i+1}...`);
        const imageUrl = await retryOperation(() => generateImage(charDescription, storyData.pages[i].scene_description));
        finalPages.push({ ...storyData.pages[i], imageUrl });
        setProgress(prev => ({ ...prev, percent: 25 + ((i + 2) / 12) * 70 }));
      }
      
      addLog('Finishing touches...');
      const endUrl = await retryOperation(() => generateImage(charDescription, storyData.end_scene || "happy waving goodbye"));
      
      setBookData({ ...storyData, coverUrl, endUrl, pages: finalPages });
      setStep('result');
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
      setStep('input');
    }
  };

  const downloadPDF = () => {
    if (!bookRef.current) return;
    // @ts-ignore
    window.html2pdf().set({ margin:0, filename: `${formData.name}_Story.pdf`, image:{type:'jpeg',quality:0.98}, html2canvas:{scale:2, useCORS:true}, jsPDF:{unit:'mm',format:'a4'} }).from(bookRef.current).save();
  };

  if (!isReady) return <div className="h-screen w-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-400"/></div>;

  return (
    <div className="min-h-screen bg-white font-['Poppins'] text-[#1B1B1B]">
      <header className="bg-white sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex flex-col leading-none">
            <span className="text-sm font-medium ml-1">My</span>
            <div className="flex items-center -mt-1"><span className="text-5xl font-bold">aish</span><Flame className="w-8 h-8 text-[#FA4B0E] ml-0.5 fill-[#FA4B0E]" /></div>
            <span className="text-2xl text-[#FA4B0E] -mt-1 ml-1">AI Story v3</span>
          </div>
          {step === 'result' && <button onClick={() => setStep('input')} className="text-sm font-medium text-[#FA4B0E] border border-[#FA4B0E] px-4 py-2 rounded-full">New Book</button>}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {error && <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-mono text-sm">{error}</div>}

        {step === 'input' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-5xl font-bold text-center mb-12">Star in your own <br/><span className="text-[#FA4B0E]">Jewish Adventure</span></h1>
            <div className="bg-white rounded-[2rem] shadow-2xl border border-gray-100 p-8 space-y-8">
              <div className="space-y-3">
                <label className="block text-sm font-bold uppercase tracking-wider text-[#303030]">The Star</label>
                <div className="relative h-48 border-4 border-dashed rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-50">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                  {formData.imagePreview ? <img src={formData.imagePreview} className="h-full object-contain" /> : <div className="text-center"><Camera className="w-8 h-8 mx-auto text-gray-400" /><p className="font-bold">Upload Photo</p></div>}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div><label className="block text-sm font-bold">Name</label><input type="text" value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} className="w-full p-4 rounded-xl border-2 font-bold" placeholder="David" /></div>
                <div><label className="block text-sm font-bold">Age</label><select value={formData.age} onChange={e=>setFormData({...formData, age:e.target.value})} className="w-full p-4 rounded-xl border-2"><option>Toddler</option><option>Preschool</option><option>Older Kid</option></select></div>
              </div>
              
              <div className="space-y-3">
                <label className="block text-sm font-bold uppercase tracking-wider text-[#303030]">Choose Category</label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.keys(JEWISH_THEMES).map(cat => (
                    <button key={cat} onClick={() => handleCategoryChange({ target: { value: cat } })} className={`py-4 px-2 rounded-xl font-bold text-sm transition-all border-2 flex flex-col items-center gap-2 ${formData.category === cat ? 'bg-[#FA4B0E] border-[#FA4B0E] text-white shadow-lg' : 'bg-white border-gray-200 text-[#303030]'}`}>
                      {cat === 'Holidays' && <Star className="w-5 h-5" />}
                      {cat === 'Daily Routine' && <Moon className="w-5 h-5" />}
                      {cat === 'Special Events' && <Scroll className="w-5 h-5" />}
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div><label className="block text-sm font-bold">Story Theme</label><select value={formData.theme} onChange={e=>setFormData({...formData, theme:e.target.value})} className="w-full p-4 rounded-xl border-2 font-bold">{JEWISH_THEMES[formData.category].map(t=><option key={t}>{t}</option>)}</select></div>
              <button onClick={createBook} className="w-full py-5 rounded-full bg-[#FA4B0E] text-white font-bold text-xl flex justify-center items-center gap-3"><Wand2 /> Generate Storybook</button>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="text-center py-12">
            <DancingChasidim />
            <h2 className="text-3xl font-bold mb-2">Creating Your Story...</h2>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-4"><div className="h-full bg-[#FA4B0E] transition-all duration-500" style={{width: `${progress.percent}%`}}></div></div>
            <div className="mt-8 h-32 overflow-y-auto bg-black text-[#00FFD1] p-4 text-left font-mono text-xs rounded-lg">{progress.logs.map((l,i)=><div key={i}>{'>'} {l}</div>)}</div>
          </div>
        )}

        {step === 'result' && bookData && (
          <div className="space-y-8">
            <div className="flex justify-between items-end">
               <div><h2 className="text-4xl font-bold mb-2">Your Book is Ready!</h2><p className="text-[#303030]">Starring {formData.name}</p></div>
               <button onClick={downloadPDF} className="px-8 py-3 bg-[#1B1B1B] text-white rounded-full font-bold flex items-center gap-2"><Download size={20}/> Download PDF</button>
            </div>
            <div ref={bookRef} className="bg-white shadow-2xl p-8 space-y-8">
              <div className="aspect-[1/1.4] relative overflow-hidden rounded-lg break-after-page">
                <img src={bookData.coverUrl} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-center text-center text-white p-8"><h1 className="text-6xl font-extrabold drop-shadow-lg mb-4">{bookData.title}</h1><div className="bg-[#FA4B0E] px-6 py-2 rounded-full font-bold uppercase tracking-widest">Starring {formData.name}</div></div>
              </div>
              {bookData.pages.map((page, i) => (
                <div key={i} className="aspect-[1/1.4] flex flex-col bg-slate-50 border-8 border-white shadow-lg break-after-page">
                  <div className="h-[60%] overflow-hidden"><img src={page.imageUrl} className="w-full h-full object-cover" /></div>
                  <div className="h-[40%] p-8 flex flex-col justify-center text-center"><p className="text-2xl font-medium leading-relaxed">{page.text}</p><span className="mt-4 text-xs font-bold text-gray-400 tracking-widest">PAGE {i+1}</span></div>
                </div>
              ))}
              <div className="aspect-[1/1.4] relative overflow-hidden rounded-lg">
                <img src={bookData.endUrl} className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-6xl font-bold">The End</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}