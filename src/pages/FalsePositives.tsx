import { useSimulator } from '../context/SimulatorContext';
import { Card } from '../components/ui/Card';
import { ShieldCheck, Info, Calendar, Clock, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

export function FalsePositives() {
    const { state } = useSimulator();
    const { falsePositives } = state;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-20 font-sans">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
                        <ShieldCheck className="text-green-500" size={28} />
                        False Positives Management
                    </h2>
                    <p className="text-muted-foreground text-sm mt-1 border-l-2 border-green-500/50 pl-3">
                        Trusted pattern reinforcement audit and risk posture correction logs.
                    </p>
                </div>

                <div className="flex gap-3">
                    <div className="bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-lg flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-green-500 text-xs font-bold uppercase tracking-wider">Learning Applied</span>
                    </div>
                </div>
            </div>

            {/* Recommendation Banner */}
            {falsePositives.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-accent/5 border border-accent/20 rounded-xl p-4 flex gap-4 items-center shadow-lg shadow-accent/5"
                >
                    <div className="p-2 bg-accent/10 rounded-full">
                        <Info className="text-accent" size={20} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-accent">Optimization Insight</p>
                        <p className="text-xs text-muted-foreground">This false positive has reduced future risk for similar patterns by reinforcing trusted baseline behaviors.</p>
                    </div>
                </motion.div>
            )}

            {/* Table Section */}
            <Card className="min-h-[600px] border-none bg-secondary/20 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="text-muted-foreground bg-white/5 border-b border-white/5 uppercase text-[10px] font-bold tracking-[0.1em]">
                            <tr>
                                <th className="p-6 font-semibold">Alert ID</th>
                                <th className="p-6 font-semibold">Type / Source</th>
                                <th className="p-6 font-semibold">Severity</th>
                                <th className="p-6 font-semibold">Analyst</th>
                                <th className="p-6 font-semibold">Reasoning</th>
                                <th className="p-6 font-semibold">Timestamp</th>
                                <th className="p-6 font-semibold text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {falsePositives.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-20 text-center">
                                        <div className="flex flex-col items-center gap-4 text-muted-foreground">
                                            <ShieldCheck size={48} className="opacity-10" />
                                            <div className="space-y-1">
                                                <p className="text-lg font-medium">No false positives identified yet.</p>
                                                <p className="text-sm">When analysts mark alerts as false positives, they will appear here for audit.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                falsePositives.map((fp) => (
                                    <motion.tr
                                        key={fp.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="group hover:bg-white/[0.02] transition-colors"
                                    >
                                        <td className="p-6">
                                            <div className="font-mono text-[10px] bg-white/5 px-2 py-1 rounded inline-block text-gray-400">
                                                {fp.id.slice(0, 8)}...
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-col gap-1">
                                                <span className="font-bold text-white flex items-center gap-1.5 capitalize text-xs">
                                                    <Tag size={10} className="text-accent" />
                                                    {fp.source} Alert
                                                </span>
                                                <span className="text-[10px] text-muted-foreground uppercase">{fp.message}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase
                                                ${fp.severity === 'critical' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                    fp.severity === 'high' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                                                        fp.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                                                            'bg-blue-500/10 text-blue-500 border-blue-500/20'}
                                            `}>
                                                {fp.severity}
                                            </span>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-xs">
                                                <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-[10px] text-accent font-bold">
                                                    {fp.analyst.charAt(0)}
                                                </div>
                                                <span className="text-gray-300">{fp.analyst}</span>
                                            </div>
                                        </td>
                                        <td className="p-6 max-w-xs">
                                            <div className="text-xs text-gray-400 leading-relaxed italic border-l border-white/10 pl-3">
                                                "{fp.reason}"
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-col text-[10px] text-muted-foreground whitespace-nowrap">
                                                <span className="flex items-center gap-1"><Calendar size={10} /> {new Date(fp.resolvedAt).toLocaleDateString()}</span>
                                                <span className="flex items-center gap-1"><Clock size={10} /> {new Date(fp.resolvedAt).toLocaleTimeString()}</span>
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded border border-green-500/20 uppercase">
                                                Resolved (FP)
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Section - Learning Stats */}
                {falsePositives.length > 0 && (
                    <div className="p-6 bg-white/[0.02] border-t border-white/5 flex justify-between items-center">
                        <div className="text-xs text-muted-foreground flex gap-6">
                            <span className="flex items-center gap-2">
                                <ShieldCheck size={14} className="text-green-500" />
                                Total Corrections: <b>{falsePositives.length}</b>
                            </span>
                            <span className="flex items-center gap-2">
                                <Info size={14} className="text-accent" />
                                Risk Weight Applied: <b>-0.15</b>
                            </span>
                        </div>
                        <div className="text-[10px] text-muted-foreground/50 italic capitalize">
                            Logs are immutable and cryptographically timestamped
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
}
