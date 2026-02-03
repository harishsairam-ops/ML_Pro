import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertCircle, CheckCircle2, Upload, Cpu, ShieldCheck, Database } from 'lucide-react';
import axios from 'axios';
import FileUpload from '../components/FileUpload';
import MissionControl from '../components/MissionControl';
import clsx from 'clsx';

const API_URL = 'http://localhost:8000';

const Evaluate = () => {
    const [step, setStep] = useState(1);
    const [modelId, setModelId] = useState(null);
    const [dataId, setDataId] = useState(null);
    const [trainDataId, setTrainDataId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);
    const [isScanning, setIsScanning] = useState(false);

    const handleUpload = async (endpoint, file, setter, nextStep) => {
        setIsLoading(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await axios.post(`${API_URL}${endpoint}`, formData);
            setter(res.data.id);
            setTimeout(() => {
                setIsLoading(false);
                setStep(nextStep);
            }, 800); // Fake delay for UX smoothness
        } catch (err) {
            setError("Upload failed. Please try again.");
            setIsLoading(false);
        }
    };

    const handleSkip = () => {
        setStep(4);
    };

    const runSimulation = async () => {
        setIsScanning(true);
        setError(null);
        try {
            const res = await axios.post(`${API_URL}/simulate`, {
                model_id: modelId,
                data_id: dataId,
                train_data_id: trainDataId,
                attacks: ['noise']
            });
            // Fake specific delays for "Scanning" effect
            setTimeout(() => {
                setResults(res.data);
                setIsScanning(false);
                setStep(5);
            }, 3000);
        } catch (err) {
            setError("Simulation failed. Ensure model and data are compatible.");
            setIsScanning(false);
        }
    };

    const steps = [
        { id: 1, title: "Target Acquisition", desc: "Upload ML Model (.pkl)", icon: Cpu },
        { id: 2, title: "Data Ingestion", desc: "Upload Test Data (.csv)", icon: Upload },
        { id: 3, title: "Training Context", desc: "Upload Train Data (Optional)", icon: Database },
        { id: 4, title: "Attack Simulation", desc: "Run Adversarial Tests", icon: ShieldCheck },
        { id: 5, title: "Mission Control", desc: "Review Vulnerabilities", icon: CheckCircle2 },
    ];

    return (
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Left Timeline */}
            <div className="lg:col-span-1 space-y-8 relative">
                <div className="absolute left-6 top-10 bottom-10 w-px bg-white/10" />
                {steps.map((s, i) => (
                    <motion.div
                        key={s.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={clsx(
                            "relative pl-14 transition-all duration-300",
                            step === s.id ? "opacity-100 scale-105" : step > s.id ? "opacity-50" : "opacity-30"
                        )}
                    >
                        <div className={clsx(
                            "absolute left-3 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-background z-10 transition-colors",
                            step >= s.id ? "border-neon-blue shadow-[0_0_10px_theme('colors.neon-blue')]" : "border-slate-600"
                        )}>
                            {step > s.id && <div className="w-2 h-2 bg-neon-blue rounded-full" />}
                        </div>
                        <h3 className={clsx("font-bold text-lg", step === s.id ? "text-neon-blue" : "text-white")}>
                            {s.title}
                        </h3>
                        <p className="text-xs text-slate-400 font-mono">{s.desc}</p>
                    </motion.div>
                ))}
            </div>

            {/* Right Content Area */}
            <div className="lg:col-span-3">
                <AnimatePresence mode="wait">
                    {isScanning ? (
                        <motion.div
                            key="scanning"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="bg-black/40 backdrop-blur-md border border-neon-blue/20 rounded-2xl p-12 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden"
                        >
                            {/* Scanning Grid Animation */}
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px] animate-[grid-move_10s_linear_infinite]" />
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neon-blue/10 to-transparent animate-shimmer" />

                            <Loader2 size={64} className="text-neon-blue animate-spin mb-8 relative z-10" />
                            <h2 className="text-2xl font-bold text-white mb-2 relative z-10">Running Adversarial Simulation</h2>
                            <div className="font-mono text-neon-blue relative z-10">
                                <span className="animate-pulse">Injecting Noise Vectors...</span>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className="glass-panel p-8 min-h-[500px] flex flex-col"
                        >
                            {error && (
                                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 animate-fade-in">
                                    <AlertCircle size={20} />
                                    {error}
                                </div>
                            )}

                            {step === 1 && (
                                <div className="space-y-6">
                                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Target Acquisition</h2>
                                    <p className="text-slate-400">Upload the model capability to be tested (.pkl).</p>
                                    <FileUpload
                                        label="Select Model File"
                                        accept=".pkl,.joblib"
                                        onFileSelect={(f) => handleUpload('/upload/model', f, setModelId, 2)}
                                        isLoading={isLoading}
                                    />
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-6">
                                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Data Ingestion</h2>
                                    <p className="text-slate-400">Upload ground truth data for validation (.csv).</p>
                                    <FileUpload
                                        label="Select Test Data"
                                        accept=".csv"
                                        onFileSelect={(f) => handleUpload('/upload/data', f, setDataId, 3)}
                                        isLoading={isLoading}
                                    />
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Training Context</h2>
                                        <button onClick={handleSkip} className="text-slate-400 hover:text-white text-sm underline">Skip Step</button>
                                    </div>
                                    <p className="text-slate-400">Upload original training data to enable Overfitting & Leakage checks (Optional).</p>
                                    <FileUpload
                                        label="Select Train Data"
                                        accept=".csv"
                                        onFileSelect={(f) => handleUpload('/upload/train_data', f, setTrainDataId, 4)}
                                        isLoading={isLoading}
                                    />
                                </div>
                            )}

                            {step === 4 && (
                                <div className="space-y-8 text-center flex-1 flex flex-col justify-center items-center">
                                    <div className="w-24 h-24 rounded-full bg-neon-blue/10 flex items-center justify-center border border-neon-blue/20 shadow-[0_0_30px_theme('colors.neon-blue')] animate-pulse-slow">
                                        <ShieldCheck size={48} className="text-neon-blue" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-bold text-white mb-2">Ready to Simulate</h2>
                                        <p className="text-slate-400 max-w-md mx-auto">
                                            Initiating defense protocols. The system will subject the target model to gaussian noise injection and measure stability variance.
                                        </p>
                                    </div>
                                    <button
                                        onClick={runSimulation}
                                        className="btn-primary btn-shine text-lg px-12 py-4"
                                    >
                                        Execute Simulation
                                    </button>
                                </div>
                            )}

                            {step === 5 && results && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center px-2">
                                        <h2 className="text-3xl font-bold text-white">Mission Control</h2>
                                        <button
                                            onClick={() => { setStep(1); setResults(null); }}
                                            className="text-sm text-slate-400 hover:text-white underline decoration-dashed"
                                        >
                                            New Scan
                                        </button>
                                    </div>
                                    <MissionControl results={results} />
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Evaluate;
