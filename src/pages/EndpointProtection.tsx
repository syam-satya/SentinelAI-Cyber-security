import { useSimulator } from '../context/SimulatorContext';
import { Card } from '../components/ui/Card';
import { Fingerprint, Lock, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export function EndpointProtection() {
    const { state, isolateEndpoint } = useSimulator();
    const { endpoints } = state;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-20">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-white">Endpoint Detection (EDR)</h2>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-red-500/10 text-red-500 rounded-full text-xs border border-red-500/20">
                        Active Monitoring
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {endpoints.map((ep) => (
                    <EndpointCard
                        key={ep.id}
                        endpoint={ep}
                        onIsolate={() => isolateEndpoint(ep.id)}
                    />
                ))}
            </div>
        </div>
    );
}

function EndpointCard({ endpoint, onIsolate }: { endpoint: any; onIsolate: () => void }) {
    const isHealthy = endpoint.status === 'Healthy';
    const isIsolated = endpoint.status === 'Isolated';

    return (
        <Card
            className={`border-l-4 ${isIsolated ? 'border-l-gray-500 bg-gray-900/40 opacity-75'
                : isHealthy ? 'border-l-green-500 bg-green-900/10'
                    : 'border-l-red-500 bg-red-900/10'
                } transition-all duration-300 transform hover:scale-[1.02]`}
        >
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/5">
                        <Fingerprint size={20} className={isHealthy ? 'text-green-500' : 'text-red-500'} />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">{endpoint.name}</h3>
                        <p className="text-xs text-muted-foreground">{endpoint.ip} • {endpoint.os}</p>
                    </div>
                </div>
                <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${isIsolated ? 'bg-gray-700 text-gray-300'
                    : isHealthy ? 'bg-green-500/20 text-green-500'
                        : 'bg-red-500/20 text-red-500 animate-pulse'
                    }`}>
                    {endpoint.status}
                </div>
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5 text-xs">
                <div className="text-muted-foreground">
                    Risk Event: <span className={!isHealthy && !isIsolated ? 'text-red-400 font-bold' : ''}>
                        {isHealthy ? 'None' : isIsolated ? 'Contained' : 'Process Injection'}
                    </span>
                </div>
                <div className="font-mono text-gray-500">
                    Last seen: {endpoint.lastActive}
                </div>
            </div>

            {!isIsolated && !isHealthy && (
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onIsolate}
                    className="w-full mt-4 py-2 bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg hover:shadow-red-500/20 flex items-center justify-center gap-2"
                >
                    <Lock size={12} /> Isolate Endpoint
                </motion.button>
            )}

            {isIsolated && (
                <div className="w-full mt-4 py-2 bg-gray-800 text-gray-400 font-bold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 border border-white/5">
                    <ShieldCheck size={12} /> Isolated
                </div>
            )}
        </Card>
    );
}
