import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Package, 
  Image as ImageIcon, 
  Video, 
  ArrowRight, 
  Copy, 
  Check,
  RotateCcw,
  LayoutGrid,
  Zap
} from "lucide-react";

interface AIResult {
  analysis: {
    category: string;
    specs: string[];
  };
  imagePrompt: string;
  videoScript: string;
}

export default function App() {
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AIResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !description) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, description }),
      });

      if (!response.ok) {
        throw new Error("Üretim sırasında bir hata oluştu.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] p-6 md:p-12 font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center glow">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">İçerik Fabrikası</h1>
            <p className="text-white/50 text-sm">Yapay Zeka Destekli Pazarlama Asistanı</p>
          </div>
        </motion.div>
        
        <div className="flex gap-4">
          <button 
            onClick={() => { setProductName(""); setDescription(""); setResult(null); }}
            className="p-3 text-white/60 hover:text-white transition-colors"
            title="Sıfırla"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr,2fr] gap-12 items-start">
        {/* Input Form Section */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 flex flex-col gap-6"
        >
          <div className="space-y-2">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Zap className="text-blue-500 w-5 h-5" />
              Ürün Girişi
            </h2>
            <p className="text-white/50 text-sm leading-relaxed">
              Ürününüzün adını ve temel özelliklerini girin, AI sizin yerinize büyülesin.
            </p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="pname" className="text-xs uppercase font-bold tracking-widest text-white/40">Ürün Adı</label>
              <input
                id="pname"
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Örn: Akıllı Ev Termostatı X1"
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-white/20"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="pdesc" className="text-xs uppercase font-bold tracking-widest text-white/40">Açıklama</label>
              <textarea
                id="pdesc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ürünün öne çıkan özelliklerini, hedef kitlesini veya temel faydalarını kısaca anlatın..."
                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-32 resize-none placeholder:text-white/20"
                required
              />
            </div>

            <button
              id="generateBtn"
              disabled={isLoading}
              className={`w-full py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                isLoading 
                ? "bg-white/10 text-white/30 cursor-not-allowed" 
                : "bg-blue-600 hover:bg-blue-500 active:scale-95 text-white shadow-lg shadow-blue-500/20"
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Fabrika Çalışıyor...
                </>
              ) : (
                <>
                  İçerik Üret
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {error && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl"
            >
              {error}
            </motion.div>
          )}
        </motion.section>

        {/* Results Section */}
        <section className="space-y-8 min-h-[400px]">
          <AnimatePresence mode="wait">
            {!result && !isLoading ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-white/5 rounded-3xl"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                  <LayoutGrid className="text-white/20 w-10 h-10" />
                </div>
                <h3 className="text-2xl font-semibold mb-2 text-white/80">Henüz İçerik Yok</h3>
                <p className="text-white/40 max-w-sm mx-auto">
                  Sol taraftaki formu doldurun ve ürününüz için profesyonel dijital varlıklar oluşturmaya başlayın.
                </p>
              </motion.div>
            ) : isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {[1, 2, 3].map((i) => (
                  <div key={i} className="glass-card p-8 space-y-4 animate-pulse">
                    <div className="h-6 w-32 bg-white/10 rounded" />
                    <div className="h-4 w-full bg-white/5 rounded" />
                    <div className="h-4 w-2/3 bg-white/5 rounded" />
                  </div>
                ))}
              </motion.div>
            ) : result ? (
              <motion.div 
                key="results"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                {/* 1. Teknik Analiz */}
                <div className="glass-card p-8 overflow-hidden relative group" id="analysisCard">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Package size={120} />
                  </div>
                  
                  <div className="flex items-center gap-2 mb-6">
                    <Package className="text-blue-500" size={20} />
                    <h3 className="text-lg font-bold uppercase tracking-wider text-blue-500">Teknik Analiz</h3>
                  </div>

                  <div className="space-y-6 relative z-10">
                    <div>
                      <span className="text-white/40 text-xs uppercase font-bold tracking-widest block mb-1">Kategori</span>
                      <p className="text-xl font-medium">{result.analysis.category}</p>
                    </div>

                    <div>
                      <span className="text-white/40 text-xs uppercase font-bold tracking-widest block mb-3">Teknik Özellikler</span>
                      <div className="flex flex-wrap gap-2">
                        {result.analysis.specs.map((spec, i) => (
                          <span key={i} className="px-3 py-1.5 bg-white/10 border border-white/10 rounded-lg text-sm text-white/80">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Görsel Prompt */}
                <div className="glass-card p-8" id="imagePromptCard">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="text-purple-500" size={20} />
                      <h3 className="text-lg font-bold uppercase tracking-wider text-purple-500">Görsel Kreatif (Prompt)</h3>
                    </div>
                    <button
                      onClick={() => copyToClipboard(result.imagePrompt, 'prompt')}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-xs"
                    >
                      {copied === 'prompt' ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                      {copied === 'prompt' ? 'Kopyalandı' : 'Kopyala'}
                    </button>
                  </div>

                  <p className="font-mono text-sm leading-relaxed text-white/70 bg-black/40 p-6 rounded-xl border border-white/5">
                    {result.imagePrompt}
                  </p>
                </div>

                {/* 3. Sosyal Medya Senaryosu */}
                <div className="glass-card p-8" id="videoScriptCard">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <Video className="text-rose-500" size={20} />
                      <h3 className="text-lg font-bold uppercase tracking-wider text-rose-500">Reels / TikTok Senaryosu</h3>
                    </div>
                    <button
                      onClick={() => copyToClipboard(result.videoScript, 'script')}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-xs"
                    >
                      {copied === 'script' ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                      {copied === 'script' ? 'Kopyalandı' : 'Kopyala'}
                    </button>
                  </div>

                  <div className="prose prose-invert max-w-none">
                    <div className="whitespace-pre-wrap text-white/80 leading-relaxed bg-black/40 p-6 rounded-xl border border-white/5 font-sans">
                      {result.videoScript}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>
      </main>

      <footer className="max-w-6xl mx-auto mt-24 py-12 border-t border-white/5 text-center">
        <p className="text-white/20 text-xs uppercase tracking-[0.2em] font-medium">
          Powered by Gemini 3.0 & Digital Marketing Intelligence
        </p>
      </footer>
    </div>
  );
}
