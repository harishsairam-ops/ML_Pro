import { Link } from 'react-router-dom';
import { Shield, TrendingUp, AlertTriangle, ArrowRight, Activity, Terminal } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const TypewriterText = ({ text }) => {
    const [displayed, setDisplayed] = useState('');

    useEffect(() => {
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                setDisplayed(prev => prev + text.charAt(i));
                i++;
            } else {
                clearInterval(timer);
            }
        }, 50);
        return () => clearInterval(timer);
    }, [text]);

    return (
        <span className="font-mono text-neon-blue">
            {displayed}
            <span className="animate-pulse">_</span>
        </span>
    );
};

const Dashboard = () => {
    return (
        <div className="space-y-16 relative z-10">
            {/* Hero Section */}
            <header className="text-center space-y-8 py-16 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] -z-10 animate-pulse-slow" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-4"
                >
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-mono text-slate-400">SYSTEM ONLINE // V4.0</span>
                </motion.div>

                <h1 className="text-7xl font-bold tracking-tight">
                    <span className="block text-white mb-2">SecureML</span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue via-white to-neon-purple animate-shimmer bg-[length:200%_auto]">
                        Defense Grid
                    </span>
                </h1>

                <div className="text-xl text-slate-400 max-w-2xl mx-auto h-8">
                    <TypewriterText text="Detect vulnerabilities. Prevent silent failures. Secure the future." />
                </div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 }}
                    className="pt-8"
                >
                    <Link to="/evaluate" className="btn-primary btn-shine inline-flex items-center gap-2 group">
                        <Terminal size={20} />
                        Initialize Scan
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </motion.div>
            </header>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
                {[
                    {
                        title: "Adversarial Shield",
                        icon: Shield,
                        desc: "Advanced logic to detect noise injection and data poisoning attacks.",
                        color: "text-neon-blue",
                        border: "hover:border-neon-blue/50"
                    },
                    {
                        title: "Stability Metrics",
                        icon: Activity,
                        desc: "Real-time accuracy degradation analysis under stress tests.",
                        color: "text-emerald-400",
                        border: "hover:border-emerald-400/50"
                    },
                    {
                        title: "AI Risk Prediction",
                        icon: AlertTriangle,
                        desc: "Proprietary meta-learning model to forecast deployment risks.",
                        color: "text-neon-purple",
                        border: "hover:border-neon-purple/50"
                    }
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 + (i * 0.2) }}
                        className={`glass-panel p-8 group relative overflow-hidden animate-levitate`}
                        style={{ animationDelay: `${i * 0.5}s` }}
                    >
                        {/* Internal Glow */}
                        <div className={`absolute -right-10 -top-10 w-32 h-32 bg-current opacity-10 blur-[50px] rounded-full group-hover:opacity-20 transition-opacity ${item.color}`} />

                        <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/10 group-hover:scale-110 transition-transform duration-300 ${item.color}`}>
                            <item.icon size={28} />
                        </div>

                        <h3 className="text-2xl font-bold mb-3 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-300 transition-colors">
                            {item.title}
                        </h3>

                        <p className="text-slate-400 leading-relaxed font-light">
                            {item.desc}
                        </p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
