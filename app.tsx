 import { useState, useEffect } from "react";
import WebApp from "@twa-dev/sdk";
import { TonConnectUIProvider } from "@tonconnect/ui-react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { Home, ListChecks, User, Trophy, Wallet, ShieldCheck, PlusCircle, Cpu, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// --- Firebase Initialization ---
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, onSnapshot, updateDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCUusN-nl_ln0PE145XHjTLfOei-IK3Ldk",
  authDomain: "catigrow.firebaseapp.com",
  projectId: "catigrow",
  storageBucket: "catigrow.firebasestorage.app",
  messagingSenderId: "1022312282684",
  appId: "1:1022312282684:web:c1bba63e89f3f6f3926139",
  measurementId: "G-1LHKV5NDH4"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- Ultra Premium AI Loader ---
const AILoader = () => (
  <motion.div exit={{ opacity: 0 }} className="fixed inset-0 z-[999] bg-black flex flex-col items-center justify-center">
    <div className="absolute inset-0 bg-blue-600/5 blur-[120px] animate-pulse" />
    <motion.div animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }} className="w-24 h-24 border-2 border-dashed border-blue-500/30 rounded-full flex items-center justify-center">
      <Cpu className="text-blue-400 animate-pulse" />
    </motion.div>
    <p className="mt-6 font-mono text-[10px] text-blue-400 tracking-[0.4em] animate-pulse">SYSTEM_LOADING...</p>
  </motion.div>
);

export default function App() {
  const [loading, setLoading] = useState(true);
  const [gameState, setGameState] = useState({ level: 1, exp: 0, balance: 0.00, tasks: [] });
  const userId = WebApp.initDataUnsafe.user?.id.toString() || "dev_user_test";

  useEffect(() => {
    WebApp.ready(); WebApp.expand();
    const userRef = doc(db, "users", userId);
    const unsubscribe = onSnapshot(userRef, (snap) => {
      if (snap.exists()) { setGameState(snap.data() as any); }
      else { setDoc(userRef, { level: 1, exp: 0, balance: 0.00, tasks: [] }); }
      setTimeout(() => setLoading(false), 2000);
    });
    return () => unsubscribe();
  }, [userId]);

  return (
    <TonConnectUIProvider manifestUrl="https://your-app.com/tonconnect-manifest.json">
      <Router>
        <div className="min-h-screen bg-black text-white overflow-hidden">
          <AnimatePresence>{loading && <AILoader />}</AnimatePresence>
          {!loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <main className="pb-24 max-w-md mx-auto h-screen overflow-y-auto">
                <Routes>
                  <Route path="/" element={<HomePage state={gameState} userId={userId} />} />
                  <Route path="/quests" element={<QuestsPage state={gameState} />} />
                  <Route path="/wallet" element={<WalletPage state={gameState} />} />
                  <Route path="/admin-secret-786" element={<AdminPanel state={gameState} userId={userId} />} />
                  <Route path="/rankings" element={<div className="p-20 text-center opacity-30 italic">RANKING_OFFLINE</div>} />
                </Routes>
              </main>
              <Navigation />
            </motion.div>
          )}
        </div>
      </Router>
    </TonConnectUIProvider>
  );
}

// --- Component functions (HomePage, QuestsPage, etc.) ---
function HomePage({ state, userId }: any) {
  const handleTap = async () => {
    WebApp.HapticFeedback.impactOccurred('medium');
    let newExp = state.exp + 5;
    let newLevel = state.level;
    if (newExp >= state.level * 100) { newExp = 0; newLevel += 1; WebApp.HapticFeedback.notificationOccurred('success'); }
    await updateDoc(doc(db, "users", userId), { exp: newExp, level: newLevel, balance: state.balance + 0.01 });
  };
  return (
    <div className="flex flex-col items-center justify-between h-full py-12 px-6" onClick={handleTap}>
      <h1 className="text-6xl font-black italic mt-6">LVL {state.level}</h1>
      <div className="relative w-64 h-64 bg-zinc-900/40 border border-blue-500/30 rounded-full flex items-center justify-center backdrop-blur-md shadow-2xl">
        <span className="text-[100px] select-none">🐱</span>
      </div>
      <p className="text-[8px] tracking-[0.5em] text-blue-400 opacity-50 uppercase">Neural Link Active</p>
    </div>
  );
}

function QuestsPage({ state }: any) {
  return (
    <div className="p-8 pt-16 space-y-6">
      <h2 className="text-4xl font-black italic uppercase">Quests</h2>
      {state.tasks?.map((t: any) => (
        <div key={t.id} className="bg-zinc-900 p-6 rounded-[35px] flex justify-between items-center border border-zinc-800">
          <div><p className="font-bold">{t.title}</p><p className="text-blue-400 text-xs">+{t.reward} XP</p></div>
          <a href={t.link} target="_blank" className="bg-blue-600 px-6 py-2 rounded-xl text-xs font-bold">GO</a>
        </div>
      ))}
    </div>
  );
}

function WalletPage({ state }: any) {
  return (
    <div className="p-8 pt-16 space-y-8 text-center">
      <div className="bg-zinc-900 p-10 rounded-[45px] border border-blue-500/20">
        <p className="text-xs opacity-50 uppercase tracking-widest">Balance</p>
        <h2 className="text-6xl font-black">${state.balance.toFixed(2)}</h2>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {["BKASH", "NAGAD"].map(m => (
          <button key={m} className="p-6 bg-zinc-900 border border-zinc-800 rounded-[30px] font-bold text-xs tracking-widest uppercase">{m} Transfer</button>
        ))}
      </div>
    </div>
  );
}

function AdminPanel({ state, userId }: any) {
  const [task, setTask] = useState({ title: '', reward: '', link: '' });
  const inject = async () => {
    await updateDoc(doc(db, "users", userId), { tasks: [...(state.tasks || []), {id: Date.now(), ...task, reward: Number(task.reward)}] });
    alert("INJECTED!");
  };
  return (
    <div className="p-8 pt-16 space-y-6">
      <div className="flex items-center gap-2 text-blue-500"><ShieldCheck /> <h2 className="font-black italic text-xl uppercase tracking-tighter">Root Control</h2></div>
      <div className="bg-zinc-900 p-8 rounded-[40px] space-y-4">
        <input placeholder="TASK_TITLE" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl outline-none" onChange={e => setTask({...task, title: e.target.value})} />
        <input placeholder="XP_VAL" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl outline-none" onChange={e => setTask({...task, reward: e.target.value})} />
        <input placeholder="LINK" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl outline-none" onChange={e => setTask({...task, link: e.target.value})} />
        <button onClick={inject} className="w-full py-4 bg-white text-black font-black rounded-2xl">INJECT_DATA</button>
      </div>
    </div>
  );
}

function Navigation() {
  const { pathname } = useLocation();
  const items = [{ icon: <Home />, path: "/" }, { icon: <ListChecks />, path: "/quests" }, { icon: <Trophy />, path: "/rankings" }, { icon: <Wallet />, path: "/wallet" }];
  return (
    <nav className="fixed bottom-6 left-6 right-6 bg-zinc-900/60 backdrop-blur-2xl p-4 rounded-[40px] flex justify-around border border-white/5">
      {items.map(i => <Link key={i.path} to={i.path} className={pathname === i.path ? "text-blue-500 scale-110" : "text-zinc-600"}>{i.icon}</Link>)}
    </nav>
  );
}
