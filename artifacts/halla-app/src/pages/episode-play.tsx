/**
 * EpisodePlay – cinematic animated episode player
 * Episode 1: "أين يذهب مصروفي؟"
 *
 * 8 scenes + quiz, fully RTL Arabic, Framer Motion transitions.
 */
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import hallaImage from '@assets/halla_transparent.png';
import { useEpisodeProgress } from '@/hooks/useEpisodeProgress';
import { Star, SkipForward, ChevronRight, X } from 'lucide-react';

/* ─── Episode metadata ─────────────────────────────────── */
const EPISODE_ID = 1;
const EPISODE_POINTS = 50;

/* ─── Scene definitions ────────────────────────────────── */
type SceneId = 'intro' | 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 'finale' | 'quiz' | 'result';

interface SceneConfig {
  id: SceneId;
  duration: number; // ms (0 = manual only)
  label: string;
}

const SCENES: SceneConfig[] = [
  { id: 'intro',   duration: 3500,  label: 'العنوان' },
  { id: 's1',      duration: 8000,  label: 'صباح مشرق' },
  { id: 's2',      duration: 8500,  label: 'الإنفاق' },
  { id: 's3',      duration: 7000,  label: 'هللة تظهر' },
  { id: 's4',      duration: 9000,  label: 'رسم المصروف' },
  { id: 's5',      duration: 8000,  label: 'قوة التوفير' },
  { id: 's6',      duration: 7000,  label: 'التطبيق' },
  { id: 'finale',  duration: 6000,  label: 'النهاية' },
  { id: 'quiz',    duration: 0,     label: 'السؤال' },
  { id: 'result',  duration: 0,     label: 'النتيجة' },
];

const VIDEO_SCENES = SCENES.filter(s => s.id !== 'quiz' && s.id !== 'result');

/* ─── Helpers ──────────────────────────────────────────── */
function useSceneProgress(duration: number, onDone: () => void, active: boolean) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (!active || duration === 0) return;
    setPct(0);
    const start = Date.now();
    const raf = setInterval(() => {
      const elapsed = Date.now() - start;
      const p = Math.min((elapsed / duration) * 100, 100);
      setPct(p);
      if (p >= 100) { clearInterval(raf); onDone(); }
    }, 50);
    return () => clearInterval(raf);
  }, [active, duration, onDone]);
  return pct;
}

/* ─── Sub-components ───────────────────────────────────── */

/** Animated speech bubble */
function Bubble({ speaker, text, delay = 0, color = 'bg-white' }: { speaker: string; text: string; delay?: number; color?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4, type: 'spring', bounce: 0.35 }}
      className={`${color} rounded-2xl px-4 py-2.5 shadow-lg max-w-[230px] relative`}
      dir="rtl"
    >
      <p className="text-[10px] font-bold text-primary mb-0.5">{speaker}</p>
      <p className="text-[13px] font-semibold leading-snug text-gray-800">{text}</p>
    </motion.div>
  );
}

/** Floating coin */
function Coin({ delay = 0, x = 0 }: { delay?: number; x?: number }) {
  return (
    <motion.div
      className="absolute text-2xl pointer-events-none"
      initial={{ opacity: 1, y: 0, x, scale: 1 }}
      animate={{ opacity: 0, y: -80, x: x + (Math.random() * 40 - 20), scale: 0.5 }}
      transition={{ delay, duration: 1.2, ease: 'easeOut' }}
    >
      🪙
    </motion.div>
  );
}

/** Expense item for montage */
function ExpenseItem({ emoji, label, amount, delay }: { emoji: string; label: string; amount: number; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ delay, duration: 0.4 }}
      className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-3 py-2"
      dir="rtl"
    >
      <span className="text-xl">{emoji}</span>
      <span className="text-white font-bold text-sm flex-1">{label}</span>
      <span className="text-red-200 font-bold text-sm">-{amount} ر</span>
    </motion.div>
  );
}

/** Savings jar */
function SavingsJar({ fillPct }: { fillPct: number }) {
  return (
    <div className="relative w-24 h-32 mx-auto" dir="rtl">
      {/* Jar body */}
      <div className="absolute inset-x-2 bottom-0 top-4 bg-blue-100/80 rounded-b-2xl rounded-t-lg border-2 border-blue-300 overflow-hidden">
        <motion.div
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-amber-400 to-yellow-300"
          initial={{ height: '0%' }}
          animate={{ height: `${fillPct}%` }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
        >
          {/* Shimmer */}
          <div className="absolute inset-0 opacity-40 bg-gradient-to-r from-transparent via-white/60 to-transparent animate-pulse" />
        </motion.div>
      </div>
      {/* Lid */}
      <div className="absolute top-0 inset-x-0 h-5 bg-blue-300 rounded-t-xl border-2 border-blue-400 flex items-center justify-center">
        <div className="w-4 h-2 bg-blue-400 rounded-t-full" />
      </div>
      {/* Coins inside */}
      {fillPct > 30 && <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-0.5">
        {[...Array(Math.floor(fillPct / 20))].map((_, i) => (
          <span key={i} className="text-xs">🪙</span>
        ))}
      </div>}
    </div>
  );
}

/* ─── Scenes ────────────────────────────────────────────── */

function SceneIntro() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-6" dir="rtl">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="text-xs font-bold text-white/60 tracking-widest uppercase">حلقة ١</motion.div>

      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.7, type: 'spring', bounce: 0.4 }}
        className="text-5xl">💸</motion.div>

      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="text-3xl font-black text-white leading-tight">
        أين يذهب<br />مصروفي؟
      </motion.h1>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.5 }}
        className="text-white/70 text-sm max-w-[200px] leading-relaxed">
        تعلّم مع هللة وهلال كيف تتحكم في أموالك
      </motion.p>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
        className="flex items-center gap-2 mt-4">
        <img src={hallaImage} alt="هللة" className="w-16 h-16 object-contain drop-shadow-lg halla-active" style={{ clipPath: 'inset(33% 0 0 0)' }} />
        <span className="text-4xl">🧒🏽</span>
      </motion.div>
    </div>
  );
}

function SceneOne() {
  return (
    <div className="flex flex-col items-end justify-center h-full px-6 gap-5" dir="rtl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
        className="self-start text-xs font-bold text-white/60">المشهد الأول — صباح مشرق</motion.div>

      {/* Characters */}
      <div className="flex items-end justify-between w-full">
        {/* Dad */}
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          className="flex flex-col items-center gap-1">
          <span className="text-6xl">👨🏻</span>
          <span className="text-white/70 text-xs">الأب</span>
        </motion.div>
        {/* Coin transfer */}
        <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 0.8, duration: 0.5 }}
          className="text-4xl self-center">🪙🪙🪙</motion.div>
        {/* هلال */}
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          className="flex flex-col items-center gap-1">
          <span className="text-6xl">🧒🏽</span>
          <span className="text-white/70 text-xs">هلال</span>
        </motion.div>
      </div>

      {/* Dialogues */}
      <div className="space-y-3 w-full">
        <Bubble speaker="الأب" text="هذه مصروفك لهذا الأسبوع يا هلال — ١٠٠ ريال 💰" delay={1.2} />
        <Bubble speaker="هلال" text="واااو! سأشتري كل ما أريده! 🎉" delay={2.0} color="bg-amber-50" />
      </div>

      {/* Money visual */}
      <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.8 }}
        className="self-center bg-white/20 rounded-2xl px-6 py-3 text-center">
        <p className="text-white/70 text-xs mb-1">المبلغ المستلم</p>
        <p className="text-white text-4xl font-black">١٠٠ ر</p>
      </motion.div>
    </div>
  );
}

function SceneTwo() {
  const items = [
    { emoji: '☕', label: 'قهوة', amount: 15, delay: 0.2 },
    { emoji: '🍟', label: 'رقائق', amount: 12, delay: 0.7 },
    { emoji: '🍫', label: 'شوكولاتة', amount: 8, delay: 1.1 },
    { emoji: '🍦', label: 'آيس كريم', amount: 10, delay: 1.5 },
    { emoji: '🎮', label: 'لعبة', amount: 30, delay: 1.9 },
    { emoji: '🧸', label: 'دمية', amount: 20, delay: 2.3 },
  ];

  return (
    <div className="flex flex-col h-full px-5 pt-6 gap-3" dir="rtl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold text-white/60">
        المشهد الثاني — الإنفاق السريع
      </motion.div>
      <div className="space-y-2">
        {items.map(item => (
          <ExpenseItem key={item.emoji} {...item} />
        ))}
      </div>
      {/* Empty wallet */}
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 3.2 }}
        className="mt-2 text-center bg-red-500/30 rounded-2xl px-4 py-3">
        <span className="text-3xl">👛</span>
        <p className="text-white font-bold text-sm mt-1">المحفظة فارغة! 😰</p>
        <p className="text-white/70 text-xs">أُنفق ٩٥ ريال في يومين</p>
      </motion.div>
    </div>
  );
}

function SceneThree() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-6" dir="rtl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold text-white/60 self-start">
        المشهد الثالث — هللة تظهر
      </motion.div>
      {/* Sparkles */}
      <motion.div className="relative flex items-center justify-center">
        {['✨','⭐','💫','🌟','✨'].map((s, i) => (
          <motion.span key={i} className="absolute text-2xl"
            initial={{ opacity: 0, scale: 0, x: (i - 2) * 50, y: -30 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.5], y: [-30, -60, -80] }}
            transition={{ delay: 0.3 + i * 0.12, duration: 1.5, repeat: Infinity, repeatDelay: 1 }}>
            {s}
          </motion.span>
        ))}
        <motion.img src={hallaImage} alt="هللة"
          initial={{ scale: 0, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.5, type: 'spring', bounce: 0.5 }}
          className="w-40 h-40 object-contain drop-shadow-2xl relative z-10"
          style={{ clipPath: 'inset(33% 0 0 0)' }} />
      </motion.div>

      {/* هلال confused */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}
        className="flex items-center gap-3 bg-white/10 rounded-2xl px-4 py-2">
        <span className="text-4xl">🧒🏽</span>
        <span className="text-3xl">😕</span>
      </motion.div>

      {/* هللة dialogue */}
      <div className="space-y-3 w-full">
        <Bubble speaker="هللة" text="مرحباً يا هلال… هل تعلم أين ذهب مصروفك؟ 🤔" delay={1.6} color="bg-emerald-50" />
        <Bubble speaker="هلال" text="لا… لا أعرف! ذهب بسرعة كبيرة 😢" delay={2.6} color="bg-amber-50" />
      </div>
    </div>
  );
}

const PIE_DATA = [
  { name: 'طعام ومشروبات', value: 35, color: '#F59E0B' },
  { name: 'ألعاب', value: 30, color: '#6366F1' },
  { name: 'حلويات', value: 18, color: '#EC4899' },
  { name: 'مشروبات', value: 17, color: '#14B8A6' },
];

function SceneFour() {
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), 800); return () => clearTimeout(t); }, []);

  return (
    <div className="flex flex-col h-full px-4 pt-4 gap-3" dir="rtl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold text-white/60">
        المشهد الرابع — أين ذهبت الريالات؟
      </motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="bg-white/15 rounded-2xl overflow-hidden" style={{ height: 200 }}>
        {show && (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                dataKey="value" animationBegin={200} animationDuration={1200}>
                {PIE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, '']} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </motion.div>
      {/* Legend */}
      <div className="grid grid-cols-2 gap-1.5">
        {PIE_DATA.map((item, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.5 + i * 0.15 }}
            className="flex items-center gap-2 bg-white/10 rounded-xl px-2 py-1.5">
            <div className="w-3 h-3 rounded-full shrink-0" style={{ background: item.color }} />
            <span className="text-white text-[11px]">{item.name}</span>
            <span className="text-white/70 text-[11px] font-bold mr-auto">{item.value}%</span>
          </motion.div>
        ))}
      </div>
      <Bubble speaker="هللة"
        text="عندما نعرف أين نصرف أموالنا… نستطيع التحكم بها! 💡"
        delay={2.5} color="bg-emerald-50" />
    </div>
  );
}

function SceneFive() {
  const [jar, setJar] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      let v = 0;
      const i = setInterval(() => { v += 2; setJar(Math.min(v, 90)); if (v >= 90) clearInterval(i); }, 60);
      return () => clearInterval(i);
    }, 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 px-5" dir="rtl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold text-white/60 self-start">
        المشهد الخامس — قوة التوفير
      </motion.div>
      <div className="flex items-end gap-8">
        <div className="text-center">
          <SavingsJar fillPct={jar} />
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
            className="text-white font-bold text-sm mt-2">مدخرات الشهر</motion.p>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.5 }} className="text-center">
          <p className="text-white/70 text-xs mb-1">بـ ١٠ ريال يوميًا</p>
          <p className="text-5xl font-black text-amber-300">٣٠٠+</p>
          <p className="text-white/80 text-xs mt-1">ريال في شهر! 🎉</p>
          <span className="text-5xl">🤩</span>
          <p className="text-white/60 text-xs mt-1">هلال متفاجئ!</p>
        </motion.div>
      </div>
      <Bubble speaker="هللة"
        text="لو وفّرت فقط ١٠ ريالات يومياً… ستوفر أكثر من ٣٠٠ ريال في شهر واحد! 💰"
        delay={0.5} color="bg-emerald-50" />
    </div>
  );
}

function SceneSix() {
  const categories = [
    { icon: '🍔', label: 'طعام', amt: 35, color: '#F59E0B' },
    { icon: '🎮', label: 'ترفيه', amt: 30, color: '#6366F1' },
    { icon: '💊', label: 'صحة', amt: 10, color: '#10B981' },
    { icon: '🏠', label: 'ادخار', amt: 25, color: '#3B8C6E' },
  ];
  return (
    <div className="flex flex-col h-full px-4 pt-4 gap-4" dir="rtl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold text-white/60">
        المشهد السادس — تطبيق هللة
      </motion.div>
      {/* Mock App UI */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20">
        <p className="text-white/70 text-xs mb-1">لوحة التحكم</p>
        <p className="text-white font-black text-2xl">٣٤٦٬٠٠٠ ر</p>
        <div className="grid grid-cols-2 gap-2 mt-3">
          {categories.map((cat, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + i * 0.2 }}
              className="bg-white/10 rounded-xl p-2 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                style={{ background: cat.color + '33' }}>{cat.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-[11px] font-bold truncate">{cat.label}</p>
                <div className="h-1.5 bg-white/20 rounded-full mt-1 overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ background: cat.color }}
                    initial={{ width: 0 }} animate={{ width: `${cat.amt * 2}%` }}
                    transition={{ delay: 1 + i * 0.2, duration: 0.8 }} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2 }}
        className="bg-emerald-400/30 rounded-2xl py-2 px-4 text-center">
        <p className="text-white text-sm font-bold">📊 مصروفاتك مرتبة تلقائياً!</p>
      </motion.div>
      <Bubble speaker="هللة"
        text="مع تطبيق هللة يتم تصنيف مصروفاتك تلقائياً لتراها بوضوح 📱"
        delay={1.4} color="bg-emerald-50" />
    </div>
  );
}

function SceneFinale() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-6 text-center" dir="rtl">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold text-white/60">
        الخاتمة
      </motion.div>

      {/* Characters together */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, type: 'spring', bounce: 0.3 }}
        className="flex items-end gap-4">
        <img src={hallaImage} alt="هللة"
          className="w-28 h-28 object-contain drop-shadow-2xl halla-active"
          style={{ clipPath: 'inset(33% 0 0 0)' }} />
        <span className="text-6xl mb-2">🧒🏽</span>
      </motion.div>

      {/* Tagline */}
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, type: 'spring' }}
        className="bg-white/15 rounded-2xl px-6 py-4 border border-white/20">
        <p className="text-white text-lg font-black leading-snug">"كل ريال له قصة…</p>
        <p className="text-amber-300 text-lg font-black">ابدأ اليوم مع هللة"</p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
        className="space-y-1">
        <p className="text-white/70 text-xs">هللة تقول:</p>
        <p className="text-white text-sm font-bold italic">
          "لا تدع المال يقودك… بل قده أنت بحكمة"
        </p>
      </motion.div>

      {/* Stars */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5 }}
        className="flex gap-2">
        {[...Array(3)].map((_, i) => (
          <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ delay: 2.5 + i * 0.15, type: 'spring', bounce: 0.6 }}>
            <Star className="w-8 h-8 text-amber-400" fill="currentColor" />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Quiz ─────────────────────────────────────────────── */
const QUIZ = {
  question: 'ما أول خطوة تساعدك على الادخار؟',
  options: ['شراء المزيد من الأشياء', 'معرفة أين يذهب مصروفي', 'الاقتراض من الآخرين'],
  correct: 1,
  explanation: 'معرفة أين تُنفق أموالك هي الخطوة الأولى والأهم للتحكم فيها وادخارها!',
};

function SceneQuiz({ onAnswer }: { onAnswer: (correct: boolean) => void }) {
  const [selected, setSelected] = useState<number | null>(null);

  const handle = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    setTimeout(() => onAnswer(i === QUIZ.correct), 1000);
  };

  return (
    <div className="flex flex-col gap-4 px-5 py-6" dir="rtl">
      <div className="flex items-center gap-3">
        <img src={hallaImage} alt="هللة" className="w-14 h-14 object-contain halla-active" style={{ clipPath: 'inset(33% 0 0 0)' }} />
        <div>
          <p className="text-white/70 text-xs">سؤال الحلقة</p>
          <p className="text-white font-bold text-sm leading-snug">{QUIZ.question}</p>
        </div>
      </div>

      <div className="space-y-3 mt-2">
        {QUIZ.options.map((opt, i) => {
          let cls = 'bg-white/15 border border-white/20 text-white';
          if (selected !== null) {
            if (i === QUIZ.correct) cls = 'bg-emerald-500 border-emerald-400 text-white';
            else if (i === selected) cls = 'bg-red-500/70 border-red-400 text-white';
            else cls = 'bg-white/5 border-white/10 text-white/40';
          }
          return (
            <motion.button key={i} whileTap={{ scale: 0.97 }}
              onClick={() => handle(i)}
              className={`w-full text-right px-4 py-3 rounded-2xl font-semibold text-sm transition-all ${cls}`}>
              <span className="text-white/50 text-xs ml-2">{i + 1}.</span>
              {opt}
            </motion.button>
          );
        })}
      </div>

      {selected !== null && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white/15 rounded-2xl px-4 py-3">
          <p className="text-white text-xs leading-relaxed">{QUIZ.explanation}</p>
        </motion.div>
      )}
    </div>
  );
}

function SceneResult({ correct, points, onDone }: { correct: boolean; points: number; onDone: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 px-6 text-center" dir="rtl">
      {/* Confetti */}
      {correct && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(24)].map((_, i) => (
            <motion.div key={i} className="absolute w-2 h-2 rounded-full"
              style={{ left: `${Math.random() * 100}%`, background: ['#F59E0B','#10B981','#6366F1','#EC4899','#14B8A6'][i % 5] }}
              initial={{ y: -20, opacity: 1 }}
              animate={{ y: 700, opacity: 0, rotate: Math.random() * 360 }}
              transition={{ delay: Math.random() * 0.5, duration: 1.5 + Math.random() }} />
          ))}
        </div>
      )}

      <motion.img src={hallaImage} alt="هللة"
        initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', bounce: 0.5 }}
        className="w-32 h-32 object-contain drop-shadow-2xl relative z-10"
        style={{ clipPath: 'inset(33% 0 0 0)' }} />

      {correct ? (
        <>
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}>
            <p className="text-3xl font-black text-white mb-1">ممتاز يا بطل! 🎉</p>
            <p className="text-white/70 text-sm">أنت الآن أقرب إلى أن تصبح خبيراً مالياً</p>
          </motion.div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring', bounce: 0.5 }}
            className="bg-amber-400/20 border-2 border-amber-400 rounded-2xl px-8 py-4">
            <p className="text-amber-300 text-3xl font-black">+{points} 🪙</p>
            <p className="text-white/80 text-xs mt-1">نقطة مضافة لرصيدك</p>
          </motion.div>
        </>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <p className="text-2xl font-black text-white mb-1">لا بأس! 💪</p>
          <p className="text-white/70 text-sm">المحاولة القادمة ستكون أفضل</p>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        className="w-full space-y-2 mt-2">
        <div className="bg-white/10 rounded-2xl px-4 py-3 text-right">
          <p className="text-white/60 text-[10px] mb-0.5">الحلقة التالية</p>
          <p className="text-white text-sm font-bold">الفرق بين الحاجة والرغبة →</p>
        </div>
        <button onClick={onDone}
          className="w-full bg-white text-emerald-700 font-black py-3 rounded-2xl text-sm">
          العودة إلى الحلقات
        </button>
      </motion.div>
    </div>
  );
}

/* ─── Main Player ───────────────────────────────────────── */
export default function EpisodePlay() {
  const [, navigate] = useLocation();
  const { markCompleted, isCompleted } = useEpisodeProgress();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(false);

  const currentScene = SCENES[sceneIndex];
  const isVideoScene = VIDEO_SCENES.some(s => s.id === currentScene.id);
  const totalVideoScenes = VIDEO_SCENES.length;
  const videoSceneIndex = VIDEO_SCENES.findIndex(s => s.id === currentScene.id);
  const overallPct = isVideoScene ? ((videoSceneIndex + 1) / totalVideoScenes) * 100 : 100;

  const advance = useCallback(() => {
    setSceneIndex(i => Math.min(i + 1, SCENES.length - 1));
  }, []);

  const handleQuizAnswer = (correct: boolean) => {
    setQuizCorrect(correct);
    if (correct && !isCompleted(EPISODE_ID)) {
      markCompleted(EPISODE_ID, EPISODE_POINTS);
    }
    advance();
  };

  const handleDone = () => navigate('/episodes');

  // Auto-advance for timed scenes
  useSceneProgress(currentScene.duration, advance, currentScene.duration > 0);

  // BG gradient per scene
  const bgMap: Record<SceneId, string> = {
    intro:   'from-emerald-700 via-emerald-800 to-emerald-900',
    s1:      'from-amber-600 via-orange-700 to-orange-800',
    s2:      'from-red-700 via-red-800 to-rose-900',
    s3:      'from-violet-700 via-purple-800 to-indigo-900',
    s4:      'from-blue-700 via-blue-800 to-cyan-900',
    s5:      'from-teal-600 via-teal-700 to-emerald-800',
    s6:      'from-indigo-600 via-violet-700 to-purple-800',
    finale:  'from-emerald-600 via-emerald-700 to-teal-800',
    quiz:    'from-slate-700 via-slate-800 to-gray-900',
    result:  quizCorrect ? 'from-emerald-600 via-green-700 to-teal-800' : 'from-slate-600 via-slate-700 to-gray-800',
  };

  const sceneComponents: Record<SceneId, React.ReactNode> = {
    intro:   <SceneIntro />,
    s1:      <SceneOne />,
    s2:      <SceneTwo />,
    s3:      <SceneThree />,
    s4:      <SceneFour />,
    s5:      <SceneFive />,
    s6:      <SceneSix />,
    finale:  <SceneFinale />,
    quiz:    <SceneQuiz onAnswer={handleQuizAnswer} />,
    result:  <SceneResult correct={quizCorrect} points={EPISODE_POINTS} onDone={handleDone} />,
  };

  return (
    <div className={`fixed inset-0 z-[200] bg-gradient-to-b ${bgMap[currentScene.id]} flex flex-col`} dir="rtl">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 pt-safe pt-4 pb-2 shrink-0">
        <button onClick={handleDone}
          className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
          <X className="w-4 h-4 text-white" />
        </button>

        {/* Progress bar */}
        <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
          <motion.div className="h-full bg-white rounded-full"
            animate={{ width: `${overallPct}%` }}
            transition={{ duration: 0.4 }} />
        </div>

        {/* Scene label */}
        <span className="text-white/70 text-[10px] w-16 text-left truncate">{currentScene.label}</span>

        {/* Skip (for video scenes only) */}
        {currentScene.duration > 0 && (
          <button onClick={advance}
            className="flex items-center gap-0.5 text-white/60 text-[10px]">
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Scene area */}
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div key={currentScene.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="absolute inset-0 overflow-y-auto">
            {sceneComponents[currentScene.id]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom tap-to-advance (video scenes only) */}
      {currentScene.duration > 0 && (
        <div className="shrink-0 pb-safe pb-6 pt-2 flex justify-center">
          <button onClick={advance}
            className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-5 py-2.5 rounded-full text-sm font-bold">
            المشهد التالي <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
