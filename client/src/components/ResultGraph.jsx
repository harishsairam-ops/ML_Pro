import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';

const ResultGraph = ({ results }) => {
    if (!results) return null;

    // Transform data for chart
    const data = [
        { name: 'Baseline', accuracy: results.baseline_accuracy * 100, type: 'baseline' },
        ...results.simulations.map(sim => ({
            name: `Noise ${sim.strength}`,
            accuracy: sim.accuracy * 100,
            type: 'attack'
        }))
    ];

    return (
        <div className="w-full bg-surface/50 border border-white/5 rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-6 text-white">Robustness Analysis</h3>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis
                            dataKey="name"
                            stroke="#94a3b8"
                            tick={{ fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            stroke="#94a3b8"
                            tick={{ fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                            domain={[0, 100]}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        />
                        <Bar dataKey="accuracy" radius={[4, 4, 0, 0]} animationDuration={1500}>
                            {data.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.type === 'baseline' ? '#3b82f6' : '#ef4444'}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="bg-primary/10 p-4 rounded-xl border border-primary/20">
                    <p className="text-sm text-primary">Robustness Score</p>
                    <p className="text-3xl font-bold text-white">{results.robustness_score.toFixed(1)}/100</p>
                </div>
                <div className="bg-danger/10 p-4 rounded-xl border border-danger/20">
                    <p className="text-sm text-danger">Max Accuracy Drop</p>
                    <p className="text-3xl font-bold text-white">
                        {(Math.max(...results.simulations.map(s => s.drop)) * 100).toFixed(1)}%
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ResultGraph;
