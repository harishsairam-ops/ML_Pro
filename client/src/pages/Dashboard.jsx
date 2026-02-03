import { Link } from 'react-router-dom';
import { Shield, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
    return (
        <div className="space-y-12">
            <header className="text-center space-y-4 py-8">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-white to-accent"
                >
                    Predict vulnerabilities. <br /> Prevent silent failures.
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-xl text-slate-400 max-w-2xl mx-auto"
                >
                    SecureML Guard evaluates your machine learning models against adversarial attacks, noise, and data poisoning.
                </motion.p>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="pt-6"
                >
                    <Link to="/evaluate" className="inline-flex items-center gap-2 px-8 py-3 bg-white text-black rounded-full font-bold hover:bg-slate-200 transition-colors shadow-xl shadow-white/10">
                        Start Evaluation <ArrowRight size={18} />
                    </Link>
                </motion.div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { title: "Adversarial Robustness", icon: Shield, desc: "Test how your model handles malicious inputs designed to deceive it.", color: "text-primary" },
                    { title: "Stability Metrics", icon: TrendingUp, desc: "Analyze performance degradation under varying noise levels.", color: "text-success" },
                    { title: "Risk Assessment", icon: AlertTriangle, desc: "Get a comprehensive risk score and security recommendations.", color: "text-warning" }
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 * (i + 1) }}
                        className="bg-surface/50 border border-white/5 p-8 rounded-2xl hover:border-primary/30 transition-all hover:-translate-y-1 group"
                    >
                        <div className={`w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center mb-4 ${item.color} group-hover:scale-110 transition-transform`}>
                            <item.icon size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                        <p className="text-slate-400">{item.desc}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
