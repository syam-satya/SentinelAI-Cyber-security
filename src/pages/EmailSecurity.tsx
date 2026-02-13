import { useSimulator } from '../context/SimulatorContext';
import { Card } from '../components/ui/Card';
import { ShieldAlert, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export function EmailSecurity() {
    const { state, quarantineEmail } = useSimulator();
    const { emails } = state;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-20">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-white">Email Security Gateway</h2>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs border border-green-500/20">
                        AI Filter Active
                    </span>
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full text-xs border border-blue-500/20">
                        DMARC Enforced
                    </span>
                </div>
            </div>

            <Card className="min-h-[600px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="text-muted-foreground border-b border-white/5 uppercase text-xs tracking-wider">
                            <tr>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Sender</th>
                                <th className="p-4 font-medium">Subject</th>
                                <th className="p-4 font-medium text-right">Risk Score</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {emails.map((email) => (
                                <motion.tr
                                    key={email.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="group hover:bg-white/5 transition-colors"
                                >
                                    <td className="p-4">
                                        <StatusBadge status={email.status} />
                                    </td>
                                    <td className="p-4 font-medium text-white">
                                        {email.sender}
                                        <div className="text-[10px] text-muted-foreground">ID: {email.id}</div>
                                    </td>
                                    <td className="p-4 text-gray-300">
                                        {email.subject}
                                        {email.aiAnalysis && (
                                            <div className="text-xs text-accent mt-1 flex items-center gap-1">
                                                <ShieldAlert size={10} />
                                                AI Insight: {email.aiAnalysis}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        <RiskScoreBadge score={email.riskScore} />
                                    </td>
                                    <td className="p-4 text-right">
                                        {email.status === 'Suspicious' ? (
                                            <button
                                                onClick={() => quarantineEmail(email.id)}
                                                className="px-3 py-1.5 bg-red-500/10 text-red-500 border border-red-500/30 rounded-md hover:bg-red-500/20 transition-all text-xs font-semibold"
                                            >
                                                Quarantine
                                            </button>
                                        ) : (
                                            <span className="text-muted-foreground text-xs italic">
                                                {email.status === 'Quarantined' ? 'Secured' : 'Allowed'}
                                            </span>
                                        )}
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    if (status === 'Safe') return (
        <span className="flex items-center gap-2 text-green-400 text-xs">
            <CheckCircle size={14} /> Safe
        </span>
    );
    if (status === 'Quarantined') return (
        <span className="flex items-center gap-2 text-gray-400 text-xs">
            <ShieldCheck size={14} /> Quarantined
        </span>
    );
    return (
        <span className="flex items-center gap-2 text-red-400 text-xs animate-pulse">
            <AlertTriangle size={14} /> Suspicious
        </span>
    );
}

function RiskScoreBadge({ score }: { score: number }) {
    const color = score > 80 ? 'text-red-500' : score > 50 ? 'text-yellow-500' : 'text-green-500';
    return <span className={`font-mono font-bold ${color}`}>{score}/100</span>;
}
