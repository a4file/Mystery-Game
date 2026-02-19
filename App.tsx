
import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, RefreshCw, HelpCircle, BookOpen, CheckCircle2, 
  AlertCircle, ChevronRight, MessageSquare, Sparkles, 
  Ghost, Skull, Terminal, ArrowLeft, Mail, Settings, X, Key, Info, ExternalLink
} from 'lucide-react';
import { Puzzle, ChatMessage, GameStatus } from './types';
import { STATIC_PUZZLES } from './constants';
import { generateAiPuzzle, askGameMaster } from './services/geminiService';

const App: React.FC = () => {
  // State for API Key and Settings
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('bizarre_mystery_api_key') || process.env.API_KEY || '';
  });
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);

  const [gameStatus, setGameStatus] = useState<GameStatus>('select');
  const [selectedPuzzle, setSelectedPuzzle] = useState<Puzzle | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const saveApiKey = () => {
    localStorage.setItem('bizarre_mystery_api_key', tempKey);
    setApiKey(tempKey);
    setShowSettings(false);
  };

  const handleStartGame = (puzzle: Puzzle) => {
    setSelectedPuzzle(puzzle);
    setMessages([]);
    setGameStatus('playing');
  };

  const handleAiGeneration = async () => {
    if (!apiKey) {
      setShowSettings(true);
      return;
    }
    setIsGenerating(true);
    try {
      const puzzle = await generateAiPuzzle(apiKey);
      handleStartGame(puzzle);
    } catch (error: any) {
      console.error(error);
      if (error.message?.includes('401') || error.message?.includes('key')) {
        alert("API 키가 유효하지 않습니다. 설정을 확인해주세요.");
        setShowSettings(true);
      } else {
        alert("AI 문제를 생성하는 중 오류가 발생했습니다.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !selectedPuzzle || !apiKey) return;

    const userQuestion = input.trim();
    setInput("");
    setMessages(prev => [...prev, { text: userQuestion, type: 'user' }]);
    setIsLoading(true);

    try {
      const response = await askGameMaster(apiKey, selectedPuzzle, userQuestion);
      setMessages(prev => [...prev, { text: response, type: 'ai' }]);
      
      if (response.includes("정답입니다")) {
        setGameStatus('solved');
      }
    } catch (error: any) {
      const errorMsg = error.message?.includes('401') 
        ? "API 키 오류가 발생했습니다. 설정을 확인해주세요." 
        : "통신 오류가 발생했습니다. 다시 시도해주세요.";
      setMessages(prev => [...prev, { text: errorMsg, type: 'error' }]);
      if (error.message?.includes('401')) setShowSettings(true);
    } finally {
      setIsLoading(false);
    }
  };

  const resetGame = () => {
    setGameStatus('select');
    setSelectedPuzzle(null);
    setMessages([]);
    setInput("");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-2xl bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-slate-800 shadow-2xl overflow-hidden flex flex-col h-[90vh] relative">
        
        {/* Settings Modal */}
        {showSettings && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-[2rem] shadow-2xl p-8 space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-white font-black">
                  <Key className="w-5 h-5 text-indigo-400" />
                  API 설정
                </div>
                <button onClick={() => setShowSettings(false)} className="text-slate-500 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Google Gemini API Key</label>
                  <input 
                    type="password"
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    placeholder="API 키를 입력하세요"
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-700 font-medium"
                  />
                </div>
                
                <div className="bg-indigo-500/5 border border-indigo-500/10 p-4 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <Info className="w-4 h-4" />
                    <span className="text-xs font-bold">API 키가 없으신가요?</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Google AI Studio에서 무료로 발급받을 수 있습니다. 발급받은 키를 여기에 입력하고 저장하세요.
                  </p>
                  <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-bold transition-colors"
                  >
                    AI Studio 바로가기 <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <button 
                onClick={saveApiKey}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all shadow-lg shadow-indigo-900/40 uppercase tracking-widest text-xs"
              >
                설정 저장
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <header className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="bg-red-500/10 p-2.5 rounded-2xl border border-red-500/20 text-red-500">
              <Skull className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">바다거북 수프</h1>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Bizarre AI Mystery</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 group"
              title="설정"
            >
              <Settings className="w-5 h-5 group-hover:rotate-45 transition-transform duration-500" />
            </button>
            {gameStatus !== 'select' && (
              <button 
                onClick={resetGame}
                className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 group"
                title="처음으로"
              >
                <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
              </button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-hidden flex flex-col min-h-0 bg-slate-950/30">
          {gameStatus === 'select' ? (
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2 text-center">
                <h2 className="text-3xl font-black text-white">어둠 속의 진실을<br/>추리하세요</h2>
                <p className="text-slate-400 text-sm">결과만 남은 기괴한 상황. 그 이면에 숨겨진<br/>참혹하거나 논리적인 진실을 밝혀내야 합니다.</p>
              </div>

              {/* AI Generation Button */}
              <button
                onClick={handleAiGeneration}
                disabled={isGenerating}
                className="w-full group relative overflow-hidden p-8 rounded-[2rem] bg-gradient-to-br from-indigo-600 via-purple-700 to-indigo-900 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-indigo-900/30 border border-white/10"
              >
                <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:rotate-12 transition-transform">
                  <Ghost className="w-24 h-24" />
                </div>
                <div className="relative z-10 flex flex-col items-center gap-4 text-center">
                  {isGenerating ? (
                    <RefreshCw className="w-10 h-10 animate-spin text-white" />
                  ) : (
                    <Sparkles className="w-10 h-10 text-yellow-400 drop-shadow-lg" />
                  )}
                  <div>
                    <span className="block text-2xl font-black text-white">AI 미스터리 생성</span>
                    <span className="text-sm text-indigo-100/70 font-medium">Gemini가 생성하는 전무후무한 기괴함</span>
                  </div>
                </div>
              </button>

              {/* Static Collection */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                  <Terminal className="w-4 h-4 text-slate-500" />
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em]">Classical Collection</span>
                </div>
                <div className="grid gap-3">
                  {STATIC_PUZZLES.map((puzzle) => (
                    <button
                      key={puzzle.id}
                      onClick={() => handleStartGame(puzzle)}
                      className="group flex items-center justify-between p-5 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-800/80 hover:border-slate-600 transition-all text-left"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 flex items-center justify-center bg-slate-800 rounded-xl text-slate-500 group-hover:text-red-500 group-hover:bg-slate-950 transition-all duration-300">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <div className="flex-1 pr-4">
                          <h3 className="font-bold text-slate-100 group-hover:text-white transition-colors">{puzzle.title}</h3>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-1 font-medium italic opacity-70">"{puzzle.scenario}"</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Information */}
              <div className="pt-8 pb-4 flex flex-col items-center gap-2 opacity-40 hover:opacity-100 transition-opacity duration-500">
                <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">
                  <Mail className="w-3 h-3" />
                  <span>Contact</span>
                </div>
                <a href="mailto:a4file@kakao.com" className="text-[11px] text-slate-400 hover:text-indigo-400 transition-colors font-medium">
                  a4file@kakao.com
                </a>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden animate-in fade-in duration-500">
              {/* Scenario Display */}
              <div className="p-6 bg-slate-900/50 border-b border-slate-800 shrink-0">
                <div className="flex items-start gap-4">
                  <div className="bg-red-500/10 p-2.5 rounded-xl text-red-500 border border-red-500/20 shadow-lg shadow-red-500/5">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white mb-1.5">{selectedPuzzle?.title}</h2>
                    <p className="text-slate-300 leading-relaxed text-sm italic font-medium">"{selectedPuzzle?.scenario}"</p>
                  </div>
                </div>
              </div>

              {/* Chat Timeline */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-950/20">
                <div className="text-center py-4">
                  <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-[10px] text-slate-500 uppercase tracking-widest font-bold">추리 진행 중</span>
                </div>

                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                  >
                    <div className={`max-w-[85%] p-4 rounded-2xl flex items-start gap-3 shadow-sm ${
                      msg.type === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : msg.type === 'error'
                        ? 'bg-red-900/20 text-red-400 border border-red-900/30 rounded-tl-none'
                        : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
                    }`}>
                      {msg.type !== 'user' && <MessageSquare className="w-4 h-4 mt-1 opacity-40 shrink-0" />}
                      <span className="text-sm md:text-base leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</span>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start animate-in fade-in duration-300">
                    <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-700 flex gap-1.5">
                      <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}

                {gameStatus === 'solved' && (
                  <div className="bg-emerald-950/30 border border-emerald-500/30 p-8 rounded-[2rem] mt-6 animate-in zoom-in-95 duration-700 shadow-2xl shadow-emerald-950/50">
                    <div className="flex flex-col items-center text-center gap-4">
                      <div className="bg-emerald-500 p-3 rounded-full text-white shadow-lg shadow-emerald-500/20">
                        <CheckCircle2 className="w-10 h-10" />
                      </div>
                      <h3 className="text-2xl font-black text-emerald-400">사건 해결!</h3>
                      <p className="text-emerald-100/80 leading-relaxed text-sm md:text-base font-medium">
                        모든 진실이 밝혀졌습니다. 당신은 훌륭한 탐정입니다.
                      </p>
                      <button 
                        onClick={resetGame}
                        className="mt-4 w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl transition-all shadow-lg shadow-emerald-900/40 uppercase tracking-widest text-xs"
                      >
                        다음 미스터리로
                      </button>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Footer Input */}
              {gameStatus === 'playing' && (
                <div className="p-4 border-t border-slate-800 bg-slate-900 shrink-0">
                  <form onSubmit={handleAsk} className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={apiKey ? "질문을 입력하세요..." : "설정에서 API 키를 입력해주세요"}
                      disabled={!apiKey}
                      autoFocus
                      className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600 font-medium text-sm md:text-base disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={isLoading || !input.trim() || !apiKey}
                      className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:grayscale text-white p-3.5 rounded-2xl transition-all shadow-lg shadow-indigo-900/40"
                    >
                      <Send className="w-6 h-6" />
                    </button>
                  </form>
                  <div className="flex justify-center mt-3">
                    <button 
                      onClick={() => {
                        setMessages(prev => [...prev, { text: "정답을 포기하셨습니다. 진실은 다음과 같습니다: " + selectedPuzzle?.solution, type: 'ai' }]);
                        setGameStatus('solved');
                      }}
                      className="text-[10px] text-slate-500 hover:text-red-400 transition-colors uppercase tracking-[0.2em] font-black"
                    >
                      정답 포기하기
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
      
      {/* Decorative BG elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 opacity-30">
        <div className="absolute top-[10%] left-[5%] w-[40vw] h-[40vw] bg-indigo-900/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[10%] right-[5%] w-[35vw] h-[35vw] bg-red-900/10 blur-[100px] rounded-full [animation-delay:1s]" />
      </div>
    </div>
  );
};

export default App;
