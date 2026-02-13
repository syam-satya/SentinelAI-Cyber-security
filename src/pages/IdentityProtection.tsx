import { useSimulator } from '../context/SimulatorContext';
import { Card } from '../components/ui/Card';
import { Lock, Activity, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function IdentityProtection() {
    const { state, triggerMFA, lockAccount } = useSimulator();
    const { mfaLogs, alerts } = state;

    // Filter alerts related to identity
    const identityAlerts = alerts.filter(a => a.source === 'Identity' && a.status !== 'Resolved');

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-20">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-white">Identity & Access Management</h2>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-purple-500/10 text-purple-500 rounded-full text-xs border border-purple-500/20">
                        Adaptive MFA: Active
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Active Threats Column */}
                <section>
                    <h3 className="text-sm uppercase tracking-wider text-muted-foreground mb-4 font-semibold">Active Identity Threats</h3>
                    <AnimatePresence>
                        {identityAlerts.length === 0 ? (
                            <div className="p-8 text-center border border-dashed border-white/10 rounded-xl text-muted-foreground text-sm">
                                No active identity compromises detected.
                            </div>
                        ) : (
                            identityAlerts.map(alert => (
                                <motion.div
                                    key={alert.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mb-4 bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex gap-4 items-start shadow-lg shadow-red-500/5 relative overflow-hidden"
                                >
                                    <div className="p-2 bg-red-500/10 rounded-full shrink-0">
                                        <Lock className="text-red-500" size={16} />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-red-100 text-sm mb-1">{alert.message}</h4>
                                        <p className="text-xs text-red-300/70 mb-3">{alert.details}</p>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => triggerMFA('user-suspect')}
                                                className="px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-xs font-semibold rounded border border-yellow-500/30 transition-colors"
                                            >
                                                Challenge (MFA)
                                            </button>
                                            <button
                                                onClick={() => lockAccount(alert.id)}
                                                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-semibold rounded border border-red-500/30 transition-colors"
                                            >
                                                Lock Account
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </section>

                {/* MFA Logs Column */}
                <section>
                    <h3 className="text-sm uppercase tracking-wider text-muted-foreground mb-4 font-semibold">Recent Authentication Logs</h3>
                    <Card className="min-h-[400px]">
                        <ul className="space-y-4">
                            {mfaLogs.slice(0, 8).map(log => (
                                <li key={log.id} className="flex justify-between items-center text-sm border-b border-white/5 pb-2 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-1.5 rounded-full ${log.status === 'Success' ? 'bg-green-500/20 text-green-500'
                                            : log.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-500 animate-pulse'
                                                : 'bg-red-500/20 text-red-500'
                                            }`}>
                                            {log.method === 'Push' ? <Smartphone size={12} /> : <Activity size={12} />}
                                        </div>
                                        <div>
                                            <div className="font-medium text-white">{log.userId}</div>
                                            <div className="text-[10px] text-muted-foreground">{new Date(log.timestamp).toLocaleTimeString()}</div>
                                        </div>
                                    </div>
                                    <div className="text-xs text-right">
                                        <span className={`font-mono ${log.status === 'Success' ? 'text-green-500' : 'text-yellow-500'
                                            }`}>
                                            {log.status.toUpperCase()}
                                        </span>
                                    </div>
                                </li>
                            ))}
                            {mfaLogs.length === 0 && (
                                <div className="text-center text-muted-foreground text-xs py-10">No recent MFA activity.</div>
                            )}
                        </ul>
                    </Card>
                </section>
            </div>
        </div>
    );
}
