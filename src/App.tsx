import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase, isSupabaseConfigured, getVoterToken } from './lib/supabase';
import {
  AlertTriangle,
  Volume2,
  VolumeX,
  Globe,
  ShieldAlert,
  Download,
  Share2,
  Copy,
  Check,
  Gavel,
  MessageSquare,
  Heart,
  Flag,
  Brain,
  Trophy,
  Sparkles,
  Flame,
  Siren,
  Settings,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Skull,
  Crown,
  Zap,
  X,
  Send,
  BarChart3,
  Smile,
  Meh,
  Frown
} from 'lucide-react';

// ============================================================================
// WEB AUDIO API SOUND ENGINE (Optional, Zero External Assets)
// ============================================================================
class SoundEngine {
  ctx: any;
  enabled: boolean;
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playClick() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, this.ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.065);
    } catch (_) {}
  }

  playAlarm() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now + i * 0.28);
        osc.frequency.linearRampToValueAtTime(880, now + i * 0.28 + 0.14);
        osc.frequency.linearRampToValueAtTime(440, now + i * 0.28 + 0.26);
        gain.gain.setValueAtTime(0.06, now + i * 0.28);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.28 + 0.27);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.28);
        osc.stop(now + i * 0.28 + 0.28);
      }
    } catch (_) {}
  }

  playGavel() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.18);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch (_) {}
  }

  playFanfare() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.09, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.36);
      });
    } catch (_) {}
  }
}

const sfx = new SoundEngine();

// ============================================================================
// DATA & CONSTANTS
// ============================================================================
const DIU_DEPARTMENTS = [
  'CSE', 'SWE', 'EEE', 'BBA', 'English', 'Law', 'Pharmacy',
  'Architecture', 'Civil Engineering', 'Textile Engineering',
  'Journalism & Media', 'Real Estate', 'Economics', 'Nutrition & Food',
  'Public Health', 'Tourism & Hospitality', 'MCT', 'DS', 'Other'
];

const SEMESTERS = [
  '1st Semester', '2nd Semester', '3rd Semester', '4th Semester',
  '5th Semester', '6th Semester', '7th Semester', '8th Semester',
  '9th Semester', '10th Semester', '11th Semester', '12th Semester'
];

const MOODS = [
  { id: 'confident', labelEn: 'Confident 😎', labelBn: 'আত্মবিশ্বাসী 😎' },
  { id: 'panicking', labelEn: 'Panicking 😰', labelBn: 'প্যানিক মোড 😰' },
  { id: 'philosopher', labelEn: 'Philosopher 🧘', labelBn: 'দার্শনিক মোড 🧘' },
  { id: 'pray', labelEn: 'Praying Only 🤲', labelBn: 'শুধু দোয়া ভরসা 🤲' },
  { id: 'dead', labelEn: 'Already Dead Inside 💀', labelBn: 'ভিতরে শেষ 💀' }
];

const INITIAL_CONFESSIONS = [
  {
    id: 'c1',
    text: 'CGPA দেখার আগে আব্বুর ফোন বন্ধ করে দিয়েছি। বেঁচে থাকলে আগামীকাল কথা হবে।',
    likes: 142,
    liked: false,
    reported: false,
    tag: 'Survival'
  },
  {
    id: 'c2',
    text: 'আমি পড়েছি, কিন্তু প্রশ্নের সাথে আমার কোনো পরিচয় হয়নি। মনে হলো অন্য সেমিস্টারের প্রশ্ন চলে আসছে!',
    likes: 218,
    liked: false,
    reported: false,
    tag: 'Exam Hall'
  },
  {
    id: 'c3',
    text: 'আমার CGPA আর আমার আত্মবিশ্বাস দুইটা সম্পূর্ণ আলাদা জিনিস। একটা গ্রাউন্ড ফ্লোরে, আরেকটা ছাদে।',
    likes: 187,
    liked: false,
    reported: false,
    tag: 'Reality'
  },
  {
    id: 'c4',
    text: 'I told my mom the server is down until I mentally prepare my PowerPoint presentation explaining my grades.',
    likes: 96,
    liked: false,
    reported: false,
    tag: 'Pro Move'
  }
];

const COURT_ACCUSATIONS = [
  {
    id: 'attendance',
    en: 'Attendance destroyed my future.',
    bn: 'অ্যাটেনডেন্স আমার ভবিষ্যৎ ধ্বংস করে দিয়েছে।'
  },
  {
    id: 'assignments',
    en: 'Assignments were my biggest enemy.',
    bn: 'অ্যাসাইনমেন্ট আর ল্যাব রিপোর্ট আমার সবচেয়ে বড় শত্রু।'
  },
  {
    id: 'alien_paper',
    en: 'The question paper was from another planet.',
    bn: 'প্রশ্নপত্র মনে হয় মঙ্গল গ্রহ থেকে ডাউনলোড করা হয়েছিল।'
  },
  {
    id: 'wrong_study',
    en: 'I studied everything except what came in the exam.',
    bn: 'আমি সব পড়ে গেছি, শুধু যা পরীক্ষায় আসছে তা বাদে।'
  },
  {
    id: 'sleep',
    en: 'My sleep schedule deserves compensation.',
    bn: 'আমার ঘুমের রুটিনের জন্য ক্ষতিপূরণ চাই।'
  },
  {
    id: 'trust_prep',
    en: 'I trusted my preparation. Biggest mistake.',
    bn: 'নিজের প্রিপারেশনের ওপর ভরসা করেছিলাম। জীবনের সবচেয়ে বড় ভুল।'
  }
];

const VERDICTS = [
  {
    titleEn: 'GUILTY OF OPTIMISM',
    titleBn: 'অতিরিক্ত আশাবাদের দায়ে দোষী',
    msgEn: 'Court finds you guilty of saying "Next semester I will study from Day 1." Sentence: 2 cups of tong tea and immediate nap.',
    msgBn: 'আদালত আপনাকে "আগামী সেমিস্টারে প্রথম দিন থেকেই পড়ব" বলার দায়ে দোষী সাব্যস্ত করেছে। শাস্তি: ২ কাপ টং চা ও সাথে সাথে ঘুম।'
  },
  {
    titleEn: 'MERCY GRANTED (BARELY)',
    titleBn: 'কোনোমতে জামিন মঞ্জুর',
    msgEn: 'Considering your late-night sacrifice and 47 open browser tabs, the court grants you Alhamdulillah immunity.',
    msgBn: 'রাত জেগে ৪৭টা ট্যাব খুলে পড়ার ত্যাগের কথা বিবেচনা করে আদালত আপনাকে আলহামদুলিল্লাহ জামিন প্রদান করেছে।'
  },
  {
    titleEn: 'PERMANENT BACKBENCHER LICENSE',
    titleBn: 'স্থায়ী ব্যাকবেঞ্চার লাইসেন্স',
    msgEn: 'You have survived on vibes, PDF summaries, and pure luck. Case dismissed with a warning: stop checking the portal every 3 minutes.',
    msgBn: 'ভাইব, শর্ট সাজেশন আর ভাগ্যের জোরে আপনি টিকে আছেন। কেস ডিসমিসড! তবে প্রতি ৩ মিনিটে পোর্টাল রিফ্রেশ করা বন্ধ করুন।'
  },
  {
    titleEn: 'EMOTIONAL DAMAGE COMPENSATION',
    titleBn: 'মানসিক ক্ষতিপূরণের রায়',
    msgEn: 'The court agrees that the question paper violated peace treaties. You are officially excused from explaining your CGPA to relatives.',
    msgBn: 'আদালত একমত যে প্রশ্নপত্র ছিল অন্য গ্রহের। আত্মীয়-স্বজনদের কাছে রেজাল্ট ব্যাখ্যা করা থেকে আপনাকে অব্যাহতি দেওয়া হলো।'
  }
];

const QUIZ_QUESTIONS = [
  {
    qEn: 'How many hours did you actually study before the final?',
    qBn: 'ফাইনালের আগে সত্যি করে বলো, কত ঘণ্টা পড়েছিলে?',
    options: [
      { en: 'Started 1 month ago with color-coded notes', bn: '১ মাস আগে থেকেই রঙিন নোট করে পড়েছি', type: 'topper' },
      { en: '6 hours total + 4 energy drinks', bn: 'মোট ৬ ঘণ্টা + ৪টা এনার্জি ড্রিংক', type: 'lastmin' },
      { en: 'Opened the PDF, cried, closed the PDF', bn: 'পিডিএফ খুলছি, কাঁদছি, বন্ধ করে দিছি', type: 'panic' },
      { en: 'Wait... we had a final exam?', bn: 'কী... ফাইনাল পরীক্ষা ছিল নাকি?', type: 'unbothered' }
    ]
  },
  {
    qEn: 'How confident were you walking into the exam hall?',
    qBn: 'পরীক্ষার হলে ঢোকার সময় কনফিডেন্স কেমন ছিল?',
    options: [
      { en: 'Calculated my exact GPA already', bn: 'আগেই নিজের এক্স্যাক্ট জিপিএ হিসাব করে ফেলেছি', type: 'overthinker' },
      { en: 'Calm, ready to dominate', bn: 'শান্ত, কোপ দেওয়ার জন্য রেডি', type: 'topper' },
      { en: 'Praying the invigilator is kind', bn: 'দোয়া করছিলাম স্যার যেন ভালো হন', type: 'lastmin' },
      { en: 'Zero stress, maximum vibes', bn: 'কোনো প্যারা নাই, ফুল চিল', type: 'unbothered' }
    ]
  },
  {
    qEn: 'What was your reaction after seeing the question paper?',
    qBn: 'প্রশ্নপত্র হাতে পাওয়ার পর প্রথম রিঅ্যাকশন কী ছিল?',
    options: [
      { en: 'Checked the course code twice', bn: 'কোর্স কোড দুইবার চেক করেছি', type: 'panic' },
      { en: 'Started writing non-stop like a printer', bn: 'প্রিন্টারের মতো নন-স্টপ লেখা শুরু করেছি', type: 'topper' },
      { en: 'Calculated how many marks I need to pass', bn: 'পাস করতে আর কত মার্ক লাগবে হিসাব করেছি', type: 'overthinker' },
      { en: 'Wrote whatever felt morally correct', bn: 'মনের মাধুরী মিশিয়ে যা সঠিক মনে হয়েছে লিখেছি', type: 'lastmin' }
    ]
  },
  {
    qEn: 'Did you complete all assignments and lab reports?',
    qBn: 'সব অ্যাসাইনমেন্ট আর ল্যাব রিপোর্ট কি টাইমমতো জমা দিয়েছিলে?',
    options: [
      { en: 'Submitted 2 days early', bn: '২ দিন আগেই সাবমিট করে দিছি', type: 'topper' },
      { en: 'Submitted at 11:59 PM (sweating)', bn: 'রাত ১১:৫৯ মিনিটে ঘামতে ঘামতে সাবমিট করেছি', type: 'lastmin' },
      { en: 'Rewrote my friend’s code carefully', bn: 'বন্ধুরটা খুব যত্ন করে এডিট করেছি', type: 'unbothered' },
      { en: 'Forgot one and now I cannot sleep', bn: 'একটা মিস গেছে, এখন রাতে ঘুম আসে না', type: 'overthinker' }
    ]
  },
  {
    qEn: 'How many times did you refresh the result portal today?',
    qBn: 'আজকে রেজাল্ট পোর্টাল কতবার রিফ্রেশ করেছো?',
    options: [
      { en: 'Lost count after 50', bn: '৫০ বারের পর হিসাব হারিয়ে ফেলেছি', type: 'panic' },
      { en: 'Checking every 5 minutes just in case', bn: 'প্রতি ৫ মিনিট পরপর চেক করছি', type: 'overthinker' },
      { en: 'Once, I will let friends tell me', bn: 'একবার, বন্ধুরা জানালেই দেখবো', type: 'unbothered' },
      { en: 'I wait silently and trust my hard work', bn: 'চুপচাপ অপেক্ষা করছি, নিজের কাজের ওপর ভরসা আছে', type: 'topper' }
    ]
  },
  {
    qEn: 'When a friend asks "How did you do?", you reply:',
    qBn: 'বন্ধু যখন জিজ্ঞেস করে "পরীক্ষা কেমন হলো?", তখন তুমি কী বলো?',
    options: [
      { en: 'Bro I failed for sure (actually gets A+)', bn: 'দোস্ত আমি নিশ্চিত ফেল (পরে A+ পায়)', type: 'topper' },
      { en: 'Let us not talk about that tragedy', bn: 'ওই ট্র্যাজেডি নিয়ে আর কথা না বলি', type: 'panic' },
      { en: 'Alhamdulillah, better than expected', bn: 'আলহামদুলিল্লাহ, যা আশা করেছিলাম তার চেয়ে ভালো', type: 'unbothered' },
      { en: 'Proceeds to analyze every single question', bn: 'প্রতিটা প্রশ্নের পোস্টমর্টেম শুরু করি', type: 'overthinker' }
    ]
  },
  {
    qEn: 'What is your biggest fear on Result Day?',
    qBn: 'রেজাল্টের দিন তোমার সবচেয়ে বড় ভয় কী?',
    options: [
      { en: 'Parents asking "What did your cousin get?"', bn: 'আব্বু-আম্মুর প্রশ্ন: "তোমার কাজিন কত পেলো?"', type: 'panic' },
      { en: 'Losing 0.05 CGPA from my target', bn: 'টার্গেট থেকে ০.০৫ সিজিপিএ কমে যাওয়া', type: 'overthinker' },
      { en: 'Slow internet during peak panic', bn: 'প্যানিকের মুহূর্তে নেট স্লো হয়ে যাওয়া', type: 'lastmin' },
      { en: 'Nothing scares me anymore', bn: 'আমাকে আর কোনো কিছুই ভয় পাওয়ায় না', type: 'unbothered' }
    ]
  },
  {
    qEn: 'Your night-before-exam fuel is:',
    qBn: 'পরীক্ষার আগের রাতের প্রধান জ্বালানি কী?',
    options: [
      { en: '3 cups of red/milk tea + determination', bn: '৩ কাপ চা আর মনের জোর', type: 'lastmin' },
      { en: 'Pure adrenaline and panic', bn: 'পিওর অ্যাড্রেনালিন আর প্যানিক', type: 'panic' },
      { en: 'A peaceful 8 hours of sleep', bn: 'শান্তিতে ৮ ঘণ্টার ঘুম', type: 'unbothered' },
      { en: 'Water, discipline, and revision sheets', bn: 'পানি, ডিসিপ্লিন আর রিভিশন শিট', type: 'topper' }
    ]
  },
  {
    qEn: 'What will you do if your CGPA disappoints you?',
    qBn: 'রেজাল্ট মনমতো না হলে প্রথম কী করবে?',
    options: [
      { en: 'Open LinkedIn and feel motivated for 4 mins', bn: 'লিংকডইন খুলে ৪ মিনিটের জন্য মোটিভেটেড হবো', type: 'overthinker' },
      { en: 'Treat myself to biriyani anyway', bn: 'যা ই হোক, নিজেকে বিরিয়ানি ট্রিট দেবো', type: 'unbothered' },
      { en: 'Swear I will study daily next semester', bn: 'শপথ নেবো নেক্সট সেমিস্টারে প্রতিদিন পড়বো', type: 'lastmin' },
      { en: 'Dramatically stare at the ceiling fan', bn: 'সিলিং ফ্যানের দিকে তাকিয়ে দার্শনিক হয়ে যাবো', type: 'panic' }
    ]
  },
  {
    qEn: 'Final question: Are you ready for THE FINAL BOSS?',
    qBn: 'শেষ প্রশ্ন: তুমি কি ফাইনাল বসের মুখোমুখি হতে প্রস্তুত?',
    options: [
      { en: 'Born ready! Let us go!', bn: 'জন্ম থেকেই রেডি! হোক খেলা!', type: 'topper' },
      { en: 'My hands are shaking already', bn: 'আমার হাত এখনই কাঁপছে', type: 'panic' },
      { en: 'Whatever happens, happens', bn: 'যা হওয়ার হবে, দেখা যাবে', type: 'unbothered' },
      { en: 'I need 5 more minutes of overthinking', bn: 'আমাকে আরও ৫ মিনিট ভাবার সময় দাও', type: 'overthinker' }
    ]
  }
];

const PERSONALITIES = {
  overthinker: {
    title: 'THE OVERTHINKER',
    emoji: '🤯',
    en: 'You calculated 14 possible CGPA scenarios before the portal even loaded. Breathe—you did better than your brain thinks!',
    bn: 'পোর্টাল লোড হওয়ার আগেই তুমি ১৪টা সম্ভাব্য সিজিপিএ হিসাব করে ফেলেছো। শ্বাস নাও—তোমার ব্রেইন যতটা ভয় পাচ্ছে, রেজাল্ট তার চেয়ে ভালো হবে!'
  },
  topper: {
    title: 'THE SECRET TOPPER',
    emoji: '🤫',
    en: 'You say "I didn’t study anything bro" and then casually drop a 3.90+. Respect the hustle, legend!',
    bn: 'তুমি বলো "দোস্ত কিচ্ছু পড়ি নাই", তারপর চুপচাপ ৩.৯০+ নিয়ে বেরিয়ে আসো। লিজেন্ড, তোমার টেকনিকটা আমাদেরও শিখিয়ে দিও!'
  },
  lastmin: {
    title: 'THE LAST-MINUTE LEGEND',
    emoji: '⚡',
    en: 'You compress an entire semester into 6 chaotic hours of pure survival instinct. Somehow, it always works.',
    bn: 'পুরো সেমিস্টারের পড়া ৬ ঘণ্টায় শেষ করার অলৌকিক ক্ষমতা তোমার আছে। যেভাবেই হোক, শেষ মুহূর্তে তুমি উতরে যাও!'
  },
  panic: {
    title: 'THE WALKING PANIC ATTACK',
    emoji: '🚨',
    en: 'Your heart rate is currently higher than your attendance percentage. Drink water and turn off group chat notifications!',
    bn: 'তোমার হার্টবিট এখন তোমার অ্যাটেনডেন্স পার্সেন্টেজের চেয়েও বেশি। পানি খাও আর গ্রুপ চ্যাটের নোটিফিকেশন মিউট করো!'
  },
  unbothered: {
    title: 'THE UNBOTHERED STUDENT',
    emoji: '🧘',
    en: 'CGPA is temporary, peace of mind is permanent. Nothing can shake your inner zen—even on Result Day.',
    bn: 'সিজিপিএ অস্থায়ী, মনের শান্তি চিরস্থায়ী। রেজাল্টের দিনও তোমার চিল মুড কেউ ভাঙতে পারে না!'
  }
};

const RANDOM_MEMES = [
  {
    en: 'Portal loading... My heart: 180 BPM. My WiFi: 2 KB/s.',
    bn: 'পোর্টাল লোড হচ্ছে... হার্টবিট ১৮০, আর ওয়াইফাই ২ কেবিপিএস!'
  },
  {
    en: 'CGPA before result: "I am the king of this semester." CGPA after result: "Life is an illusion."',
    bn: 'CG আসার আগে সবাই রাজা, CG আসার পরে সবাই দার্শনিক!'
  },
  {
    en: 'Me deleting WhatsApp so relatives cannot ask "Beta, koto pailen?"',
    bn: 'আত্মীয়দের "বাবা কত পাইলা?" প্রশ্ন থেকে বাঁচতে হোয়াটসঅ্যাপ আনইনস্টল করার সময়!'
  },
  {
    en: 'When the exam question is strictly from the 1 slide you skipped at 3 AM.',
    bn: 'রাত ৩টায় যে ১টা স্লাইড স্কিপ করেছিলে, ঠিক সেখান থেকেই ১০ মার্কের প্রশ্ন!'
  },
  {
    en: 'Official survival rule: Never celebrate until the final transcript says PASS.',
    bn: 'অফিশিয়াল নিয়ম: ট্রান্সক্রিপ্টে পাস না দেখা পর্যন্ত কাউকে মিষ্টি খাওয়ানো নিষেধ।'
  }
];

const EMERGENCY_MESSAGES = [
  {
    en: 'CODE RED: Turn off your phone, grab a cup of cha, and pretend the internet is broken in Bangladesh!',
    bn: 'কোড রেড: ফোন বন্ধ করো, এক কাপ চা নাও, আর ভাব ধরো যে সারাদেশে ইন্টারনেট ডাউন!'
  },
  {
    en: 'ALERT: Your mom just asked "Result ki aajke?". Evacuate to your friend’s mess immediately!',
    bn: 'সতর্কতা: আম্মু এইমাত্র জিজ্ঞেস করলেন "রেজাল্ট কি আজকে?"। দ্রুত বন্ধুর মেসে পালিয়ে যাও!'
  },
  {
    en: 'SYSTEM OVERRIDE: Remember, a number cannot define your genius. Unless it’s 4.00, then flex immediately.',
    bn: 'সিস্টেম অ্যালার্ট: একটা সংখ্যা তোমাকে বিচার করতে পারে না। তবে ৪.০০ পেলে সাথে সাথে স্টোরি দাও!'
  }
];

// ============================================================================
// UTILITY: GENERATE FUNNY REACTION FROM CGPA
// ============================================================================
function getCgpaReaction(cgpaStr) {
  const val = parseFloat(cgpaStr);
  if (!cgpaStr || isNaN(val)) {
    return {
      title: 'MYSTERY SURVIVOR 🕶️',
      color: '#FF6D00',
      en: 'Protecting your CGPA like a state secret. Wise move, legend!',
      bn: 'নিজের CGPA গোপন রেখে দারুণ বুদ্ধিমানের কাজ করেছো। শান্তিতে থাকো লিজেন্ড!'
    };
  }
  if (val >= 3.9) {
    return {
      title: 'GPA GOD 👑',
      color: '#FFD700',
      en: 'Even the final boss bowed down to you. Share your notes, please!',
      bn: 'ফাইনাল বসও তোমার কাছে হার মেনেছে! দয়া করে আমাদের নোটগুলো শেয়ার করো!'
    };
  }
  if (val >= 3.6) {
    return {
      title: 'ACADEMIC LEGEND 🔥',
      color: '#FF6D00',
      en: 'Flawless victory! Your parents are already calling the neighbors.',
      bn: 'দারুণ কোপ দিয়েছো! আব্বু-আম্মু ইতিমধ্যেই পাড়া-প্রতিবেশীদের ফোন দেওয়া শুরু করেছেন!'
    };
  }
  if (val >= 3.25) {
    return {
      title: 'ALHAMDULILLAH SURVIVOR 🤲',
      color: '#00E676',
      en: 'Strong, steady, and officially safe from family lectures.',
      bn: 'আলহামদুলিল্লাহ! নিরাপদ জোন—পরিবারের লেকচার থেকে সম্পূর্ণ মুক্ত!'
    };
  }
  if (val >= 2.8) {
    return {
      title: 'SEMESTER WARRIOR ⚔️',
      color: '#FF9100',
      en: 'You fought the assignments, the quizzes, and your own sleep. Respect!',
      bn: 'অ্যাসাইনমেন্ট, কুইজ আর ঘুমের সাথে যুদ্ধ করে টিকে আছো। ফুল রেসপেক্ট!'
    };
  }
  if (val >= 2.25) {
    return {
      title: 'BACKBENCHER LEGEND 😎',
      color: '#FF5252',
      en: 'Survived on pure vibes and last-night miracles. Next semester is yours!',
      bn: 'শেষ রাতের জাদু আর ভাইবের জোরে উতরে গেছো। নেক্সট সেমিস্টার তোমার!'
    };
  }
  return {
    title: 'ACADEMIC GHOST 💀',
    color: '#FF1744',
    en: 'The comeback story starts right now. Legendary plot twist loading...',
    bn: 'আসল কামব্যাক স্টোরি এখান থেকেই শুরু! ইতিহাসের সেরা প্লট টুইস্ট আসছে...'
  };
}

// ============================================================================
// UTILITY: CANVAS POSTER GENERATOR (PNG EXPORT)
// ============================================================================
function drawCyberPoster(canvas, data) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = 1080;
  const h = 1080;
  canvas.width = w;
  canvas.height = h;

  // Deep cyber background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#050507');
  bg.addColorStop(0.5, '#12050a');
  bg.addColorStop(1, '#050507');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255, 23, 68, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < w; i += 60) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(w, i);
    ctx.stroke();
  }

  // Glowing frame border
  const accent = data.template === 'royal' ? '#FF9100' : data.template === 'news' ? '#FF1744' : '#FF1744';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.strokeStyle = 'rgba(255, 109, 0, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, w - 128, h - 128);

  // Top Header Badge
  ctx.fillStyle = accent;
  ctx.fillRect(100, 105, w - 200, 62);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  const badgeText =
    data.template === 'royal'
      ? 'ROYAL ACADEMIC DECREE • FALL 2026'
      : data.template === 'news'
      ? 'BREAKING NEWS • DIU RESULT DAY'
      : 'EMERGENCY ALERT • DIU RESULT DAY';
  ctx.fillText(badgeText, w / 2, 146);

  // Main Branding
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 58px Orbitron, sans-serif';
  ctx.fillText('THE FINAL BOSS', w / 2, 260);

  ctx.fillStyle = '#FF6D00';
  ctx.font = 'bold 26px Rajdhani, sans-serif';
  ctx.fillText('FALL 2026 • UNOFFICIAL STUDENT ENTERTAINMENT POSTER', w / 2, 308);

  // Student Name & Info Panel
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(100, 355, w - 200, 210);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 2;
  ctx.strokeRect(100, 355, w - 200, 210);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 22px Rajdhani, sans-serif';
  ctx.fillText('CANDIDATE NAME', w / 2, 402);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 50px Rajdhani, sans-serif';
  ctx.fillText((data.name || 'ANONYMOUS WARRIOR').toUpperCase(), w / 2, 462);

  ctx.fillStyle = '#FF6D00';
  ctx.font = 'bold 30px Rajdhani, sans-serif';
  const deptLine = `${data.dept || 'DIU'}  •  ${data.semester || 'FALL 2026'}${
    data.cgpa ? `  •  CGPA: ${data.cgpa}` : ''
  }`;
  ctx.fillText(deptLine, w / 2, 522);

  // Funny Title
  ctx.fillStyle = '#FF1744';
  ctx.font = 'bold 54px Orbitron, sans-serif';
  ctx.fillText(data.title || 'SEMESTER SURVIVOR', w / 2, 675);

  // Message wrap
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '32px "Noto Sans Bengali", Rajdhani, sans-serif';
  const words = (data.message || 'One Result. A Thousand Emotions. Zero Peace.').split(' ');
  let line = '';
  let y = 760;
  const maxWidth = 820;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), w / 2, y);
      line = words[n] + ' ';
      y += 48;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), w / 2, y);

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = 'bold 20px Rajdhani, sans-serif';
  ctx.fillText('UNOFFICIAL ENTERTAINMENT ONLY • NOT AN OFFICIAL DIU RESULT PORTAL', w / 2, 995);
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Loading Boot Screen
  const [booting, setBooting] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);

  // Language & Audio Preferences (persisted)
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('diu_boss_lang') || 'en';
    } catch {
      return 'en';
    }
  });
  const [muted, setMuted] = useState(false);

  // Countdown Configuration
  // Tentative result announcement target: 29 Dec 2026, 1:30 PM Bangladesh time (UTC+6).
  // Keep this fixed for visitors; change this constant only after confirming the official time.
  const [targetDate] = useState('2026-12-29T13:30');
  const [previewResultDay, setPreviewResultDay] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Section 2: CGPA Reaction Generator
  const [rName, setRName] = useState('');
  const [rDept, setRDept] = useState('CSE');
  const [rCustomDept, setRCustomDept] = useState('');
  const [rSem, setRSem] = useState('6th Semester');
  const [rCgpa, setRCgpa] = useState('');
  const [rMood, setRMood] = useState('panicking');
  const [generatedReaction, setGeneratedReaction] = useState(null);
  const posterCanvasRef = useRef(null);

  // Section 3: CGPA Court
  const [selectedAccusations, setSelectedAccusations] = useState(['attendance', 'alien_paper']);
  const [courtVerdict, setCourtVerdict] = useState(null);
  const [gavelSlam, setGavelSlam] = useState(false);

  // Section 4: Confession Wall (Local Demo)
  const [confessions, setConfessions] = useState(() => isSupabaseConfigured ? [] : INITIAL_CONFESSIONS);
  const [newConfession, setNewConfession] = useState('');
  const [confessionNotice, setConfessionNotice] = useState('');

  // Section 5: 10-Question Survival Test
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null);
  const quizCanvasRef = useRef(null);

  // Section 6: Department Battle (Local Demo Votes)
  const [deptVotes, setDeptVotes] = useState<Record<string, number>>(() => Object.fromEntries(DIU_DEPARTMENTS.map((dept) => [dept, 0])));
  const [votedDept, setVotedDept] = useState(() => { try { return localStorage.getItem('diu_final_boss_dept_voted'); } catch { return null; } });

  // Section 7: Meme Factory
  const [mTemplate, setMTemplate] = useState('emergency');
  const [mName, setMName] = useState('');
  const [mDept, setMDept] = useState('CSE');
  const [mSem, setMSem] = useState('FALL 2026');
  const [mCgpa, setMCgpa] = useState('');
  const [mTitle, setMTitle] = useState('SEMESTER SURVIVOR');
  const [mMessage, setMMessage] = useState('CG আসার আগে সবাই রাজা, CG আসার পরে সবাই দার্শনিক!');
  const memeCanvasRef = useRef(null);

  // Section 8: Viral Extras
  const [emergencyOverlay, setEmergencyOverlay] = useState(false);
  const [emergencyMsg, setEmergencyMsg] = useState(EMERGENCY_MESSAGES[0]);
  const [randomMeme, setRandomMeme] = useState(RANDOM_MEMES[0]);
  const [moodPoll, setMoodPoll] = useState<Record<string, number>>({ scared: 0, chill: 0, praying: 0 });
  const [userMoodVote, setUserMoodVote] = useState(() => { try { return localStorage.getItem('diu_final_boss_mood_voted'); } catch { return null; } });
  const [copiedId, setCopiedId] = useState(null);

  // Sync audio mute state
  useEffect(() => {
    sfx.enabled = !muted;
  }, [muted]);

  // Persist language
  useEffect(() => {
    try {
      localStorage.setItem('diu_boss_lang', lang);
    } catch {}
  }, [lang]);

  // Load shared community data from Supabase. If credentials are absent, the UI stays in clearly-labelled demo mode.
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const loadCommunityData = async () => {
      const [confessionRes, deptRes, moodRes] = await Promise.all([
        supabase.from('confessions').select('id, body, likes, created_at').eq('status', 'approved').order('created_at', { ascending: false }).limit(60),
        supabase.from('department_vote_totals').select('department, votes'),
        supabase.from('mood_vote_totals').select('mood, votes')
      ]);
      if (!active) return;
      if (!confessionRes.error && confessionRes.data) setConfessions(confessionRes.data.map((row) => ({ id: row.id, text: row.body, likes: row.likes || 0, liked: false, reported: false, tag: 'Community' })));
      if (!deptRes.error && deptRes.data) setDeptVotes((prev) => ({ ...prev, ...Object.fromEntries(deptRes.data.map((row) => [row.department, Number(row.votes)])) }));
      if (!moodRes.error && moodRes.data) setMoodPoll((prev) => ({ ...prev, ...Object.fromEntries(moodRes.data.map((row) => [row.mood, Number(row.votes)])) }));
    };
    loadCommunityData();
    // Poll aggregate/public data periodically. This avoids exposing voter tokens through Realtime policies.
    const refreshTimer = window.setInterval(loadCommunityData, 15000);
    return () => { active = false; window.clearInterval(refreshTimer); };
  }, []);

  // Boot sequence animation
  useEffect(() => {
    const interval = setInterval(() => {
      setBootProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setBooting(false), 260);
          return 100;
        }
        return prev + 12;
      });
    }, 80);
    return () => clearInterval(interval);
  }, []);

  // Countdown tick
  useEffect(() => {
    const tick = () => {
      const target = new Date(`${targetDate}:00+06:00`).getTime();
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0 || previewResultDay) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60)
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetDate, previewResultDay]);

  const isResultDayMode = previewResultDay || Date.now() >= new Date(`${targetDate}:00+06:00`).getTime();

  // Copy helper
  const handleCopy = (text, id) => {
    sfx.playClick();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Smooth scroll
  const scrollTo = (id) => {
    sfx.playClick();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Generate Reaction
  const handleGenerateReaction = (e) => {
    e.preventDefault();
    sfx.playFanfare();
    const rx = getCgpaReaction(rCgpa);
    const finalDept = rDept === 'Other' ? rCustomDept.trim() || 'DIU' : rDept;
    setGeneratedReaction({
      name: rName.trim() || (lang === 'bn' ? 'অজ্ঞাত যোদ্ধা' : 'Anonymous Warrior'),
      dept: finalDept,
      semester: rSem,
      cgpa: rCgpa.trim(),
      mood: rMood,
      ...rx
    });
  };

  // Download Poster PNG
  const downloadPosterPNG = () => {
    sfx.playClick();
    if (!generatedReaction || !posterCanvasRef.current) return;
    drawCyberPoster(posterCanvasRef.current, {
      template: 'emergency',
      name: generatedReaction.name,
      dept: generatedReaction.dept,
      semester: generatedReaction.semester,
      cgpa: generatedReaction.cgpa,
      title: generatedReaction.title.replace(/[^\x00-\x7F]/g, '').trim() || 'SURVIVOR',
      message: lang === 'bn' ? generatedReaction.bn : generatedReaction.en
    });
    const url = posterCanvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `DIU-Result-Day-${generatedReaction.dept}.png`;
    a.click();
  };

  // Download Meme PNG
  const downloadMemePNG = () => {
    sfx.playClick();
    if (!memeCanvasRef.current) return;
    drawCyberPoster(memeCanvasRef.current, {
      template: mTemplate,
      name: mName.trim() || 'DIU STUDENT',
      dept: mDept,
      semester: mSem,
      cgpa: mCgpa.trim(),
      title: mTitle.trim() || 'SEMESTER SURVIVOR',
      message: mMessage.trim()
    });
    const url = memeCanvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `DIU-Meme-Card-${mTemplate}.png`;
    a.click();
  };

  // Download Quiz PNG
  const downloadQuizPNG = () => {
    sfx.playClick();
    if (!quizResult || !quizCanvasRef.current) return;
    drawCyberPoster(quizCanvasRef.current, {
      template: 'royal',
      name: rName.trim() || 'SURVIVAL TEST TAKER',
      dept: rDept === 'Other' ? rCustomDept || 'DIU' : rDept,
      semester: 'FALL 2026',
      cgpa: '',
      title: quizResult.title,
      message: lang === 'bn' ? quizResult.bn : quizResult.en
    });
    const url = quizCanvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `DIU-Survival-Personality.png`;
    a.click();
  };

  // Court Verdict
  const handleCourtVerdict = (random = false) => {
    sfx.playGavel();
    setGavelSlam(true);
    setTimeout(() => setGavelSlam(false), 500);
    const chosen = random
      ? VERDICTS[Math.floor(Math.random() * VERDICTS.length)]
      : VERDICTS[selectedAccusations.length % VERDICTS.length];
    setCourtVerdict(chosen);
  };

  // Confession Submit: public submissions are queued for moderation in Supabase.
  const handleConfessionSubmit = async (e) => {
    e.preventDefault();
    const text = newConfession.trim();
    if (!text) return;
    sfx.playClick();
    if (supabase) {
      const { error } = await supabase.from('confessions').insert({ body: text, status: 'pending' });
      if (error) {
        setConfessionNotice(lang === 'bn' ? 'সাবমিট হয়নি। একটু পরে আবার চেষ্টা করো।' : 'Submission failed. Please try again shortly.');
      } else {
        setNewConfession('');
        setConfessionNotice(lang === 'bn' ? 'কনফেশন জমা হয়েছে! মডারেটর অনুমোদন করলে সবার wall-এ দেখা যাবে।' : 'Confession submitted! It will appear publicly after moderator approval.');
      }
    } else {
      const item = { id: `local-${Date.now()}`, text, likes: 0, liked: false, reported: false, pendingModeration: true, tag: lang === 'bn' ? 'লোকাল ডেমো' : 'Local Demo' };
      setConfessions((prev) => [item, ...prev]);
      setNewConfession('');
      setConfessionNotice(lang === 'bn' ? 'ডেমো মোড: এটি শুধু এই ব্রাউজারে দেখা যাবে, অন্যদের কাছে নয়।' : 'Demo mode: this is visible only in this browser, not to other visitors.');
    }
    setTimeout(() => setConfessionNotice(''), 6000);
  };

  // Quiz Answer Handler
  const handleQuizAnswer = (type) => {
    sfx.playClick();
    const nextAnswers = [...quizAnswers, type];
    setQuizAnswers(nextAnswers);
    if (quizIndex + 1 < QUIZ_QUESTIONS.length) {
      setQuizIndex(quizIndex + 1);
    } else {
      // Calculate dominant personality
      const counts: Record<string, number> = {};
      nextAnswers.forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
      const winner = Object.entries(counts).sort((a, b) => Number(b[1]) - Number(a[1]))[0][0];
      sfx.playFanfare();
      setQuizResult(PERSONALITIES[winner] || PERSONALITIES.overthinker);
    }
  };

  // Department vote: one vote per browser token, enforced by a Supabase unique constraint.
  const handleDeptVote = async (dept) => {
    sfx.playClick();
    if (votedDept) return;
    if (supabase) {
      const { error } = await supabase.rpc('cast_department_vote', { p_department: dept, p_voter_token: getVoterToken() });
      if (error) return;
      setVotedDept(dept);
      try { localStorage.setItem('diu_final_boss_dept_voted', dept); } catch {}
      const { data } = await supabase.from('department_vote_totals').select('department, votes');
      if (data) setDeptVotes(Object.fromEntries(data.map((row) => [row.department, Number(row.votes)])));
    } else {
      setDeptVotes((prev) => ({ ...prev, [dept]: (prev[dept] || 0) + 1 }));
      setVotedDept(dept);
      try { localStorage.setItem('diu_final_boss_dept_voted', dept); } catch {}
    }
  };

  // Trigger Emergency Button
  const triggerEmergency = () => {
    sfx.playAlarm();
    setEmergencyMsg(EMERGENCY_MESSAGES[Math.floor(Math.random() * EMERGENCY_MESSAGES.length)]);
    setEmergencyOverlay(true);
  };

  const totalDeptVotes = useMemo(
    () => Object.values(deptVotes).reduce((a, b) => Number(a) + Number(b), 0),
    [deptVotes]
  );

  // ============================================================================
  // RENDER: BOOT SCREEN
  // ============================================================================
  if (booting) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&family=Orbitron:wght@600;700;900&family=Rajdhani:wght@500;600;700&display=swap');
          body { background: #050507; color: #f8fafc; font-family: 'Rajdhani', 'Noto Sans Bengali', sans-serif; }
          .font-display { font-family: 'Orbitron', sans-serif; }
        `}</style>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,23,68,0.18),transparent_60%)]" />
        <Skull className="w-16 h-16 text-[#FF1744] animate-pulse mb-6" />
        <p className="font-display text-xs tracking-[0.35em] text-[#FF6D00] mb-2">
          SYSTEM INITIALIZING // FALL 2026
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-black text-center tracking-wider mb-6">
          DIU RESULT DAY: <span className="text-[#FF1744]">THE FINAL BOSS</span>
        </h1>
        <div className="w-full max-w-xs h-2 bg-white/10 rounded-full overflow-hidden border border-white/10 mb-3">
          <div
            className="h-full bg-gradient-to-r from-[#FF1744] to-[#FF6D00] transition-all duration-100"
            style={{ width: `${bootProgress}%` }}
          />
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span>LOADING SURVIVAL PROTOCOLS... {bootProgress}%</span>
          <button
            onClick={() => setBooting(false)}
            className="underline text-[#FF6D00] hover:text-white cursor-pointer"
          >
            SKIP
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 overflow-x-hidden relative selection:bg-[#FF1744] selection:text-white">
      {/* Global Fonts & Custom Keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&family=Orbitron:wght@600;700;800;900&family=Rajdhani:wght@400;500;600;700&display=swap');
        html { scroll-behavior: smooth; }
        body {
          background-color: #050507;
          color: #f8fafc;
          font-family: 'Rajdhani', 'Noto Sans Bengali', sans-serif;
        }
        .font-display { font-family: 'Orbitron', sans-serif; }
        .font-bn { font-family: 'Noto Sans Bengali', 'Rajdhani', sans-serif; }
        .cyber-grid {
          background-image:
            linear-gradient(to right, rgba(255, 23, 68, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 23, 68, 0.06) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        .glass {
          background: rgba(16, 16, 24, 0.72);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .glow-red { box-shadow: 0 0 30px rgba(255, 23, 68, 0.28); }
        .glow-orange { box-shadow: 0 0 28px rgba(255, 109, 0, 0.26); }
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-ticker {
          display: flex;
          width: max-content;
          animation: ticker 26s linear infinite;
        }
        @keyframes slam {
          0% { transform: scale(1.4) rotate(-18deg); opacity: 0.4; }
          50% { transform: scale(0.95) rotate(6deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        .animate-slam { animation: slam 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
      `}</style>

      {/* Atmospheric Background */}
      <div className="fixed inset-0 cyber-grid pointer-events-none z-0" />
      <div className="fixed top-[-15%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#FF1744]/15 blur-[140px] pointer-events-none z-0" />
      <div className="fixed bottom-[-15%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#FF6D00]/12 blur-[140px] pointer-events-none z-0" />

      {/* Top Emergency Ticker */}
      <div className="relative z-40 bg-[#FF1744] text-white text-xs sm:text-sm font-bold py-1.5 overflow-hidden border-b border-black/30">
        <div className="animate-ticker gap-12 whitespace-nowrap">
          <span>⚠️ UNOFFICIAL STUDENT ENTERTAINMENT PROJECT — DOES NOT PUBLISH OFFICIAL DIU RESULTS</span>
          <span>🔥 FALL 2026: CG আসার আগে সবাই রাজা, CG আসার পরে সবাই দার্শনিক!</span>
          <span>🚨 ONE RESULT. A THOUSAND EMOTIONS. ZERO PEACE.</span>
          <span>⚠️ UNOFFICIAL STUDENT ENTERTAINMENT PROJECT — DOES NOT PUBLISH OFFICIAL DIU RESULTS</span>
          <span>🔥 FALL 2026: CG আসার আগে সবাই রাজা, CG আসার পরে সবাই দার্শনিক!</span>
          <span>🚨 ONE RESULT. A THOUSAND EMOTIONS. ZERO PEACE.</span>
        </div>
      </div>

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-30 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#FF1744] to-[#FF6D00] flex items-center justify-center shrink-0 glow-red">
              <Skull className="w-5 h-5 text-white" />
            </div>
            <div className="truncate">
              <div className="font-display text-sm sm:text-base font-black tracking-wider leading-none">
                DIU <span className="text-[#FF1744]">FINAL BOSS</span>
              </div>
              <div className="text-[10px] tracking-[0.22em] text-[#FF6D00] font-semibold">
                FALL 2026 • UNOFFICIAL
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-300">
            <button onClick={() => scrollTo('reaction')} className="hover:text-[#FF6D00] transition cursor-pointer">
              {lang === 'bn' ? 'রিঅ্যাকশন' : 'Reaction'}
            </button>
            <button onClick={() => scrollTo('court')} className="hover:text-[#FF6D00] transition cursor-pointer">
              {lang === 'bn' ? 'কোর্ট' : 'CGPA Court'}
            </button>
            <button onClick={() => scrollTo('confessions')} className="hover:text-[#FF6D00] transition cursor-pointer">
              {lang === 'bn' ? 'কনফেশন' : 'Confessions'}
            </button>
            <button onClick={() => scrollTo('quiz')} className="hover:text-[#FF6D00] transition cursor-pointer">
              {lang === 'bn' ? 'সার্ভাইভাল টেস্ট' : 'Survival Test'}
            </button>
            <button onClick={() => scrollTo('meme')} className="hover:text-[#FF6D00] transition cursor-pointer">
              {lang === 'bn' ? 'মিম ফ্যাক্টরি' : 'Meme Factory'}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              onClick={() => {
                sfx.playClick();
                setLang(lang === 'en' ? 'bn' : 'en');
              }}
              className="px-3 py-1.5 rounded-lg glass hover:border-[#FF6D00] text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer"
              title="Switch Language"
            >
              <Globe className="w-4 h-4 text-[#FF6D00]" />
              <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
            </button>

            {/* Mute/Unmute Toggle */}
            <button
              onClick={() => setMuted(!muted)}
              className={`p-2 rounded-lg glass transition cursor-pointer ${
                muted ? 'text-slate-500 border-white/10' : 'text-[#FF1744] border-[#FF1744]/50'
              }`}
              title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        {/* ====================================================================
            1. HERO SECTION
        ==================================================================== */}
        <section className="pt-12 sm:pt-20 pb-16 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FF1744]/15 border border-[#FF1744]/40 text-[#FF6D00] text-xs sm:text-sm font-bold tracking-widest mb-6">
            <AlertTriangle className="w-4 h-4 text-[#FF1744] animate-pulse" />
            <span>
              {isResultDayMode
                ? lang === 'bn'
                  ? (previewResultDay ? 'ফলাফল দিবস মোড (প্রিভিউ)' : 'ফলাফল দিবস মোড সক্রিয়')
                  : (previewResultDay ? 'RESULT DAY MODE PREVIEW' : 'RESULT DAY MODE ACTIVE')
                : lang === 'bn'
                ? 'এডিশন: ফল ২০২৬ • সব ডিপার্টমেন্ট'
                : 'EDITION: FALL 2026 • ALL DEPARTMENTS'}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] mb-4">
            DIU RESULT DAY
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF1744] via-[#FF6D00] to-[#FF1744]">
              THE FINAL BOSS
            </span>
          </h1>

          <p className="text-lg sm:text-2xl text-slate-300 font-semibold max-w-2xl mb-2">
            {lang === 'bn'
              ? 'তোমার সেমিস্টার এখন তোমার বিচার করতে যাচ্ছে।'
              : 'Your semester is about to judge you.'}
          </p>
          <p className="text-sm sm:text-base text-[#FF6D00] font-bold tracking-wide mb-2">
            One Result. A Thousand Emotions. Zero Peace.
          </p>
          <p className="font-bn text-base sm:text-lg text-slate-200 bg-white/5 border border-white/10 px-4 py-1.5 rounded-lg mb-10">
            “CG আসার আগে সবাই রাজা, CG আসার পরে সবাই দার্শনিক!”
          </p>

          {/* Countdown Box */}
          <div className="w-full max-w-3xl glass rounded-2xl p-5 sm:p-8 border-[#FF1744]/30 glow-red mb-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <span className="text-xs font-display tracking-[0.2em] text-slate-400">
                {isResultDayMode
                  ? lang === 'bn'
                    ? (previewResultDay ? '🔥 ডেমো প্রিভিউ চলছে' : '🔥 রেজাল্ট ডে মোড চলছে')
                    : (previewResultDay ? '🔥 RESULT DAY PREVIEW' : '🔥 RESULT DAY MODE')
                  : lang === 'bn'
                  ? 'রেজাল্ট ডে পর্যন্ত কাউন্টডাউন'
                  : 'COUNTDOWN TO RESULT DAY'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    sfx.playClick();
                    setPreviewResultDay(!previewResultDay);
                  }}
                  className={`text-xs px-3 py-1 rounded-md border font-bold cursor-pointer transition ${
                    previewResultDay
                      ? 'bg-[#FF1744] border-[#FF1744] text-white'
                      : 'border-white/20 text-slate-300 hover:border-[#FF6D00]'
                  }`}
                >
                  {previewResultDay ? 'EXIT PREVIEW' : 'PREVIEW RESULT DAY'}
                </button>
              </div>
            </div>



            <div className="grid grid-cols-4 gap-2 sm:gap-5">
              {[
                { label: lang === 'bn' ? 'দিন' : 'DAYS', value: timeLeft.days },
                { label: lang === 'bn' ? 'ঘণ্টা' : 'HOURS', value: timeLeft.hours },
                { label: lang === 'bn' ? 'মিনিট' : 'MINS', value: timeLeft.minutes },
                { label: lang === 'bn' ? 'সেকেন্ড' : 'SECS', value: timeLeft.seconds }
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-black/60 border border-white/10 rounded-xl py-4 sm:py-6 px-2"
                >
                  <div className="font-display text-2xl sm:text-5xl font-black text-white tabular-nums">
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[#FF6D00] mt-1">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <button
              onClick={() => scrollTo('reaction')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#FF1744] to-[#FF6D00] text-white font-display text-sm font-bold tracking-wider hover:scale-[1.03] active:scale-[0.98] transition glow-red cursor-pointer"
            >
              {lang === 'bn' ? 'আমি রেজাল্টের জন্য রেডি 🔥' : "I'M READY FOR MY RESULT"}
            </button>
            <button
              onClick={() => scrollTo('quiz')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl glass border-[#FF6D00]/40 text-white font-display text-sm font-bold tracking-wider hover:bg-white/10 transition cursor-pointer"
            >
              {lang === 'bn' ? 'সার্ভাইভাল জোনে প্রবেশ করো' : 'ENTER THE SURVIVAL ZONE'}
            </button>
          </div>
        </section>

        {/* ====================================================================
            2. CGPA REACTION GENERATOR & POSTER
        ==================================================================== */}
        <section id="reaction" className="py-12 scroll-mt-20">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="w-6 h-6 text-[#FF6D00]" />
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wide">
              {lang === 'bn' ? 'CGPA রিঅ্যাকশন জেনারেটর' : 'CGPA REACTION GENERATOR'}
            </h2>
          </div>
          <p className="text-slate-400 text-sm sm:text-base mb-6">
            {lang === 'bn'
              ? 'আসল CGPA দেওয়া বাধ্যতামূলক নয়! শুধু মজার ফিকশনাল পোস্টার বানিয়ে বন্ধুদের সাথে শেয়ার করো।'
              : 'Optional CGPA — never required. Generate a fictional entertainment poster and share it!'}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <form onSubmit={handleGenerateReaction} className="glass rounded-2xl p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold tracking-wider text-slate-300 mb-1.5">
                  {lang === 'bn' ? 'নাম (ঐচ্ছিক)' : 'NAME (OPTIONAL)'}
                </label>
                <input
                  type="text"
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: রাফি / সাদিয়া' : 'e.g. Rafi / Sadia'}
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF1744]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold tracking-wider text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'ডিপার্টমেন্ট' : 'DEPARTMENT'}
                  </label>
                  <select
                    value={rDept}
                    onChange={(e) => setRDept(e.target.value)}
                    className="w-full bg-[#0a0a0f] border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF1744]"
                  >
                    {DIU_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold tracking-wider text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'সেমিস্টার' : 'SEMESTER'}
                  </label>
                  <select
                    value={rSem}
                    onChange={(e) => setRSem(e.target.value)}
                    className="w-full bg-[#0a0a0f] border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF1744]"
                  >
                    {SEMESTERS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {rDept === 'Other' && (
                <div>
                  <label className="block text-xs font-bold tracking-wider text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'নিজের ডিপার্টমেন্ট লিখুন' : 'ENTER DEPARTMENT MANUALLY'}
                  </label>
                  <input
                    type="text"
                    value={rCustomDept}
                    onChange={(e) => setRCustomDept(e.target.value)}
                    placeholder="Department Name"
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6D00]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold tracking-wider text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'CGPA (ঐচ্ছিক)' : 'CGPA (OPTIONAL)'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={rCgpa}
                    onChange={(e) => setRCgpa(e.target.value)}
                    placeholder="e.g. 3.45"
                    className="w-full bg-black/50 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF1744]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold tracking-wider text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'বর্তমান মুড' : 'CURRENT MOOD'}
                  </label>
                  <select
                    value={rMood}
                    onChange={(e) => setRMood(e.target.value)}
                    className="w-full bg-[#0a0a0f] border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF1744]"
                  >
                    {MOODS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {lang === 'bn' ? m.labelBn : m.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF1744] to-[#FF6D00] text-white font-display font-bold tracking-wider hover:brightness-110 transition cursor-pointer"
              >
                {lang === 'bn' ? 'পোস্টার জেনারেট করো 🚀' : 'GENERATE MY RESULT POSTER'}
              </button>
            </form>

            {/* Live Poster Preview */}
            <div className="glass rounded-2xl p-6 border-[#FF6D00]/30 flex flex-col justify-between min-h-[360px]">
              {generatedReaction ? (
                <>
                  <div className="bg-black/70 border-2 border-[#FF1744] rounded-xl p-6 text-center relative overflow-hidden">
                    <div className="text-[10px] font-display tracking-[0.25em] text-[#FF6D00] mb-2">
                      DIU RESULT DAY • FALL 2026 • FICTIONAL LABEL
                    </div>
                    <h3
                      className="font-display text-2xl sm:text-3xl font-black mb-2"
                      style={{ color: generatedReaction.color }}
                    >
                      {generatedReaction.title}
                    </h3>
                    <div className="text-lg font-bold text-white mb-1">
                      {generatedReaction.name}
                    </div>
                    <div className="text-xs text-slate-300 font-semibold mb-4">
                      {generatedReaction.dept} • {generatedReaction.semester}
                      {generatedReaction.cgpa ? ` • CGPA: ${generatedReaction.cgpa}` : ''}
                    </div>
                    <p className="text-sm sm:text-base text-slate-200 font-bn leading-relaxed">
                      “{lang === 'bn' ? generatedReaction.bn : generatedReaction.en}”
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <button
                      onClick={downloadPosterPNG}
                      className="py-2.5 rounded-lg bg-[#FF1744] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 hover:brightness-110 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>PNG</span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `DIU Result Day: The Final Boss 💀\nI got: ${generatedReaction.title} (${generatedReaction.dept})\n"${
                          lang === 'bn' ? generatedReaction.bn : generatedReaction.en
                        }"`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 hover:brightness-110"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      onClick={() =>
                        handleCopy(
                          `DIU Result Day: ${generatedReaction.title} — "${
                            lang === 'bn' ? generatedReaction.bn : generatedReaction.en
                          }"`,
                          'poster'
                        )
                      }
                      className="py-2.5 rounded-lg bg-white/10 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 hover:bg-white/20 cursor-pointer"
                    >
                      {copiedId === 'poster' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedId === 'poster' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-center h-full py-12 text-slate-400">
                  <Sparkles className="w-12 h-12 text-[#FF6D00]/60 mb-3" />
                  <p className="font-semibold">
                    {lang === 'bn'
                      ? 'বাম পাশের ফর্মটি পূরণ করে জেনারেট বাটনে ক্লিক করো।'
                      : 'Fill the form and hit Generate to preview your cyber-poster.'}
                  </p>
                </div>
              )}
              <canvas ref={posterCanvasRef} className="hidden" />
            </div>
          </div>
        </section>

        {/* ====================================================================
            3. CGPA COURT
        ==================================================================== */}
        <section id="court" className="py-12 scroll-mt-20">
          <div className="glass rounded-2xl p-6 sm:p-8 border-[#FF1744]/25">
            <div className="flex items-center gap-3 mb-2">
              <Gavel className={`w-7 h-7 text-[#FF1744] ${gavelSlam ? 'animate-slam' : ''}`} />
              <h2 className="font-display text-xl sm:text-3xl font-black tracking-wide">
                {lang === 'bn'
                  ? 'আপনাকে CGPA কোর্টে তলব করা হয়েছে!'
                  : 'YOU HAVE BEEN SUMMONED TO THE CGPA COURT.'}
              </h2>
            </div>
            <p className="text-slate-400 text-sm sm:text-base mb-6">
              {lang === 'bn'
                ? 'তোমার বিরুদ্ধে থাকা অভিযোগগুলো সিলেক্ট করো এবং আদালতের রায় শোনো।'
                : 'Select your accusations below and receive your hilarious courtroom verdict.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
              {COURT_ACCUSATIONS.map((acc) => {
                const active = selectedAccusations.includes(acc.id);
                return (
                  <button
                    key={acc.id}
                    onClick={() => {
                      sfx.playClick();
                      setSelectedAccusations((prev) =>
                        prev.includes(acc.id) ? prev.filter((x) => x !== acc.id) : [...prev, acc.id]
                      );
                    }}
                    className={`p-4 rounded-xl text-left text-sm font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-[#FF1744]/20 border-[#FF1744] text-white'
                        : 'bg-black/40 border-white/10 text-slate-300 hover:border-[#FF6D00]/50'
                    }`}
                  >
                    {lang === 'bn' ? acc.bn : acc.en}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
              <button
                onClick={() => handleCourtVerdict(false)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF1744] to-[#FF6D00] text-white font-display text-xs sm:text-sm font-bold tracking-wider cursor-pointer hover:brightness-110"
              >
                {lang === 'bn' ? 'রায় ঘোষণা করো ⚖️' : 'DELIVER VERDICT'}
              </button>
              <button
                onClick={() => handleCourtVerdict(true)}
                className="px-6 py-3 rounded-xl glass border-white/20 text-white font-display text-xs sm:text-sm font-bold tracking-wider cursor-pointer hover:border-[#FF6D00]"
              >
                {lang === 'bn' ? 'র‍্যান্ডম রায়' : 'RANDOM VERDICT'}
              </button>
            </div>

            {courtVerdict && (
              <div className="p-6 rounded-xl bg-black/70 border-l-4 border-[#FF6D00] animate-slam">
                <div className="font-display text-xs tracking-[0.25em] text-[#FF1744] mb-1">
                  COURT VERDICT
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-black text-[#FF6D00] mb-2">
                  {lang === 'bn' ? courtVerdict.titleBn : courtVerdict.titleEn}
                </h3>
                <p className="text-slate-200 text-base font-bn">
                  {lang === 'bn' ? courtVerdict.msgBn : courtVerdict.msgEn}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ====================================================================
            4. ANONYMOUS CONFESSION WALL (LOCAL DEMO)
        ==================================================================== */}
        <section id="confessions" className="py-12 scroll-mt-20">
          <div className="flex items-center gap-3 mb-2">
            <MessageSquare className="w-6 h-6 text-[#FF6D00]" />
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wide">
              {lang === 'bn' ? 'অ্যানোনিমাস কনফেশন ওয়াল' : 'ANONYMOUS CONFESSION WALL'}
            </h2>
          </div>

          <div className="mb-6 p-3.5 rounded-xl bg-[#FF6D00]/15 border border-[#FF6D00]/40 text-xs sm:text-sm text-[#FFAB40] flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <span>
              {isSupabaseConfigured
                ? (lang === 'bn' ? 'সুপাবেস মডারেশন: কনফেশন আগে গোপনে জমা হবে; অনুমোদনের পরেই সবার wall-এ দেখা যাবে।' : 'SUPABASE MODERATION: Submissions are queued privately and appear publicly only after approval.')
                : (lang === 'bn' ? 'ডেমো মোড: ব্যাকএন্ড সংযুক্ত নয়; কনফেশন শুধু এই ব্রাউজারে থাকবে।' : 'DEMO MODE: Supabase is not configured. Submissions stay in this browser only.')}
            </span>
          </div>

          <form onSubmit={handleConfessionSubmit} className="glass rounded-2xl p-5 mb-6">
            <textarea
              maxLength={220}
              rows={3}
              value={newConfession}
              onChange={(e) => setNewConfession(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'নাম ছাড়া তোমার মজার কনফেশন লিখো... (সর্বোচ্চ ২২০ অক্ষর)'
                  : 'Drop your anonymous Result Day confession... (max 220 chars)'
              }
              className="w-full bg-black/50 border border-white/15 rounded-xl p-4 text-white font-bn focus:outline-none focus:border-[#FF1744] mb-3"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">{newConfession.length}/220</span>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#FF1744] text-white text-sm font-bold flex items-center gap-2 hover:brightness-110 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{lang === 'bn' ? 'কনফেশন সাবমিট' : 'SUBMIT CONFESSION'}</span>
              </button>
            </div>
            {confessionNotice && (
              <p className="mt-3 text-xs text-emerald-400 font-semibold">{confessionNotice}</p>
            )}
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {confessions.map((c) => (
              <div key={c.id} className="glass rounded-xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-[#FF6D00] uppercase">
                      {c.tag}
                    </span>
                    {c.pendingModeration && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {lang === 'bn' ? 'মডারেশন পেন্ডিং' : 'Pending Moderation'}
                      </span>
                    )}
                  </div>
                  <p className="font-bn text-slate-100 text-sm sm:text-base leading-relaxed">
                    “{c.text}”
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <button
                    disabled={!!supabase}
                    title={supabase ? 'Likes are not synced in this launch build' : 'Like'}
                    onClick={() => {
                      sfx.playClick();
                      setConfessions((prev) =>
                        prev.map((item) =>
                          item.id === c.id
                            ? {
                                ...item,
                                liked: !item.liked,
                                likes: item.liked ? item.likes - 1 : item.likes + 1
                              }
                            : item
                        )
                      );
                    }}
                    className={`flex items-center gap-1.5 text-xs font-bold cursor-pointer transition ${
                      c.liked ? 'text-[#FF1744]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${c.liked ? 'fill-[#FF1744]' : ''}`} />
                    <span>{c.likes}</span>
                  </button>

                  <button
                    disabled={!!supabase}
                    title={supabase ? 'Report queue is not enabled in this launch build' : 'Report'}
                    onClick={() => {
                      sfx.playClick();
                      setConfessions((prev) =>
                        prev.map((item) => (item.id === c.id ? { ...item, reported: true } : item))
                      );
                    }}
                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-amber-400 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{c.reported ? (lang === 'bn' ? 'রিপোর্টেড' : 'Reported') : lang === 'bn' ? 'রিপোর্ট' : 'Report'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ====================================================================
            5. RESULT DAY SURVIVAL TEST (10-QUESTION QUIZ)
        ==================================================================== */}
        <section id="quiz" className="py-12 scroll-mt-20">
          <div className="glass rounded-2xl p-6 sm:p-8 border-[#FF6D00]/30">
            <div className="flex items-center gap-3 mb-2">
              <Brain className="w-7 h-7 text-[#FF6D00]" />
              <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wide">
                {lang === 'bn' ? 'রেজাল্ট ডে সার্ভাইভাল টেস্ট' : 'RESULT DAY SURVIVAL TEST'}
              </h2>
            </div>
            <p className="text-slate-400 text-sm mb-6">
              {lang === 'bn'
                ? '১০টি মজার প্রশ্নের উত্তর দিয়ে জেনে নাও তুমি কোন টাইপের DIU স্টুডেন্ট!'
                : 'Answer 10 funny questions to reveal your Result Day survival personality.'}
            </p>

            {!quizResult ? (
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#FF6D00] mb-2">
                  <span>
                    {lang === 'bn'
                      ? `প্রশ্ন ${quizIndex + 1} / ${QUIZ_QUESTIONS.length}`
                      : `QUESTION ${quizIndex + 1} OF ${QUIZ_QUESTIONS.length}`}
                  </span>
                  <span>{Math.round(((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-6">
                  <div
                    className="h-full bg-gradient-to-r from-[#FF1744] to-[#FF6D00] transition-all duration-300"
                    style={{ width: `${((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                  />
                </div>

                <h3 className="text-lg sm:text-2xl font-bold text-white font-bn mb-5">
                  {lang === 'bn' ? QUIZ_QUESTIONS[quizIndex].qBn : QUIZ_QUESTIONS[quizIndex].qEn}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {QUIZ_QUESTIONS[quizIndex].options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuizAnswer(opt.type)}
                      className="p-4 rounded-xl bg-black/50 border border-white/15 hover:border-[#FF1744] hover:bg-[#FF1744]/10 text-left text-sm sm:text-base font-semibold font-bn transition cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span>{lang === 'bn' ? opt.bn : opt.en}</span>
                      <ChevronRight className="w-4 h-4 text-[#FF6D00] shrink-0" />
                    </button>
                  ))}
                </div>

                {quizIndex > 0 && (
                  <button
                    onClick={() => {
                      sfx.playClick();
                      setQuizIndex(quizIndex - 1);
                      setQuizAnswers((prev) => prev.slice(0, -1));
                    }}
                    className="mt-4 text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{lang === 'bn' ? 'আগের প্রশ্ন' : 'Previous Question'}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-black/70 border-2 border-[#FF6D00] rounded-2xl p-6 text-center">
                <div className="text-5xl mb-3">{quizResult.emoji}</div>
                <div className="font-display text-xs tracking-[0.25em] text-[#FF1744] mb-1">
                  YOUR SURVIVAL PERSONALITY
                </div>
                <h3 className="font-display text-2xl sm:text-4xl font-black text-white mb-3">
                  {quizResult.title}
                </h3>
                <p className="font-bn text-slate-200 max-w-xl mx-auto mb-6">
                  {lang === 'bn' ? quizResult.bn : quizResult.en}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={downloadQuizPNG}
                    className="px-5 py-2.5 rounded-xl bg-[#FF1744] text-white text-sm font-bold flex items-center gap-2 hover:brightness-110 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{lang === 'bn' ? 'কার্ড ডাউনলোড (PNG)' : 'Download Card PNG'}</span>
                  </button>
                  <button
                    onClick={() =>
                      handleCopy(
                        `${window.location.href}#quiz — I got "${quizResult.title}" on DIU Result Day Survival Test! Beat my panic level 💀`,
                        'challenge'
                      )
                    }
                    className="px-5 py-2.5 rounded-xl glass border-[#FF6D00]/40 text-white text-sm font-bold flex items-center gap-2 hover:bg-white/10 cursor-pointer"
                  >
                    {copiedId === 'challenge' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>
                      {copiedId === 'challenge'
                        ? 'Link Copied!'
                        : lang === 'bn'
                        ? 'বন্ধুকে চ্যালেঞ্জ করো'
                        : 'Copy Friend Challenge'}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      sfx.playClick();
                      setQuizIndex(0);
                      setQuizAnswers([]);
                      setQuizResult(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-white/10 text-white text-sm font-bold flex items-center gap-2 hover:bg-white/20 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{lang === 'bn' ? 'আবার খেলো' : 'Retake Test'}</span>
                  </button>
                </div>
                <canvas ref={quizCanvasRef} className="hidden" />
              </div>
            )}
          </div>
        </section>

        {/* ====================================================================
            6. DIU SURVIVOR LEADERBOARD & DEPARTMENT BATTLE (DEMO STATS)
        ==================================================================== */}
        <section id="leaderboard" className="py-12 scroll-mt-20">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <Trophy className="w-6 h-6 text-[#FF6D00]" />
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wide">
                  {lang === 'bn' ? 'সার্ভাইভর লিডারবোর্ড' : 'DIU SURVIVOR LEADERBOARD'}
                </h2>
              </div>
              <p className="text-slate-400 text-sm">
                {lang === 'bn'
                  ? 'এটি কেবল অংশগ্রহণভিত্তিক মজার ডেমো পরিসংখ্যান—কোনো একাডেমিক র‍্যাংকিং নয়।'
                  : 'Playful participation-based demo statistics — NOT an academic CGPA ranking.'}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold tracking-wider">
              {isSupabaseConfigured ? 'LIVE COMMUNITY VOTES' : 'DEMO STATISTICS'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Stat Highlights */}
            <div className="space-y-4">
              <div className="glass rounded-xl p-5">
                <div className="text-xs text-[#FF6D00] font-bold tracking-wider mb-1">
                  MOST POPULAR PERSONALITY (DEMO)
                </div>
                <div className="font-display text-xl font-black text-white">
                  🤯 THE OVERTHINKER
                </div>
              </div>
              <div className="glass rounded-xl p-5">
                <div className="text-xs text-[#FF6D00] font-bold tracking-wider mb-1">
                  MOST REACTED CARD (DEMO)
                </div>
                <div className="font-display text-xl font-black text-white">
                  🤲 ALHAMDULILLAH SURVIVOR
                </div>
              </div>
              <div className="glass rounded-xl p-5">
                <div className="text-xs text-[#FF6D00] font-bold tracking-wider mb-1">
                  {isSupabaseConfigured ? 'LIVE VOTES' : 'DEMO VOTES'}
                </div>
                <div className="font-display text-3xl font-black text-[#FF1744]">
                  {totalDeptVotes.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Playful Department Battle */}
            <div className="lg:col-span-2 glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Flame className="w-5 h-5 text-[#FF1744]" />
                <h3 className="font-display text-lg font-bold">
                  {lang === 'bn' ? 'ডিপার্টমেন্ট ব্যাটল (ট্যাপ করে ভোট দাও)' : 'DEPARTMENT BATTLE (TAP TO VOTE)'}
                </h3>
              </div>
              <div className="space-y-3">
                {Object.entries(deptVotes)
                  .sort((a, b) => Number(b[1]) - Number(a[1]))
                  .map(([dept, count]) => {
                    const pct = totalDeptVotes ? Math.round((Number(count) / totalDeptVotes) * 100) : 0;
                    const isVoted = votedDept === dept;
                    return (
                      <div key={dept} className="space-y-1">
                        <div className="flex items-center justify-between text-sm font-bold">
                          <span className="flex items-center gap-2">
                            <span>{dept}</span>
                            <button
                              onClick={() => handleDeptVote(dept)}
                              className={`text-[10px] px-2 py-0.5 rounded border cursor-pointer transition ${
                                isVoted
                                  ? 'bg-[#FF1744] border-[#FF1744] text-white'
                                  : 'border-white/20 text-slate-300 hover:border-[#FF6D00]'
                              }`}
                            >
                              {isVoted ? 'VOTED ✓' : '+1 VOTE'}
                            </button>
                          </span>
                          <span className="text-[#FF6D00]">{count} ({pct}%)</span>
                        </div>
                        <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#FF1744] to-[#FF6D00] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            7. MEME & SHARE FACTORY
        ==================================================================== */}
        <section id="meme" className="py-12 scroll-mt-20">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-6 h-6 text-[#FF1744]" />
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wide">
              {lang === 'bn' ? 'মিম ও শেয়ার ফ্যাক্টরি' : 'MEME & SHARE FACTORY'}
            </h2>
          </div>
          <p className="text-slate-400 text-sm mb-6">
            {lang === 'bn'
              ? 'তিনটি সাইবারপাংক টেমপ্লেট থেকে বেছে নিয়ে নিজের মিম কার্ড ডাউনলোড করো।'
              : 'Pick a cyberpunk template, customize your message, and export a crisp PNG meme card.'}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-6 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'emergency', label: 'Emergency Alert' },
                  { id: 'royal', label: 'Royal Decree' },
                  { id: 'news', label: 'Breaking News' }
                ].map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      sfx.playClick();
                      setMTemplate(tpl.id);
                    }}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      mTemplate === tpl.id
                        ? 'bg-[#FF1744] border-[#FF1744] text-white'
                        : 'bg-black/40 border-white/15 text-slate-300 hover:border-[#FF6D00]'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  placeholder="Name (optional)"
                  className="bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  value={mDept}
                  onChange={(e) => setMDept(e.target.value)}
                  placeholder="Dept (e.g. CSE)"
                  className="bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  value={mSem}
                  onChange={(e) => setMSem(e.target.value)}
                  placeholder="Semester"
                  className="bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  value={mCgpa}
                  onChange={(e) => setMCgpa(e.target.value)}
                  placeholder="CGPA (optional)"
                  className="bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <input
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                placeholder="Funny Title"
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <textarea
                rows={2}
                value={mMessage}
                onChange={(e) => setMMessage(e.target.value)}
                placeholder="Custom funny message..."
                className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white font-bn"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={downloadMemePNG}
                  className="py-2.5 rounded-lg bg-[#FF1744] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> PNG
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${mTitle}: ${mMessage} — DIU Result Day: The Final Boss`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1"
                >
                  WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1"
                >
                  Facebook
                </a>
                <button
                  onClick={() => handleCopy(`${mTitle} — ${mMessage}`, 'meme')}
                  className="py-2.5 rounded-lg bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  {copiedId === 'meme' ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Meme Preview Card */}
            <div className="glass rounded-2xl p-6 flex flex-col justify-center">
              <div
                className={`rounded-xl p-6 bg-black/80 border-2 text-center ${
                  mTemplate === 'royal' ? 'border-[#FF9100]' : 'border-[#FF1744]'
                }`}
              >
                <div
                  className={`text-[10px] font-display font-bold tracking-[0.2em] py-1 px-3 rounded inline-block mb-4 ${
                    mTemplate === 'royal' ? 'bg-[#FF9100] text-black' : 'bg-[#FF1744] text-white'
                  }`}
                >
                  {mTemplate === 'royal'
                    ? 'ROYAL ACADEMIC DECREE'
                    : mTemplate === 'news'
                    ? 'BREAKING NEWS • DIU'
                    : 'EMERGENCY ALERT • DIU'}
                </div>
                <div className="text-sm font-bold text-slate-300 mb-1">
                  {mName || 'DIU STUDENT'} • {mDept} • {mSem}
                  {mCgpa ? ` • CGPA: ${mCgpa}` : ''}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-black text-[#FF6D00] my-3">
                  {mTitle || 'SEMESTER SURVIVOR'}
                </h3>
                <p className="font-bn text-base text-slate-100 leading-relaxed">
                  “{mMessage}”
                </p>
              </div>
              <canvas ref={memeCanvasRef} className="hidden" />
            </div>
          </div>
        </section>

        {/* ====================================================================
            8. ADDITIONAL VIRAL FEATURES (MEME MACHINE + MOOD CHECKER)
        ==================================================================== */}
        <section className="py-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Random Meme Machine */}
          <div className="glass rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#FF6D00] font-display text-xs tracking-widest mb-2">
                <BarChart3 className="w-4 h-4" />
                <span>RANDOM MEME MACHINE</span>
              </div>
              <p className="font-bn text-base sm:text-lg text-white leading-relaxed">
                “{lang === 'bn' ? randomMeme.bn : randomMeme.en}”
              </p>
            </div>
            <button
              onClick={() => {
                sfx.playClick();
                setRandomMeme(RANDOM_MEMES[Math.floor(Math.random() * RANDOM_MEMES.length)]);
              }}
              className="self-start px-5 py-2.5 rounded-xl bg-white/10 hover:bg-[#FF1744] text-white text-sm font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{lang === 'bn' ? 'আরেকটা মিম দাও' : 'Next Random Meme'}</span>
            </button>
          </div>

          {/* Mood Checker */}
          <div className="glass rounded-2xl p-6">
            <div className="text-[#FF6D00] font-display text-xs tracking-widest mb-3">
              {isSupabaseConfigured ? (lang === 'bn' ? 'লাইভ মুড চেকার' : 'LIVE MOOD CHECKER') : (lang === 'bn' ? 'দ্রুত মুড চেকার (ডেমো পোল)' : 'QUICK MOOD CHECKER (DEMO POLL)')}
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { key: 'scared', label: lang === 'bn' ? 'ভয় লাগছে' : 'Scared', Icon: Frown },
                { key: 'praying', label: lang === 'bn' ? 'দোয়া করছি' : 'Praying', Icon: Meh },
                { key: 'chill', label: lang === 'bn' ? 'ফুল চিল' : 'Chill', Icon: Smile }
              ].map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => {
                    sfx.playClick();
                    if (userMoodVote) return;
                    if (supabase) {
                      supabase.rpc('cast_mood_vote', { p_mood: key, p_voter_token: getVoterToken() }).then(async ({ error }) => {
                        if (error) return;
                        setUserMoodVote(key);
                        try { localStorage.setItem('diu_final_boss_mood_voted', key); } catch {}
                        const { data } = await supabase.from('mood_vote_totals').select('mood, votes');
                        if (data) setMoodPoll((prev) => ({ ...prev, ...Object.fromEntries(data.map((row) => [row.mood, Number(row.votes)])) }));
                      });
                    } else {
                      setMoodPoll((prev) => ({ ...prev, [key]: prev[key] + 1 }));
                      setUserMoodVote(key);
                      try { localStorage.setItem('diu_final_boss_mood_voted', key); } catch {}
                    }
                  }}
                  className={`py-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition ${
                    userMoodVote === key
                      ? 'bg-[#FF1744]/25 border-[#FF1744] text-white'
                      : 'bg-black/40 border-white/10 text-slate-300 hover:border-[#FF6D00]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <div className="space-y-1.5 text-xs text-slate-300">
              {Object.entries(moodPoll).map(([k, v]) => {
                const total = Object.values(moodPoll).map((value) => Number(value)).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((Number(v) / total) * 100) : 0;
                return (
                  <div key={k} className="flex items-center gap-2">
                    <span className="w-14 uppercase font-bold text-slate-400">{k}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-[#FF6D00]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-9 text-right font-bold">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Floating Result Emergency Button */}
      <button
        onClick={triggerEmergency}
        className="fixed bottom-5 right-5 z-40 px-4 py-3.5 rounded-full bg-[#FF1744] text-white font-display text-xs font-black tracking-wider flex items-center gap-2 shadow-[0_0_25px_rgba(255,23,68,0.65)] hover:scale-105 active:scale-95 transition cursor-pointer animate-pulse"
      >
        <Siren className="w-5 h-5" />
        <span className="hidden sm:inline">
          {lang === 'bn' ? 'ইমার্জেন্সি বাটন' : 'EMERGENCY BUTTON'}
        </span>
      </button>

      {/* Emergency Glitch Overlay */}
      {emergencyOverlay && (
        <div className="fixed inset-0 z-50 bg-[#0a0004]/95 backdrop-blur-md flex items-center justify-center p-6">
          <div className="max-w-lg w-full glass border-2 border-[#FF1744] rounded-2xl p-8 text-center glow-red animate-slam relative">
            <button
              onClick={() => setEmergencyOverlay(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <Siren className="w-16 h-16 text-[#FF1744] mx-auto mb-4 animate-bounce" />
            <div className="font-display text-xs tracking-[0.3em] text-[#FF6D00] mb-2">
              RESULT DAY EMERGENCY PROTOCOL
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-black text-white mb-4">
              {lang === 'bn' ? 'সতর্কতা! প্যানিক ডিটেক্টেড!' : 'ALERT! PANIC DETECTED!'}
            </h3>
            <p className="font-bn text-lg text-slate-200 mb-6">
              {lang === 'bn' ? emergencyMsg.bn : emergencyMsg.en}
            </p>
            <button
              onClick={() => setEmergencyOverlay(false)}
              className="px-6 py-3 rounded-xl bg-[#FF1744] text-white font-display text-xs font-bold tracking-wider cursor-pointer"
            >
              {lang === 'bn' ? 'ঠিক আছে, শান্ত হলাম' : "OK, I'M CALM NOW"}
            </button>
          </div>
        </div>
      )}

      {/* Footer with Clear Disclaimer */}
      <footer className="relative z-10 border-t border-white/10 bg-black/70 py-10 px-4 text-center">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="font-display text-sm font-black tracking-widest text-white">
            DIU RESULT DAY: <span className="text-[#FF1744]">THE FINAL BOSS</span> • FALL 2026
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {lang === 'bn'
              ? 'দাবিত্যাগ: এটি একটি আনঅফিশিয়াল স্টুডেন্ট এন্টারটেইনমেন্ট প্রজেক্ট। এই ওয়েবসাইট ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটির (DIU) কোনো অফিশিয়াল রেজাল্ট পোর্টাল নয় এবং এখানে কোনো আসল বিশ্ববিদ্যালয়ের রেজাল্ট প্রকাশ বা সংগ্রহ করা হয় না।'
              : 'Disclaimer: This is an unofficial student entertainment project created for fun. It does NOT imitate DIU’s official result portal, nor does it retrieve, store, or publish official university results.'}
          </p>
          <p className="text-xs text-slate-600">
            Made with chaos, tea, and zero sleep for DIU students across all departments.
          </p>
        </div>
      </footer>
    </div>
  );
}