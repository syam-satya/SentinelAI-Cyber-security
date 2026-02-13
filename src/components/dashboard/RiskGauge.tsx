import { motion } from 'framer-motion';
import { RiskScore } from '../../lib/types';

interface RiskGaugeProps {
    score: number;
    level: RiskScore['level'];
}

export function RiskGauge({ score, level }: RiskGaugeProps) {
    const getColor = (s: number) => {
        if (s < 30) return '#10b981'; // Green
        if (s < 60) return '#f59e0b'; // Amber
        if (s < 80) return '#ea580c'; // Orange
        return '#ef4444'; // Red
    };

    const color = getColor(score);

    return (
        <div className="relative flex flex-col items-center justify-center p-8">
            {/* Gauge Background */}
            <div className="relative w-64 h-32 overflow-hidden mb-4">
                <svg viewBox="0 0 200 100" className="w-full h-full transform translate-y-2">
                    {/* Track */}
                    <path
                        d="M 20 100 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke="#1f2937"
                        strokeWidth="12"
                        strokeLinecap="round"
                    />
                    {/* Progress (simulated with motion) */}
                    <motion.path
                        d="M 20 100 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke={color}
                        strokeWidth="12"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: score / 100 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        style={{ filter: `drop-shadow(0 0 8px ${color})` }}
                    />
                </svg>

                {/* Value Text */}
                <div className="absolute inset-x-0 bottom-0 text-center -translate-y-2">
                    <span className="text-5xl font-mono font-bold text-white tracking-widest">
                        {score}
                    </span>
                    <div className="text-xs uppercase tracking-[0.2em] text-gray-400 mt-2">Risk Score</div>
                </div>
            </div>

            {/* Level Indicator */}
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                key={level}
                className="px-4 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm"
            >
                <span style={{ color }} className="font-bold uppercase tracking-wider text-sm">
                    {level}
                </span>
            </motion.div>
        </div>
    );
}
