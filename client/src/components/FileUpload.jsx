import { useRef, useState } from 'react';
import { UploadCloud, File, CheckCircle, X } from 'lucide-react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const FileUpload = ({ label, accept, onFileSelect, selectedFile }) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const inputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSelect(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            validateAndSelect(e.target.files[0]);
        }
    };

    const validateAndSelect = (file) => {
        // Basic validation logic could go here
        onFileSelect(file);
    };

    return (
        <div className="w-full">
            <label className="block text-sm font-medium text-slate-400 mb-2">
                {label}
            </label>

            <AnimatePresence mode='wait'>
                {!selectedFile ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        onClick={() => inputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={clsx(
                            "relative group cursor-pointer border-2 border-dashed rounded-xl p-8 transition-all duration-300 flex flex-col items-center justify-center gap-4",
                            isDragOver
                                ? "border-primary bg-primary/10"
                                : "border-slate-700 bg-surface/50 hover:bg-surface hover:border-slate-500"
                        )}
                    >
                        <input
                            ref={inputRef}
                            type="file"
                            accept={accept}
                            onChange={handleChange}
                            className="hidden"
                        />
                        <div className={clsx(
                            "w-12 h-12 rounded-full flex items-center justify-center transition-colors",
                            isDragOver ? "bg-primary text-white" : "bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-white"
                        )}>
                            <UploadCloud size={24} />
                        </div>
                        <div className="text-center">
                            <p className="text-white font-medium">Click to upload or drag & drop</p>
                            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">{accept}</p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative bg-surface/80 border border-success/30 rounded-xl p-4 flex items-center gap-4"
                    >
                        <div className="w-10 h-10 rounded-lg bg-success/10 text-success flex items-center justify-center">
                            <File size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white font-medium truncate">{selectedFile.name}</p>
                            <p className="text-slate-500 text-xs">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <button
                            onClick={(e) => { e.stopPropagation(); onFileSelect(null); }}
                            className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors"
                        >
                            <X size={18} />
                        </button>
                        <div className="absolute top-[-8px] right-[-8px] bg-success text-black rounded-full p-1 border-2 border-background">
                            <CheckCircle size={14} fill="currentColor" className="text-white" />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FileUpload;
