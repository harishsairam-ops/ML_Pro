import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import FileUpload from '../components/FileUpload';
import ResultGraph from '../components/ResultGraph';
import clsx from 'clsx';

const API_URL = 'http://localhost:8000'; // Move to env in prod

const Evaluate = () => {
    const [step, setStep] = useState(1);
    const [modelFile, setModelFile] = useState(null);
    const [dataFile, setDataFile] = useState(null);
    const [modelId, setModelId] = useState(null);
    const [dataId, setDataId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);

    const handleModelUpload = async (file) => {
        setIsLoading(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await axios.post(`${API_URL}/upload/model`, formData);
            setModelId(res.data.id);
            setModelFile(file);
            setStep(2);
        } catch (err) {
            setError("Failed to upload model. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDataUpload = async (file) => {
        setIsLoading(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await axios.post(`${API_URL}/upload/data`, formData);
            setDataId(res.data.id);
            setDataFile(file);
            setStep(3);
        } catch (err) {
            setError("Failed to upload data. Please ensure it's a CSV.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const runSimulation = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await axios.post(`${API_URL}/simulate`, {
                model_id: modelId,
                data_id: dataId,
                attacks: ['noise']
            });
            setResults(res.data);
            setStep(4);
        } catch (err) {
            setError("Simulation failed. Ensure model and data are compatible.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const StepIndicator = ({ num, active, completed }) => (
        <div className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors",
            active ? "border-primary bg-primary text-white" :
                completed ? "border-success bg-success text-white" : "border-slate-700 text-slate-500"
        )}>
            {completed ? "✓" : num}
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between px-12 relative">
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -z-10" />
                {[1, 2, 3, 4].map(n => (
                    <div key={n} className="bg-background px-2">
                        <StepIndicator num={n} active={step === n} completed={step > n} />
                    </div>
                ))}
            </div>

            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 text-center">
                {step === 4 ? "Robustness Report" : "New Evaluation"}
            </h1>

            <div className="bg-glass-panel p-8 rounded-2xl min-h-[400px]">
                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                {step === 1 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                        <h2 className="text-xl font-semibold">Step 1: Upload Model</h2>
                        <p className="text-slate-400">Upload your Scikit-Learn model (.pkl or .joblib).</p>
                        <FileUpload
                            label="Model File"
                            accept=".pkl,.joblib"
                            onFileSelect={handleModelUpload}
                            selectedFile={modelFile}
                        />
                        {isLoading && <p className="text-center text-primary animate-pulse">Uploading...</p>}
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                        <h2 className="text-xl font-semibold">Step 2: Upload Test Data</h2>
                        <p className="text-slate-400">Upload a CSV file containing test samples (features + target).</p>
                        <FileUpload
                            label="Test Dataset"
                            accept=".csv"
                            onFileSelect={handleDataUpload}
                            selectedFile={dataFile}
                        />
                        {isLoading && <p className="text-center text-primary animate-pulse">Uploading...</p>}
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 text-center">
                        <h2 className="text-xl font-semibold">Step 3: Run Simulation</h2>
                        <p className="text-slate-400 max-w-lg mx-auto">
                            We will inject Gaussian noise and simulate data poisoning attacks to test your model's stability.
                        </p>

                        <div className="flex justify-center pt-8">
                            <button
                                onClick={runSimulation}
                                disabled={isLoading}
                                className="group relative px-8 py-4 bg-primary rounded-full font-bold text-white shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                <span className="relative flex items-center gap-2">
                                    {isLoading ? <Loader2 className="animate-spin" /> : <Play fill="currentColor" />}
                                    {isLoading ? "Running Simulations..." : "Start Attack Simulation"}
                                </span>
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === 4 && results && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                        <ResultGraph results={results} />
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={() => { setStep(1); setResults(null); setModelFile(null); setDataFile(null); }}
                                className="px-6 py-2 border border-slate-600 rounded-lg hover:bg-white/5 transition-colors text-slate-300"
                            >
                                Start New Evaluation
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Evaluate;
