
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Presentation, ShieldCheck, Sparkles,
  BarChart3, Upload, ArrowRight, FileSpreadsheet,
  PieChart, Activity, Moon, Sun, Star, Target, 
  Gauge, Cpu, Box, ChevronLeft, ChevronRight, FileText,
  Database, Network, Zap, LineChart, Loader2, AlertCircle,
  Brain, HeartPulse, BookOpen
} from 'lucide-react';
import { AnalysisReport, DEFAULT_CONTEXT, ViewState, RichSlide, HeatmapPoint, DashboardSection, ChartDataPoint, DataQuality, ChartData, BasePaper, SystemDiagram, LiteratureEntry, DatasetHealth, FeatureImportance, DataStory, AIInsight, RecommendedAction } from './types';
import { generatePartialAnalysis, reportSchema } from './services/geminiService';
import { AIImage } from './components/AIImage';
import { Type } from "@google/genai";
import { GlassCard, PremiumButton, Glow } from './components/UI';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  Tooltip, PieChart as RePieChart, Pie, Cell, AreaChart, Area,
  ScatterChart, Scatter
} from 'recharts';
import Papa from 'papaparse';
import { ColumnMapping, DataState, ColumnType } from './types';

const useTheme = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return { theme, toggleTheme };
};

const ThemeToggle = ({ theme, toggle }: { theme: 'dark' | 'light'; toggle: () => void }) => (
  <button onClick={toggle} className="p-2 rounded-full bg-white dark:bg-slate-900 text-slate-700 dark:text-cyan-400 border border-slate-200 dark:border-cyan-500/30 hover:scale-110 transition-all shadow-lg backdrop-blur-md">
    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
  </button>
);

const AnimatedWrapper: React.FC<{ children?: React.ReactNode; className?: string; delay?: number }> = ({ children, className = "", delay = 0 }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: "easeOut", delay }}
    className={className}
  >
    {children}
  </motion.div>
);

const SectionBorder = "border border-slate-900 dark:border-cyan-400 dark:shadow-[0_0_20px_rgba(34,211,238,0.2)] transition-all duration-500 hover:dark:shadow-[0_0_30px_rgba(34,211,238,0.3)]";

const CustomHeatmap = ({ data }: { data: HeatmapPoint[] }) => {
  const xLabels = Array.from(new Set(data.map(d => d.x)));
  const yLabels = Array.from(new Set(data.map(d => d.y)));
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[450px]">
        <div className="flex mb-3">
          <div className="w-20"></div>
          {xLabels.map(lx => (
            <div key={lx} className="flex-1 text-[8px] font-black text-center text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{lx}</div>
          ))}
        </div>
        {yLabels.map(ly => (
          <div key={ly} className="flex h-10 md:h-12">
            <div className="w-20 flex items-center pr-3 text-[8px] font-black text-right text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">{ly}</div>
            {xLabels.map(lx => {
              const val = data.find(d => d.x === lx && d.y === ly)?.value || 0;
              const intensity = (val / max);
              return (
                <div 
                  key={lx+ly} 
                  className="flex-1 m-0.5 rounded-md transition-all hover:scale-105 relative group cursor-crosshair border border-white/5 dark:border-white/5" 
                  style={{ 
                    backgroundColor: `rgba(6, 182, 212, ${0.1 + intensity * 0.9})`,
                    boxShadow: intensity > 0.7 ? `0 0 15px rgba(6, 182, 212, ${intensity * 0.3})` : 'none'
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 text-[10px] font-black text-white bg-slate-900/90 rounded-md pointer-events-none transition-opacity z-10">
                    {val}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

const CustomBarChart = ({ data }: { data: ChartDataPoint[] }) => {
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
              <stop offset="100%" stopColor="#818cf8" stopOpacity={0.8} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="label" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
            dy={10}
          />
          <YAxis hide />
          <Tooltip 
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            content={({ active, payload }: any) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 p-3 rounded-xl shadow-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{payload[0].payload.label}</p>
                    <p className="text-lg font-black text-white">{payload[0].value}</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar 
            dataKey="value" 
            fill="url(#barGradient)" 
            radius={[6, 6, 0, 0]} 
            animationDuration={1500}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const CustomPieChart = ({ data }: { data: ChartDataPoint[] }) => {
  const COLORS = ['#6366f1', '#818cf8', '#4f46e5', '#3730a3', '#312e81', '#a5b4fc'];
  
  return (
    <div className="w-full h-64 flex flex-col items-center">
      <ResponsiveContainer width="100%" height="100%">
        <RePieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            animationDuration={1500}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.1)" />
            ))}
          </Pie>
          <Tooltip 
            content={({ active, payload }: any) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 p-3 rounded-xl shadow-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{payload[0].name}</p>
                    <p className="text-lg font-black text-white">{payload[0].value}</p>
                  </div>
                );
              }
              return null;
            }}
          />
        </RePieChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-4">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const CustomLineChart = ({ data }: { data: ChartDataPoint[] }) => {
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="lineAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="label" 
            hide
          />
          <YAxis hide />
          <Tooltip 
            content={({ active, payload }: any) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 p-3 rounded-xl shadow-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{payload[0].payload.label}</p>
                    <p className="text-lg font-black text-white">{payload[0].value}</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#6366f1" 
            strokeWidth={3}
            fill="url(#lineAreaGradient)" 
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

const CustomHistogram = ({ data }: { data: ChartDataPoint[] }) => {
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={0}>
          <XAxis dataKey="label" hide />
          <YAxis hide />
          <Tooltip 
            content={({ active, payload }: any) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 p-3 rounded-xl shadow-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{payload[0].payload.label}</p>
                    <p className="text-lg font-black text-white">{payload[0].value}</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="value" fill="#6366f1" opacity={0.8} animationDuration={1500} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const RainbowText = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span className={`text-rainbow ${className}`}>
    {children}
  </span>
);

const normalizeColumnName = (name: string): string => {
  return name.toLowerCase().trim().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_');
};

const detectColumnType = (values: any[]): ColumnType => {
  const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
  if (nonNullValues.length === 0) return 'categorical';
  
  const isNumeric = nonNullValues.every(v => !isNaN(parseFloat(v)) && isFinite(v));
  return isNumeric ? 'numerical' : 'categorical';
};

const DebugPanel = ({ state, visible }: { state: DataState; visible: boolean }) => {
  if (!visible) return null;
  return (
    <motion.div 
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="p-6 bg-slate-900 border border-cyan-500/30 rounded-2xl mb-8 font-mono text-[10px]"
    >
      <div className="flex items-center gap-2 mb-4 text-cyan-400">
        <Activity className="w-3 h-3" />
        <span className="font-black uppercase tracking-widest">Neural Ingest Debugger</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1 mb-2">Detected Columns</div>
          {state.columns.map((c, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-slate-300">{c.original} <span className="opacity-30">→</span> {c.normalized}</span>
              <span className={c.type === 'numerical' ? 'text-cyan-400' : 'text-purple-400'}>{c.type}</span>
            </div>
          ))}
        </div>
        <div className="space-y-1">
          <div className="text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1 mb-2">System Telemetry</div>
          <div className="flex justify-between">
            <span className="text-slate-300">Total Rows</span>
            <span className="text-white">{state.raw.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-300">Parsing Health</span>
            <span className={state.errors.length > 0 ? 'text-rose-500' : 'text-emerald-500'}>
              {state.errors.length > 0 ? `${state.errors.length} Anomalies` : 'Nominal'}
            </span>
          </div>
          {state.errors.length > 0 && (
            <div className="mt-4 p-2 bg-rose-500/10 border border-rose-500/20 rounded text-rose-400">
              {state.errors.map((e, i) => <div key={i}>ERR: {e}</div>)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const SectionLoader = ({ label }: { label: string }) => (
  <div className={`p-8 bg-white/60 dark:bg-slate-900/40 rounded-2xl ${SectionBorder} flex flex-col items-center justify-center gap-4 min-h-[300px] backdrop-blur-md`}>
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl"
    >
      <Zap className="w-8 h-8 text-cyan-500 animate-pulse" />
    </motion.div>
    <div className="text-center">
      <div className="text-xs font-black text-cyan-500 uppercase tracking-[0.4em] mb-2">{label}</div>
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">Neural Synthesis in Progress...</div>
    </div>
  </div>
);

const LazyChart = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.6, delay }}
  >
    {children}
  </motion.div>
);

const GammaViewer = ({ slides }: { slides: RichSlide[] }) => {
  const [current, setCurrent] = useState(0);
  const slide = slides[current];

  return (
    <div className={`relative w-full aspect-video bg-white/80 dark:bg-slate-950 rounded-[2rem] overflow-hidden border-2 border-slate-200 dark:border-cyan-500/20 shadow-2xl backdrop-blur-sm`}>
      <AnimatePresence mode="wait">
        <motion.div 
          key={current}
          initial={{ opacity: 0, x: 50, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -50, scale: 1.02 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex flex-col p-10 md:p-16"
        >
          <div className="flex justify-between items-start mb-8 md:mb-12">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tighter leading-none">{slide.title}</h2>
              {slide.subtitle && <p className="text-sm md:text-lg text-slate-500 dark:text-cyan-400 font-black uppercase tracking-[0.3em]">{slide.subtitle}</p>}
            </div>
            <div className="px-5 py-2 bg-slate-100 dark:bg-slate-900/80 rounded-2xl font-black text-sm text-slate-500 dark:text-cyan-500 border border-slate-200 dark:border-cyan-500/30 backdrop-blur-xl shadow-lg">
              {current + 1} <span className="opacity-30 mx-1">/</span> {slides.length}
            </div>
          </div>

          <div className="flex-1 flex gap-8 md:gap-16 overflow-hidden">
            <div className="flex-1 flex flex-col justify-center gap-6 md:gap-10">
              <div className="space-y-6">
                {slide.content.map((p, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex items-start gap-5 group"
                  >
                    <div className="w-3 h-3 rounded-full bg-cyan-500 mt-2.5 shrink-0 shadow-[0_0_15px_rgba(34,211,238,0.6)] group-hover:scale-150 transition-transform" />
                    <p className="text-lg md:text-2xl text-slate-700 dark:text-slate-200 leading-tight font-medium tracking-tight">{p}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-6">
              {slide.chartData ? (
                <div className="flex-1 bg-slate-50 dark:bg-slate-900/50 rounded-[2rem] p-8 border border-slate-200 dark:border-cyan-500/10 flex flex-col justify-center shadow-inner">
                  <h4 className="text-xs font-black text-cyan-500 uppercase tracking-[0.3em] mb-6 text-center">{slide.chartData.title}</h4>
                  {slide.chartData.type === 'bar' ? (
                    <CustomBarChart data={slide.chartData.data || []} />
                  ) : (
                    <CustomPieChart data={slide.chartData.data || []} />
                  )}
                </div>
              ) : (
                <div className="flex-1 rounded-[2rem] overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl group">
                  <AIImage prompt={slide.visualPrompt} type="stock" alt="Slide Visual" className="group-hover:scale-110 transition-transform duration-1000" />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-6 z-20">
        <button 
          onClick={() => setCurrent(prev => Math.max(0, prev - 1))} 
          disabled={current === 0}
          className="p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-2xl hover:scale-110 active:scale-95 transition-all border border-slate-200 dark:border-white/10 shadow-xl disabled:opacity-20 disabled:scale-100"
        >
          <ChevronLeft className="w-8 h-8 text-slate-900 dark:text-white" />
        </button>
        <button 
          onClick={() => setCurrent(prev => Math.min(slides.length - 1, prev + 1))} 
          disabled={current === slides.length - 1}
          className="p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-2xl hover:scale-110 active:scale-95 transition-all border border-slate-200 dark:border-white/10 shadow-xl disabled:opacity-20 disabled:scale-100"
        >
          <ChevronRight className="w-8 h-8 text-slate-900 dark:text-white" />
        </button>
      </div>
    </div>
  );
};

const DATA_FACTS = [
  "The first bar chart was invented by William Playfair in 1786.",
  "Data scientists spend nearly 80% of their time preparing data.",
  "The global data sphere is expected to exceed 175 zettabytes by 2025.",
  "Python is one of the most widely used languages for data science.",
  "Machine learning models improve as more data becomes available.",
  "The term 'Big Data' was first used in the mid-1990s.",
  "90% of the world's data has been created in the last two years.",
  "By 2025, it's estimated that 463 exabytes of data will be created each day globally."
];

const LoadingView = () => {
  const [factIndex, setFactIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFactIndex((prev) => (prev + 1) % DATA_FACTS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-soft-cream dark:bg-gradient-to-br dark:from-[#0a192f] dark:via-[#1a0b2e] dark:to-[#020617] flex flex-col items-center justify-center p-6 md:p-12 text-center overflow-hidden transition-colors duration-300">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/10 dark:bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #22d3ee 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      
      <div className="relative mb-16 md:mb-24">
        {/* Central Rotating Hub */}
        <div className="relative w-32 h-32 md:w-48 md:h-48 flex items-center justify-center">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-dashed border-cyan-500/30"
          />
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute inset-4 rounded-full border border-dashed border-slate-300 dark:border-slate-700"
          />
          
          {/* Animated Icons orbiting */}
          {[
            { Icon: Database, delay: 0, x: 60, y: 0 },
            { Icon: Cpu, delay: 1, x: -60, y: 0 },
            { Icon: Network, delay: 2, x: 0, y: 60 },
            { Icon: Activity, delay: 3, x: 0, y: -60 },
            { Icon: LineChart, delay: 4, x: 42, y: 42 },
            { Icon: BarChart3, delay: 5, x: -42, y: -42 }
          ].map((item, i) => (
            <motion.div
              key={i}
              animate={{ 
                rotate: [0, 360],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity, delay: item.delay }
              }}
              className="absolute"
              style={{ left: '50%', top: '50%', marginLeft: -16, marginTop: -16 }}
            >
               <div 
                 className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-lg"
                 style={{ transform: `translate(${item.x}px, ${item.y}px)` }}
               >
                 <item.Icon className="w-4 h-4 text-cyan-500" />
               </div>
            </motion.div>
          ))}

          {/* Center Icon */}
          <div className="relative z-10 p-6 bg-slate-900 dark:bg-cyan-500 rounded-2xl shadow-[0_0_30px_rgba(34,211,238,0.4)]">
            <Zap className="w-8 h-8 md:w-12 md:h-12 text-white dark:text-black animate-pulse" />
          </div>
        </div>

        {/* Animated Bar Chart below hub */}
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex items-end gap-1.5 h-12">
          {[30, 60, 45, 90, 55, 75, 40].map((h, i) => (
            <motion.div 
              key={i}
              animate={{ height: [`${h}%`, `${Math.min(100, h + 25)}%`, `${h}%`] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.15 }}
              className="w-1.5 bg-cyan-500/40 rounded-t-sm"
            />
          ))}
        </div>
      </div>

      <div className="max-w-xl w-full space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">
            Neural <span className="text-cyan-500">Synthesis</span>
          </h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Processing Structural Metadata</p>
        </div>

        {/* Improved Progress Bar */}
        <div className="space-y-3">
          <div className="flex justify-between items-end px-1">
            <span className="text-[8px] font-black text-cyan-500 uppercase tracking-widest animate-pulse">Neural Mapping...</span>
            <span className="text-[10px] font-mono text-slate-400">EST: 4.2s</span>
          </div>
          <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800/50 rounded-full overflow-hidden relative">
            <motion.div 
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-cyan-500 to-transparent shadow-[0_0_15px_rgba(34,211,238,0.6)]"
            />
            <motion.div 
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 15, ease: "linear" }}
              className="h-full bg-cyan-500/20"
            />
          </div>
        </div>

        {/* Rotating Facts */}
        <div className="relative h-24 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div 
              key={factIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="px-6 py-4 bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-cyan-500/10 backdrop-blur-md shadow-xl max-w-md"
            >
              <div className="absolute -top-2 left-6 px-2 py-0.5 bg-slate-900 dark:bg-cyan-500 text-white dark:text-black text-[7px] font-black uppercase tracking-widest rounded-sm">Insight #{factIndex + 1}</div>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 font-bold leading-relaxed italic">
                "{DATA_FACTS[factIndex]}"
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const DashboardView = ({ report, onBack, theme, toggleTheme, dataState }: { report: Partial<AnalysisReport>; onBack: () => void; theme: 'dark' | 'light'; toggleTheme: () => void; dataState: DataState }) => {
  const [activeSection, setActiveSection] = useState<DashboardSection>('summary');
  const [debugVisible, setDebugVisible] = useState(false);

  const navCategories = [
    {
      title: "THEORETICAL",
      items: [
        { id: 'summary' as DashboardSection, label: 'Summary', icon: FileText, ready: !!report.executiveSummary },
        { id: 'paper' as DashboardSection, label: 'Research Paper', icon: FileSpreadsheet, ready: !!report.basePaper },
        { id: 'story' as DashboardSection, label: 'Data Story', icon: BookOpen, ready: !!report.dataStory },
      ]
    },
    {
      title: "VISUAL ANALYTICS",
      items: [
        { id: 'charts' as DashboardSection, label: 'Analytics', icon: PieChart, ready: !!report.charts },
        { id: 'ppt' as DashboardSection, label: 'Presentation', icon: Presentation, ready: !!report.ppt },
      ]
    },
    {
      title: "AI INTELLIGENCE",
      items: [
        { id: 'insights' as DashboardSection, label: 'Deep AI Insights', icon: Sparkles, ready: !!report.aiInsights },
        { id: 'decisions' as DashboardSection, label: 'Decision Support', icon: Target, ready: !!report.recommendedActions },
      ]
    },
    {
      title: "SYSTEM DESIGN",
      items: [
        { id: 'modeling' as DashboardSection, label: 'Architecture', icon: Box, ready: !!report.systemModel },
      ]
    },
    {
      title: "DATA QUALITY",
      items: [
        { id: 'quality' as DashboardSection, label: 'Quality', icon: ShieldCheck, ready: !!report.dataQuality },
        { id: 'health' as DashboardSection, label: 'Dataset Health', icon: HeartPulse, ready: !!report.datasetHealth },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-soft-cream dark:bg-gradient-to-br dark:from-[#0a192f] dark:via-[#1a0b2e] dark:to-[#020617] transition-colors duration-300 font-sans selection:bg-cyan-500 selection:text-black flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white/80 dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col z-50 backdrop-blur-xl">
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800">
          <div className="bg-slate-900 dark:bg-cyan-500 p-2 rounded-lg">
            <BarChart3 className="w-5 h-5 text-white dark:text-black" />
          </div>
          <h1 className="text-lg font-black uppercase tracking-tighter">
            <RainbowText>DATASCOPE</RainbowText>
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          {navCategories.map((category, idx) => (
            <div key={idx}>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-2">{category.title}</h3>
              <div className="space-y-1">
                {category.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all relative ${
                      activeSection === item.id 
                        ? 'bg-slate-900 dark:bg-cyan-500 text-white dark:text-black shadow-lg' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                    {!item.ready && (
                      <Loader2 className="w-3 h-3 absolute right-4 animate-spin text-cyan-500/50" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
          <button 
            onClick={() => setDebugVisible(!debugVisible)}
            className={`w-full flex items-center justify-between px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              debugVisible ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/30' : 'text-slate-500 hover:text-slate-900 dark:hover:text-cyan-400'
            }`}
          >
            Debug Panel {debugVisible ? <ChevronRight className="w-3 h-3 rotate-90" /> : <ChevronRight className="w-3 h-3" />}
          </button>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Theme</span>
            <ThemeToggle theme={theme} toggle={toggleTheme} />
          </div>
          <button onClick={onBack} className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:bg-slate-200 dark:hover:bg-slate-700">
            <ArrowRight className="w-3 h-3 rotate-180" /> Reset
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto p-6 md:p-12 relative z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 dark:bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />
        <div className="max-w-5xl mx-auto">
          <DebugPanel state={dataState} visible={debugVisible} />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <AnimatedWrapper>
                {activeSection === 'story' && (
                report.dataStory ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Data Story</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                        <h3 className="text-sm font-black text-cyan-500 uppercase tracking-widest mb-4">Distributions</h3>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{report.dataStory.distributions}</p>
                      </div>
                      <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                        <h3 className="text-sm font-black text-cyan-500 uppercase tracking-widest mb-4">Trends</h3>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{report.dataStory.trends}</p>
                      </div>
                      <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                        <h3 className="text-sm font-black text-cyan-500 uppercase tracking-widest mb-4">Correlations</h3>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{report.dataStory.correlations}</p>
                      </div>
                      <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                        <h3 className="text-sm font-black text-cyan-500 uppercase tracking-widest mb-4">Survival Patterns</h3>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{report.dataStory.survivalPatterns}</p>
                      </div>
                    </div>
                  </div>
                ) : <SectionLoader label="Data Story" />
              )}

              {activeSection === 'insights' && (
                report.aiInsights ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Upgraded AI Insights</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                      {report.aiInsights.map((insight, i) => (
                        <div key={i} className="p-8 bg-white dark:bg-slate-900/60 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 relative overflow-hidden group">
                          <div className={`absolute top-0 left-0 w-2 h-full ${
                            insight.type === 'anomaly' ? 'bg-rose-500' : 
                            insight.type === 'trend' ? 'bg-emerald-500' :
                            insight.type === 'pattern' ? 'bg-amber-500' : 'bg-cyan-500'
                          }`} />
                          
                          <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="flex-1 space-y-6">
                              <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                                  insight.type === 'anomaly' ? 'bg-rose-500/10 text-rose-500' : 
                                  insight.type === 'trend' ? 'bg-emerald-500/10 text-emerald-500' :
                                  insight.type === 'pattern' ? 'bg-amber-500/10 text-amber-500' : 'bg-cyan-500/10 text-cyan-500'
                                }`}>
                                  {insight.type}
                                </span>
                                <h3 className="text-xl font-black text-slate-900 dark:text-white leading-none">{insight.title}</h3>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Observation</div>
                                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{insight.observation}</p>
                                </div>
                                <div className="space-y-2">
                                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Impact</div>
                                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-bold">{insight.impact}</p>
                                </div>
                                <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-white/5">
                                  <div className="text-[10px] font-black text-cyan-500 uppercase tracking-widest mb-1">Recommended Action</div>
                                  <p className="text-sm text-slate-600 dark:text-cyan-100 italic">"{insight.action}"</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : <SectionLoader label="AI Insights" />
              )}

              {activeSection === 'decisions' && (
                report.recommendedActions ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Decision Support Panel</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {report.recommendedActions.map((rec, i) => (
                        <div key={i} className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 hover:shadow-2xl transition-all group flex flex-col">
                          <div className="flex justify-between items-start mb-6">
                            <div className={`p-3 rounded-xl ${
                              rec.category === 'risk' ? 'bg-rose-500/10 text-rose-500' :
                              rec.category === 'optimization' ? 'bg-cyan-500/10 text-cyan-500' :
                              'bg-amber-500/10 text-amber-500'
                            }`}>
                              {rec.category === 'risk' ? <AlertCircle className="w-6 h-6" /> : 
                               rec.category === 'optimization' ? <Zap className="w-6 h-6" /> :
                               <Target className="w-6 h-6" />}
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                              rec.priority === 'high' ? 'bg-rose-500 text-white' :
                              rec.priority === 'medium' ? 'bg-amber-500 text-white' :
                              'bg-slate-400 text-white'
                            }`}>
                              {rec.priority} PRIORITY
                            </span>
                          </div>
                          
                          <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none mb-3">{rec.title}</h3>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">{rec.category} recommendation</div>
                          
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 font-medium">
                            {rec.description}
                          </p>

                          <div className="mt-auto pt-4 border-t border-slate-50 dark:border-white/5">
                            <button className="flex items-center gap-2 text-[10px] font-black text-cyan-500 uppercase tracking-widest hover:gap-3 transition-all">
                              Execute Strategy <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : <SectionLoader label="Recommended Actions" />
              )}

              {activeSection === 'health' && (
                report.datasetHealth ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Dataset Health</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-3 p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-1">Overall Health Score</h3>
                          <p className="text-slate-400 text-xs">Based on structural integrity and completeness</p>
                        </div>
                        <div className="text-5xl font-black text-cyan-500">{report.datasetHealth.score}/100</div>
                      </div>
                      
                      {[
                        { label: 'Missing Values', value: `${report.datasetHealth.missingValues}%`, icon: AlertCircle, color: 'text-amber-500' },
                        { label: 'Duplicate Rows', value: `${report.datasetHealth.duplicateRows}%`, icon: FileText, color: 'text-blue-500' },
                        { label: 'Completeness', value: `${report.datasetHealth.completeness}%`, icon: ShieldCheck, color: 'text-emerald-500' }
                      ].map((metric, i) => (
                        <div key={i} className="p-6 bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-cyan-500/10 flex items-center gap-4">
                          <div className={`p-3 bg-slate-50 dark:bg-slate-800 rounded-xl ${metric.color}`}>
                            <metric.icon className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">{metric.value}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{metric.label}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {report.featureImportance && (
                      <div className="mt-12">
                        <h3 className="text-lg font-black uppercase tracking-widest mb-6">Feature Importance</h3>
                        <div className="space-y-4">
                          {report.featureImportance.map((feature, i) => (
                            <div key={i} className="flex items-center gap-4">
                              <div className="w-32 text-xs font-bold text-slate-600 dark:text-slate-300 truncate">{feature.feature}</div>
                              <div className="flex-1 h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${feature.importance * 100}%` }}
                                  transition={{ duration: 1, delay: i * 0.1 }}
                                  className="h-full bg-cyan-500"
                                />
                              </div>
                              <div className="w-12 text-right text-xs font-mono text-slate-500">{(feature.importance * 100).toFixed(0)}%</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : <SectionLoader label="Dataset Health" />
              )}

              {activeSection === 'summary' && (
                report.executiveSummary ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Core Strategy</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>
                    <div className={`p-8 md:p-12 bg-white dark:bg-slate-900/40 rounded-[2rem] border-2 border-slate-100 dark:border-cyan-500/20 shadow-[0_0_40px_rgba(34,211,238,0.05)] relative group overflow-hidden`}>
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0" />
                      <Sparkles className="absolute top-6 right-6 w-6 h-6 text-cyan-500/20 group-hover:text-cyan-500 transition-colors" />
                      <p className="text-lg md:text-xl text-slate-800 dark:text-slate-200 leading-relaxed font-medium tracking-tight">
                        <span className="text-4xl font-black text-cyan-500 leading-none float-left mr-3 mt-1 italic select-none">“</span>
                        {report.executiveSummary}
                      </p>
                    </div>

                    {/* Diagnostic Metrics */}
                    {report.dataQuality ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
                        {[
                          { icon: Target, label: "Response Speed", val: report.dataQuality.performanceMetrics.dataProcessingSpeed },
                          { icon: Gauge, label: "Inference Precision", val: report.dataQuality.performanceMetrics.accuracyScore },
                          { icon: ShieldCheck, label: "Cluster Stability", val: report.dataQuality.performanceMetrics.systemReliability },
                          { icon: Cpu, label: "Core Utilization", val: report.dataQuality.performanceMetrics.resourceUtilization }
                        ].map(m => (
                          <div key={m.label} className={`p-6 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-cyan-500/10 text-center hover:scale-105 transition-all group shadow-sm hover:shadow-xl`}>
                            <m.icon className="w-6 h-6 mx-auto mb-3 text-slate-400 dark:text-slate-600 group-hover:text-cyan-500 transition-colors" />
                            <div className="text-2xl font-black text-slate-900 dark:text-white mb-1 tracking-tighter">{m.val}%</div>
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{m.label}</div>
                            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800/50 rounded-full mt-4 overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${m.val}%` }}
                                transition={{ duration: 1.5, delay: 0.5, ease: "circOut" }}
                                className="h-full bg-cyan-500 shadow-[0_0_15px_#22d3ee]" 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
                        {[1,2,3,4].map(i => (
                          <div key={i} className={`h-36 bg-slate-100 dark:bg-slate-900/40 rounded-2xl animate-pulse border border-slate-200 dark:border-slate-800`} />
                        ))}
                      </div>
                    )}
                  </div>
                ) : <SectionLoader label="Executive Summary" />
              )}

              {activeSection === 'ppt' && (
                report.ppt ? (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Synthetic Media</RainbowText>
                      </h2>
                      <div className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                        <Presentation className="w-4 h-4 text-cyan-500" /> 
                        <span className="text-[10px] font-black text-slate-500 dark:text-cyan-500 uppercase tracking-widest">{report.ppt.length} Strategic Slides</span>
                      </div>
                    </div>

                    {report.ppt.some(s => s.title === 'Executive Overview') && (
                      <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3 text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                        <AlertCircle className="w-4 h-4" />
                        AI generation unavailable. Showing generated template content.
                      </div>
                    )}

                    <GammaViewer slides={report.ppt} />
                  </div>
                ) : <SectionLoader label="Presentation Deck" />
              )}

              {activeSection === 'charts' && (
                <div className="space-y-12">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Smart Visual Analytics</RainbowText>
                      </h2>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" /> Auto-Detected: {dataState.columns.length} Fields
                    </div>
                  </div>

                  {!dataState.isParsed || dataState.raw.length === 0 ? (
                    <div className="p-20 bg-slate-50 dark:bg-slate-900/40 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center gap-4">
                      <AlertCircle className="w-12 h-12 text-slate-400" />
                      <p className="text-sm font-black text-slate-500 uppercase tracking-widest">No valid data available for this visualization</p>
                    </div>
                  ) : (
                    <div className="space-y-12">
                      {/* Data Preview */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-cyan-500" />
                          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Live Data Sync Preview (First 5 records)</h3>
                        </div>
                        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-950/50">
                                {dataState.columns.map(c => (
                                  <th key={c.normalized} className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-slate-500 border-r border-slate-200 dark:border-slate-800 last:border-0 whitespace-nowrap">
                                    <div className="flex flex-col gap-1">
                                      <span className="text-slate-900 dark:text-white">{c.original}</span>
                                      <span className={c.type === 'numerical' ? 'text-cyan-500' : 'text-purple-500'}>{c.type}</span>
                                    </div>
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {dataState.first5Rows.map((row, i) => (
                                <tr key={i} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                                  {dataState.columns.map(c => (
                                    <td key={c.normalized} className="px-6 py-3 text-xs text-slate-600 dark:text-slate-400 border-r border-slate-100 dark:border-slate-800 last:border-0 font-mono whitespace-nowrap">
                                      {String(row[c.original]) || <span className="opacity-20 italic">null</span>}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Smart Analytics Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Cross-Field Intelligence (Multi-column charts) */}
                        {(() => {
                          const numCols = dataState.columns.filter(c => c.type === 'numerical');
                          const catCols = dataState.columns.filter(c => c.type === 'categorical');
                          const multiCharts: React.ReactNode[] = [];

                          // Scatter plot if 2+ numericals
                          if (numCols.length >= 2) {
                            const c1 = numCols[0];
                            const c2 = numCols[1];
                            const scatterData = dataState.raw.slice(0, 50).map(r => ({
                              x: parseFloat(r[c1.original]),
                              y: parseFloat(r[c2.original])
                            })).filter(d => !isNaN(d.x) && !isNaN(d.y));

                            if (scatterData.length > 5) {
                              multiCharts.push(
                                <LazyChart key="scatter">
                                  <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm md:col-span-2">
                                    <div className="flex justify-between items-start mb-6">
                                      <div>
                                        <h3 className="text-lg font-black text-slate-900 dark:text-cyan-400 uppercase tracking-tighter leading-none mb-1">Correlation Discovery</h3>
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{c1.original} vs {c2.original}</div>
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">Bivariate Relationship Analysis</div>
                                      </div>
                                      <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                        <Network className="w-4 h-4 text-emerald-500" />
                                      </div>
                                    </div>
                                    <div className="w-full h-64">
                                      <ResponsiveContainer width="100%" height="100%">
                                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                          <XAxis type="number" dataKey="x" name={c1.original} unit="" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                          <YAxis type="number" dataKey="y" name={c2.original} unit="" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                          <Scatter name="Points" data={scatterData} fill="#06b6d4" />
                                        </ScatterChart>
                                      </ResponsiveContainer>
                                    </div>
                                  </div>
                                </LazyChart>
                              );
                            }
                          }

                          // Grouped bar if cat + num
                          if (catCols.length >= 1 && numCols.length >= 1) {
                            const cat = catCols[0];
                            const num = numCols[0];
                            const groups: Record<string, { total: number, count: number }> = {};
                            dataState.raw.forEach(r => {
                              const cVal = String(r[cat.original] || 'Unknown');
                              const nVal = parseFloat(r[num.original]);
                              if (!isNaN(nVal)) {
                                if (!groups[cVal]) groups[cVal] = { total: 0, count: 0 };
                                groups[cVal].total += nVal;
                                groups[cVal].count += 1;
                              }
                            });
                            const groupedData = Object.entries(groups)
                              .map(([label, stats]) => ({ label, value: parseFloat((stats.total / stats.count).toFixed(2)) }))
                              .sort((a,b) => b.value - a.value)
                              .slice(0, 8);

                            if (groupedData.length > 1) {
                              multiCharts.push(
                                <LazyChart key="grouped">
                                  <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                                    <div className="flex justify-between items-start mb-6">
                                      <div>
                                        <h3 className="text-lg font-black text-slate-900 dark:text-cyan-400 uppercase tracking-tighter leading-none mb-1">Categorical Impact</h3>
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Avg {num.original} by {cat.original}</div>
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">Neural Aggregation Analysis</div>
                                      </div>
                                      <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                        <Gauge className="w-4 h-4 text-orange-500" />
                                      </div>
                                    </div>
                                    <CustomBarChart data={groupedData} />
                                  </div>
                                </LazyChart>
                              );
                            }
                          }

                          return multiCharts;
                        })()}

                        {dataState.columns.slice(0, 6).map((col, idx) => {
                          // Dynamic Chart Generation Logic
                          if (col.type === 'numerical') {
                            // Distribution chart for numericals
                            const values = dataState.raw.map(r => parseFloat(r[col.original])).filter(v => !isNaN(v));
                            if (values.length === 0) return null;
                            
                            const min = Math.min(...values);
                            const max = Math.max(...values);
                            const bins = 10;
                            const step = (max - min) / bins;
                            const histogramData = Array.from({ length: bins }, (_, i) => {
                              const bStart = min + i * step;
                              const bEnd = bStart + step;
                              const count = values.filter(v => v >= bStart && v < (i === bins - 1 ? bEnd + 1 : bEnd)).length;
                              return { label: `${bStart.toFixed(1)}-${bEnd.toFixed(1)}`, value: count };
                            });

                            return (
                              <LazyChart key={idx}>
                                <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                                  <div className="flex justify-between items-start mb-6">
                                    <div>
                                      <h3 className="text-lg font-black text-slate-900 dark:text-cyan-400 uppercase tracking-tighter leading-none mb-1">{col.original}</h3>
                                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">Smart Distribution Analysis</div>
                                    </div>
                                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                      <Target className="w-4 h-4 text-cyan-500" />
                                    </div>
                                  </div>
                                  <CustomBarChart data={histogramData} />
                                  <div className="mt-6 p-4 bg-slate-50 dark:bg-cyan-500/5 rounded-2xl border border-slate-100 dark:border-cyan-500/10 flex items-start gap-3">
                                    <Zap className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                                    <p className="text-xs text-slate-600 dark:text-slate-300 font-bold italic leading-relaxed">
                                      Mean detected at {(values.reduce((a,b)=>a+b,0)/values.length).toFixed(2)} with varying density across {bins} structural nodes.
                                    </p>
                                  </div>
                                </div>
                              </LazyChart>
                            );
                          } else {
                            // Value counts for categoricals
                            const counts: Record<string, number> = {};
                            dataState.raw.forEach(r => {
                              const val = String(r[col.original] || 'Unknown');
                              counts[val] = (counts[val] || 0) + 1;
                            });
                            const pieData = Object.entries(counts)
                              .map(([label, value]) => ({ label, value }))
                              .sort((a,b) => b.value - a.value)
                              .slice(0, 6);

                            return (
                              <LazyChart key={idx}>
                                <div className="p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm">
                                  <div className="flex justify-between items-start mb-6">
                                    <div>
                                      <h3 className="text-lg font-black text-slate-900 dark:text-cyan-400 uppercase tracking-tighter leading-none mb-1">{col.original}</h3>
                                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">Categorical Prevalence</div>
                                    </div>
                                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                      <PieChart className="w-4 h-4 text-purple-500" />
                                    </div>
                                  </div>
                                  <CustomPieChart data={pieData} />
                                  <div className="mt-6 p-4 bg-slate-50 dark:bg-purple-500/5 rounded-2xl border border-slate-100 dark:border-purple-500/10 flex items-start gap-3">
                                    <Zap className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                                    <p className="text-xs text-slate-600 dark:text-slate-300 font-bold italic leading-relaxed">
                                      Divergent categories identified. "{pieData[0]?.label}" dominates the cluster with {(pieData[0]?.value / dataState.raw.length * 100).toFixed(1)}% influence.
                                    </p>
                                  </div>
                                </div>
                              </LazyChart>
                            );
                          }
                        })}
                      </div>

                      {/* Gemini Analysis Section (If available) */}
                      {report.charts && (
                        <div className="pt-12 border-t border-slate-200 dark:border-slate-800">
                          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-8 text-center">Neural Synthetic Insights</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {report.charts.slice(0, 4).map((c, i) => (
                              <LazyChart key={i} delay={i * 0.1}>
                                <div className={`p-6 md:p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm group`}>
                                  <div className="flex justify-between items-start mb-6">
                                    <div>
                                      <h3 className="text-lg font-black text-slate-900 dark:text-cyan-400 uppercase tracking-tighter leading-none mb-1">{c.title}</h3>
                                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">{c.type} Synthesis</div>
                                    </div>
                                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                      <Sparkles className="w-4 h-4 text-indigo-500" />
                                    </div>
                                  </div>
                                  <div className="py-6 min-h-[200px] flex items-center justify-center">
                                    {c.type === 'heatmap' ? (
                                      <CustomHeatmap data={c.heatmapData || []} />
                                    ) : c.type === 'bar' ? (
                                      <CustomBarChart data={c.data || []} />
                                    ) : (c.type === 'donut' || c.type === 'pie') ? (
                                      <CustomPieChart data={c.data || []} />
                                    ) : c.type === 'line' ? (
                                      <CustomLineChart data={c.data || []} />
                                    ) : c.type === 'histogram' ? (
                                      <CustomHistogram data={c.data || []} />
                                    ) : (
                                      <div className="h-48 w-full flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 dark:text-slate-600 font-black uppercase tracking-widest text-[10px] bg-slate-50 dark:bg-black/20">
                                        Neural Overlay {c.type}
                                      </div>
                                    )}
                                  </div>
                                  <div className="mt-6 p-4 bg-slate-50 dark:bg-cyan-500/5 rounded-2xl border border-slate-100 dark:border-cyan-500/10 flex items-start gap-3">
                                    <Zap className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                                    <p className="text-xs text-slate-600 dark:text-slate-300 font-bold italic leading-relaxed">"{c.insight}"</p>
                                  </div>
                                </div>
                              </LazyChart>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeSection === 'quality' && (
                report.dataQuality ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Neural Diagnostics</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>

                    {report.dataQuality.rating === 4 && report.dataQuality.genuineness.includes('structural heuristic analysis') && (
                      <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3 text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                        <AlertCircle className="w-4 h-4" />
                        AI generation unavailable. Showing generated template content.
                      </div>
                    )}

                    <div className={`p-8 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 shadow-sm flex flex-col md:flex-row items-center gap-8`}>
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em]">System Rating</span>
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(s => <Star key={s} className={`w-6 h-6 ${s <= (report.dataQuality?.rating || 0) ? 'fill-cyan-500 text-cyan-500' : 'text-slate-100 dark:text-slate-800'}`} />)}
                        </div>
                      </div>
                      <div className="h-16 w-px bg-slate-200 dark:bg-slate-800 hidden md:block" />
                      <p className="text-lg text-slate-700 dark:text-slate-300 font-bold italic text-center md:text-left leading-relaxed">"{report.dataQuality.genuineness}"</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {report.dataQuality.recommendations.map((rec, i) => (
                        <div key={i} className={`p-6 bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-cyan-500/10 space-y-3 hover:border-cyan-500/30 transition-colors`}>
                          <div className="w-8 h-8 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-500 font-black text-xs">{i+1}</div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 font-bold leading-relaxed">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : <SectionLoader label="Quality Metrics" />
              )}

              {activeSection === 'modeling' && (
                report.systemModel ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Architecture Blueprints</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>
                    
                    {report.systemModel?.some(m => m.name?.includes('(DFD)')) && (
                      <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3 text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                        <AlertCircle className="w-4 h-4" />
                        AI generation unavailable. Showing generated template content.
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {report.systemModel?.map((m, i) => (
                        <LazyChart key={i} delay={i * 0.1}>
                          <div className={`p-6 bg-white dark:bg-slate-900/40 rounded-[2rem] border border-slate-100 dark:border-cyan-500/10 flex flex-col group hover:shadow-2xl transition-all`}>
                            <div className="flex items-center gap-3 mb-4">
                              <div className="p-2 bg-slate-900 dark:bg-slate-800 rounded-xl">
                                <Box className="w-4 h-4 text-cyan-500" />
                              </div>
                              <div>
                                <h3 className="font-black text-slate-900 dark:text-white uppercase text-xs leading-none mb-1">{m.name}</h3>
                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{m.type}</p>
                              </div>
                            </div>
                            <div className="mb-4 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-video shadow-inner bg-slate-50 dark:bg-black/20">
                              <AIImage prompt={m.prompt} type="diagram" alt={m.name} className="group-hover:scale-105 transition-transform duration-700" />
                            </div>
                            <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed italic">"{m.description}"</p>
                          </div>
                        </LazyChart>
                      ))}
                    </div>
                  </div>
                ) : <SectionLoader label="Architecture Models" />
              )}

              {activeSection === 'paper' && (
                report.basePaper ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
                        <RainbowText>Research Paper</RainbowText>
                      </h2>
                      <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    </div>

                    {report.basePaper.title?.includes('Strategic Analysis of Dataset Context') && (
                      <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3 text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                        <AlertCircle className="w-4 h-4" />
                        AI generation unavailable. Showing generated template content.
                      </div>
                    )}

                    <div className="max-w-3xl mx-auto px-6 py-10 md:px-16 md:py-16 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 relative">
                      <div className="text-center mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
                        <h3 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4 leading-tight font-serif">{report.basePaper.title || 'Research Paper'}</h3>
                        <div className="flex items-center justify-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                          <span>{new Date().toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div className="mb-10">
                        <h4 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 font-serif">Abstract</h4>
                        <p className="text-base text-slate-700 dark:text-slate-300 leading-8 text-justify">{report.basePaper.abstract || 'No abstract available.'}</p>
                      </div>

                      <div className="space-y-10">
                        {report.basePaper.sections?.map((s, i) => (
                          <div key={i}>
                            <h5 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 font-serif">
                              {s.heading}
                            </h5>
                            <div className="text-base text-slate-700 dark:text-slate-300 leading-8 text-justify">
                              {s.content.split('\n').map((paragraph, pIdx) => (
                                paragraph.trim() ? <p key={pIdx} className="mb-4">{paragraph}</p> : null
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
                        <div className="text-sm text-slate-400 italic">End of Document</div>
                      </div>
                    </div>
                  </div>
                ) : <SectionLoader label="Research Paper" />
              )}
              </AnimatedWrapper>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

const IntroView = ({ onStart, theme, toggleTheme }: { onStart: () => void; theme: 'dark' | 'light'; toggleTheme: () => void }) => (
  <div className="min-h-screen relative flex flex-col items-center justify-center p-6 overflow-hidden transition-colors duration-300">
    {/* Background Elements */}
    <div className="absolute inset-0 bg-premium-dark dark:block hidden" />
    <div className="absolute inset-0 bg-soft-cream dark:hidden block" />
    
    <Glow className="top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500" />
    <Glow className="bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500" />
    
    <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
      style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
    />

    <nav className="absolute top-0 left-0 right-0 p-8 flex justify-between items-center z-50">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
          <BarChart3 className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tighter text-slate-900 dark:text-white">
          <RainbowText>DATASCOPE</RainbowText>
        </span>
      </div>
      <ThemeToggle theme={theme} toggle={toggleTheme} />
    </nav>

    <div className="relative z-10 max-w-[1100px] w-full text-center mx-auto space-y-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center space-y-8"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest">
          <Sparkles className="w-3 h-3" />
          Next-Gen AI Analytics
        </div>
        
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-none">
          <RainbowText>Intelligent Data Dashboard</RainbowText>
        </h1>
        
        <p className="text-base md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
          The world's most advanced AI-driven data architect. Transform complex datasets into 
          structured research, visual narratives, and strategic insights in seconds.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="flex items-center justify-center"
      >
        <PremiumButton onClick={onStart} className="text-lg px-12 py-5">
          Initialize Core <ArrowRight className="w-5 h-5" />
        </PremiumButton>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-12 border-t border-slate-200 dark:border-white/10"
      >
        {[
          { label: "Processing", value: "500GB/s", icon: Zap },
          { label: "Accuracy", value: "99.9%", icon: ShieldCheck },
          { label: "AI Models", value: "Gemini 3.1", icon: Brain },
          { label: "Insights", value: "Real-time", icon: Activity }
        ].map((stat, i) => (
          <div key={i} className="space-y-1">
            <div className="flex items-center justify-center gap-2 text-slate-400 dark:text-slate-500">
              <stat.icon className="w-3 h-3" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{stat.label}</span>
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">{stat.value}</div>
          </div>
        ))}
      </motion.div>
    </div>

    {/* Floating Elements */}
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -20, 0],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            delay: i * 0.5,
          }}
          className="absolute rounded-full bg-indigo-500/20 blur-xl"
          style={{
            width: 100 + i * 50,
            height: 100 + i * 50,
            left: `${10 + i * 15}%`,
            top: `${20 + i * 10}%`,
          }}
        />
      ))}
    </div>
  </div>
);

const UploadView = ({ onGenerate, theme, toggleTheme, context, setContext, setDataState }: any) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rawData = results.data as any[];
        const errors = results.errors.map(err => `${err.type}: ${err.message}`);
        
        if (rawData.length > 0) {
          const headers = Object.keys(rawData[0]);
          const columns: ColumnMapping[] = headers.map(h => {
            const values = rawData.map(r => r[h]);
            return {
              original: h,
              normalized: normalizeColumnName(h),
              type: detectColumnType(values),
              sampleValues: values.slice(0, 10),
              missingCount: values.filter(v => v === null || v === undefined || v === '').length
            };
          });

          setDataState({
            raw: rawData,
            columns,
            first5Rows: rawData.slice(0, 5),
            errors,
            isParsed: true
          });

          // Update Gemini context
          const colInfo = columns.map(c => `[${c.type.toUpperCase()}] ${c.normalized}`).join(', ');
          const meta = `FILE: ${file.name}\nRECORDS: ${rawData.length}\nCOLUMNS: ${headers.length}\nFIELD MAPPING: ${colInfo}\n\nDATA SAMPLE (First 5000 chars):\n${JSON.stringify(rawData).slice(0, 5000)}`;
          setContext(meta);
        } else {
          setDataState((prev: any) => ({ ...prev, errors: ['File appeared empty or unreadable.'], isParsed: true }));
        }
      },
      error: (error) => {
        setDataState((prev: any) => ({ ...prev, errors: [error.message], isParsed: true }));
      }
    });
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 overflow-hidden transition-colors duration-300">
      <div className="absolute inset-0 bg-premium-dark dark:block hidden" />
      <div className="absolute inset-0 bg-soft-cream dark:hidden block" />
      
      <Glow className="top-0 right-0 w-[600px] h-[600px] bg-indigo-600" />
      <Glow className="bottom-0 left-0 w-[600px] h-[600px] bg-blue-600" />

      <nav className="absolute top-0 left-0 right-0 p-8 flex justify-between items-center z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <BarChart3 className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tighter text-slate-900 dark:text-white">
            <RainbowText>DATASCOPE</RainbowText>
          </span>
        </div>
        <ThemeToggle theme={theme} toggle={toggleTheme} />
      </nav>

      <div className="relative z-10 max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900 dark:text-white leading-none">
              Ingest Your <br />
              <span className="text-gradient">Data Assets.</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-medium leading-relaxed">
              Upload your CSV, JSON, or raw text files. Our neural engine will 
              automatically map the structure and prepare for synthesis.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "CSV Support", icon: FileSpreadsheet },
              { label: "JSON Mapping", icon: Database },
              { label: "Neural Parsing", icon: Brain },
              { label: "Instant Sync", icon: Zap }
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <feature.icon className="w-5 h-5 text-indigo-400" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">{feature.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <GlassCard className="p-6 md:p-8 space-y-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                <RainbowText>System Ingest</RainbowText>
              </h3>
              <p className="text-sm text-slate-500">Configure your data context below.</p>
            </div>

            <div className="space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group cursor-pointer p-6 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all flex flex-col items-center justify-center gap-3"
              >
                <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6 text-indigo-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Click to upload file</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">CSV, JSON, or TXT (Max 10MB)</p>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".csv,.json,.txt" />
              </div>

              <div className="relative">
                <div className="absolute top-3 left-4 text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Raw Context</div>
                <textarea 
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  className="w-full h-32 bg-slate-950/50 border border-white/10 rounded-2xl p-6 pt-10 text-xs font-mono text-slate-300 focus:outline-none focus:border-indigo-500/50 transition-all resize-none"
                  placeholder="Paste your data context here..."
                />
              </div>
            </div>

            <PremiumButton onClick={onGenerate} className="w-full py-5 text-lg">
              Generate Synthesis <Sparkles className="w-5 h-5" />
            </PremiumButton>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

const App = () => {
  const { theme, toggleTheme } = useTheme();
  const [view, setView] = useState<ViewState>('intro');
  const [context, setContext] = useState(DEFAULT_CONTEXT);
  const [slideCount] = useState(8);
  const [report, setReport] = useState<Partial<AnalysisReport>>({});
  const [loading, setLoading] = useState(false);
  const [dataState, setDataState] = useState<DataState>({
    raw: [],
    columns: [],
    first5Rows: [],
    errors: [],
    isParsed: false
  });

  const handleGenerate = async () => {
    setLoading(true);
    setReport({}); // Reset report
    try {
      // 1. Executive Summary (First priority)
      const summary = await generatePartialAnalysis<string>(context, 'executiveSummary', { type: Type.STRING });
      setReport(prev => ({ ...prev, executiveSummary: summary }));
      
      // Switch view once summary is ready
      setView('dashboard');
      setLoading(false);

      // Fire off remaining sections sequentially in the background to avoid rate limits/XHR errors
      const runBackgroundTasks = async () => {
        try {
          const quality = await generatePartialAnalysis<DataQuality>(context, 'dataQuality', reportSchema.properties.dataQuality);
          setReport(prev => ({ ...prev, dataQuality: quality }));

          const charts = await generatePartialAnalysis<ChartData[]>(context, 'charts', reportSchema.properties.charts);
          setReport(prev => ({ ...prev, charts: charts }));

          const ppt = await generatePartialAnalysis<RichSlide[]>(context, 'ppt', reportSchema.properties.ppt, slideCount);
          setReport(prev => ({ ...prev, ppt: ppt }));

          const model = await generatePartialAnalysis<SystemDiagram[]>(context, 'systemModel', reportSchema.properties.systemModel);
          setReport(prev => ({ ...prev, systemModel: model }));

          const paper = await generatePartialAnalysis<BasePaper>(context, 'basePaper', reportSchema.properties.basePaper);
          setReport(prev => ({ ...prev, basePaper: paper }));

          const survey = await generatePartialAnalysis<LiteratureEntry[]>(context, 'literatureSurvey', reportSchema.properties.literatureSurvey);
          setReport(prev => ({ ...prev, literatureSurvey: survey }));

          const health = await generatePartialAnalysis<DatasetHealth>(context, 'datasetHealth', reportSchema.properties.datasetHealth);
          setReport(prev => ({ ...prev, datasetHealth: health }));

          const importance = await generatePartialAnalysis<FeatureImportance[]>(context, 'featureImportance', reportSchema.properties.featureImportance);
          setReport(prev => ({ ...prev, featureImportance: importance }));

          const story = await generatePartialAnalysis<DataStory>(context, 'dataStory', reportSchema.properties.dataStory);
          setReport(prev => ({ ...prev, dataStory: story }));

          const insights = await generatePartialAnalysis<AIInsight[]>(context, 'aiInsights', reportSchema.properties.aiInsights);
          setReport(prev => ({ ...prev, aiInsights: insights }));

          const recommendations = await generatePartialAnalysis<RecommendedAction[]>(context, 'recommendedActions', reportSchema.properties.recommendedActions);
          setReport(prev => ({ ...prev, recommendedActions: recommendations }));
        } catch (err) {
          console.error("Background task failed", err);
        }
      };
      runBackgroundTasks();

    } catch (e) { 
      console.error(e);
      alert("Analysis failed. Ensure context is valid.");
      setLoading(false);
      setView('upload');
    }
  };

  if (loading && !report.executiveSummary) return <LoadingView />;

  return (
    <>
      <div className="fixed inset-0 bg-soft-cream dark:bg-gradient-to-br dark:from-[#0a192f] dark:via-[#1a0b2e] dark:to-[#020617] -z-20 transition-colors duration-300" />
      {view === 'intro' && <IntroView onStart={() => setView('upload')} theme={theme} toggleTheme={toggleTheme} />}
      {view === 'upload' && <UploadView context={context} setContext={setContext} onGenerate={handleGenerate} theme={theme} toggleTheme={toggleTheme} setDataState={setDataState} />}
      {view === 'dashboard' && <DashboardView report={report} onBack={() => setView('upload')} theme={theme} toggleTheme={toggleTheme} dataState={dataState} />}
    </>
  );
};

export default App;
