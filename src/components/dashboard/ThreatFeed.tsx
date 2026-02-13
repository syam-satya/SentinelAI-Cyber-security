import { AnimatePresence, motion } from 'framer-motion';
import { ThreatAlert } from '../../lib/types';
import { AlertCircle, ShieldAlert, MailWarning, UserX, Activity, ShieldCheck } from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';

interface ThreatFeedProps {
    alerts: ThreatAlert[];
}

const getIcon = (source: string) => {
    switch (source) {
        case 'Email': return <MailWarning size={16} />;
        case 'Identity': return <UserX size={16} />;
        case 'Behavioral': return <Activity size={16} />;
        case 'Endpoint': return <ShieldAlert size={16} />;
        default: return <AlertCircle size={16} />;
    }
};

const getSeverityColor = (severity: string) => {
    switch (severity) {
        case 'critical': return 'text-red-500 border-red-500/30 bg-red-500/10';
        case 'high': return 'text-orange-500 border-orange-500/30 bg-orange-500/10';
        case 'medium': return 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10';
        default: return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
    }
};

export function ThreatFeed({ alerts }: ThreatFeedProps) {
    const { markAsFalsePositive } = useSimulator();

    const handleFalsePositive = (alertId: string) => {
        const reason = "Trusted pattern reinforcement: Pattern matched known safe administrative behavior.";
        markAsFalsePositive(alertId, "SOC Analyst", reason);
    };

    return (
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            <AnimatePresence initial={false}>
                {alerts.map((alert) => (
                    <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        className={`p-3 rounded-lg border relative group transition-all ${getSeverityColor(alert.severity)}`}
                    >
                        <div className="flex items-start gap-3">
                            <div className="mt-1 shrink-0">
                                {getIcon(alert.source)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                    <h4 className="font-semibold text-sm truncate pr-2">{alert.message}</h4>
                                    <span className="text-[10px] opacity-70 whitespace-nowrap">
                                        {new Date(alert.timestamp).toLocaleTimeString()}
                                    </span>
                                </div>
                                <p className="text-xs opacity-80 mt-1 line-clamp-2">
                                    Source: {alert.source} • {alert.details}
                                </p>
                            </div>

                            <button
                                onClick={() => handleFalsePositive(alert.id)}
                                className="opacity-0 group-hover:opacity-100 absolute right-2 bottom-2 p-1.5 bg-white/10 hover:bg-white/20 rounded-md transition-all flex items-center gap-1.5 text-[10px] uppercase font-bold text-white shadow-lg"
                                title="Mark as False Positive"
                            >
                                <ShieldCheck size={12} /> FP
                            </button>
                        </div>
                    </motion.div>
                ))}
                {alerts.length === 0 && (
                    <div className="text-center py-8 text-gray-500 text-sm">
                        No active threats detected. System secure.
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
