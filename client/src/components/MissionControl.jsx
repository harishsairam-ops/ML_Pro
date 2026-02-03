import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { Shield, Activity, Database, Zap, Eye, Lock, Crosshair, Target, Grid } from 'lucide-react';

const MetricCard = ({ title, value, status, icon: Icon, delay, subtext }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className={`glass-panel p-6 border-l-4 ${status === 'CRITICAL' || status === 'High' || status === 'Unstable' ? 'border-l-red-500' :
                status === 'Medium' || status === 'Detected' ? 'border-l-yellow-500' : 'border-l-emerald-500'
            }`}
    >
        <div className="flex justify-between items-start mb-2">
            <h4 className="text-slate-400 text-sm font-mono uppercase tracking-wider">{title}</h4>
            <Icon size={18} className={
                status === 'CRITICAL' || status === 'High' ? 'text-red-500' :
                    status === 'Medium' ? 'text-yellow-500' : 'text-emerald-500'
            } />
        </div>
        <div className="text-2xl font-bold text-white mb-1">{value}</div>
        {subtext && <div className="text-xs text-slate-500 mb-2">{subtext}</div>}
        <div className={`text-xs px-2 py-1 rounded inline-block font-mono ${status === 'CRITICAL' || status === 'High' ? 'bg-red-500/20 text-red-500' :
                status === 'Medium' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-emerald-500/20 text-emerald-500'
            }`}>
            STATUS: {status || 'NORMAL'}
        </div>
    </motion.div>
);

const SectionHeader = ({ title, icon: Icon }) => (
    <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-white/5 rounded-lg border border-white/10">
            <Icon size={20} className="text-neon-blue" />
        </div>
        <h3 className="text-xl font-bold text-white font-mono">{title}</h3>
        <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
    </div>
);

const ConfusionMatrix = ({ cm }) => {
    if (!cm || !cm.TP) return (
        <div className="p-4 text-center text-slate-500 text-sm bg-white/5 rounded-lg border border-white/10">
            Detailed Matrix N/A for Multi-class
        </div>
    );
    return (
        <div className="grid grid-cols-2 gap-2 text-center text-sm">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded">
                <div className="text-xs text-emerald-500 uppercase">True Pos (TP)</div>
                <div className="text-lg font-bold text-white">{cm.TP}</div>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 p-2 rounded">
                <div className="text-xs text-red-500 uppercase">False Pos (FP)</div>
                <div className="text-lg font-bold text-white">{cm.FP}</div>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 p-2 rounded">
                <div className="text-xs text-red-500 uppercase">False Neg (FN)</div>
                <div className="text-lg font-bold text-white">{cm.FN}</div>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded">
                <div className="text-xs text-emerald-500 uppercase">True Neg (TN)</div>
                <div className="text-lg font-bold text-white">{cm.TN}</div>
            </div>
        </div>
    );
};

const MissionControl = ({ results }) => {
    const drops = results.drops || [];
    const metrics = results.advanced_metrics || {};
    const classMetrics = metrics.classification || {};

    // Prepare data for BAR chart
    const chartData = [
        { name: 'Baseline', accuracy: results.baseline_accuracy },
        ...drops.map(d => ({ name: `Noise ${d.noise_level}`, accuracy: d.accuracy }))
    ];

    return (
        <div className="space-y-8 animate-fade-in w-full">

            {/* Top Analysis Header */}
            <div className="glass-panel p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-blue to-neon-purple" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Shield className="text-neon-blue" />
                            <span className="text-slate-400 font-mono text-sm">ROBUSTNESS SCORE</span>
                        </div>
                        <h2 className="text-6xl font-bold text-white mb-2 tracking-tight">
                            {Number(results.robustness_score || 0).toFixed(2)}
                            <span className="text-2xl text-slate-500 ml-2">/100</span>
                        </h2>
                        <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${results.risk_level === 'Critical' ? 'bg-red-500/20 text-red-500 border border-red-500/50' :
                                    results.risk_level === 'High' ? 'bg-orange-500/20 text-orange-500 border border-orange-500/50' :
                                        'bg-emerald-500/20 text-emerald-500 border border-emerald-500/50'
                                }`}>
                                RISK LEVEL: {results.risk_level}
                            </span>
                        </div>
                    </div>
                    <div className="border-l border-white/10 pl-8">
                        <h4 className="text-white font-bold mb-2 flex items-center gap-2">
                            <Zap size={16} className="text-yellow-400" />
                            AI Threat Analysis
                        </h4>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            {results.risk_level === 'Critical'
                                ? "CRITICAL VULNERABILITY: Model collapses under stress. High false positive risk detected."
                                : results.risk_level === 'High'
                                    ? "UNSTABLE: Significant degradation observed. Recommended for non-critical use only."
                                    : "SECURE: Model demonstrates high resilience and consistent performance."}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Performance Trajectory (Bar Chart) */}
                <div className="glass-panel p-6">
                    <SectionHeader title="NOISE TOLERANCE" icon={Activity} />
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis
                                    dataKey="name"
                                    stroke="#94a3b8"
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    domain={[0, 100]}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }}
                                    itemStyle={{ color: '#fff' }}
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                />
                                <Bar
                                    dataKey="accuracy"
                                    fill="#00f3ff"
                                    radius={[4, 4, 0, 0]}
                                    animationDuration={1500}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Classification Metrics Grid */}
                <div className="glass-panel p-6">
                    <SectionHeader title="MODEL VITALS" icon={Target} />
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1 uppercase">
                                <Crosshair size={14} /> Recall
                            </div>
                            <div className="text-2xl font-bold text-white">{classMetrics.recall || 'N/A'}</div>
                            <div className="text-xs text-slate-500">True Positive Rate</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1 uppercase">
                                <Target size={14} /> F1-Score
                            </div>
                            <div className="text-2xl font-bold text-white">{classMetrics.f1 || 'N/A'}</div>
                            <div className="text-xs text-slate-500">Precision Balance</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1 uppercase">
                                <Activity size={14} /> ROC-AUC
                            </div>
                            <div className="text-2xl font-bold text-white">{classMetrics.roc_auc || 'N/A'}</div>
                            <div className="text-xs text-slate-500">Class Separation</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                            <div className="flex items-center gap-2 text-slate-400 text-xs mb-1 uppercase">
                                <Grid size={14} /> Matrix
                            </div>
                            <div className="text-xs text-slate-500 mt-1">See breakdown below</div>
                        </div>
                    </div>
                    {/* Confusion Matrix */}
                    <div className="mt-4">
                        <h5 className="text-xs text-slate-400 uppercase mb-2">Confusion Breakdown</h5>
                        <ConfusionMatrix cm={classMetrics.confusion_matrix} />
                    </div>
                </div>
            </div>

            {/* Advanced Metrics Grid (Overfitting etc) */}
            <div>
                <SectionHeader title="DEEP INSPECTION" icon={Database} />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <MetricCard
                        title="Overfitting"
                        value={`${metrics.overfitting?.overfitting_gap || 0}% Gap`}
                        status={metrics.overfitting?.status}
                        icon={Eye}
                        delay={0.1}
                    />
                    <MetricCard
                        title="Leakage"
                        value={metrics.leakage?.detected ? "DETECTED" : "None"}
                        status={metrics.leakage?.status}
                        icon={Lock}
                        delay={0.2}
                    />
                    <MetricCard
                        title="Stability"
                        value={metrics.stability?.variance || 0}
                        status={metrics.stability?.status}
                        icon={Activity}
                        delay={0.3}
                    />
                </div>
            </div>
        </div>
    );
};

export default MissionControl;
