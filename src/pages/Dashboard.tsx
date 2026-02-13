import { useState, useMemo } from 'react';
import { useSimulator } from '../context/SimulatorContext';
import { Card } from '../components/ui/Card';
import { RiskGauge } from '../components/dashboard/RiskGauge';
import { TrendChart } from '../components/dashboard/TrendChart';
import { ThreatFeed } from '../components/dashboard/ThreatFeed';
import { ShieldAlert, Zap, Lock, Mail, Activity, Terminal, Shield, Play, Pause, RefreshCw, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export function Dashboard() {
    const {
        state,
        analyzePhishing,
        resetSimulation,
        toggleSimulation,
        lockAccount,
        quarantineEmail,
        triggerMFA,
        isolateEndpoint
    } = useSimulator();

    // Controlled Inputs for AI Lab
    const [phishingInput, setPhishingInput] = useState({
        sender: '',
        subject: '',
        body: '',
        hasUrl: false
    });

    const handleRunSimulation = () => {
        if (!phishingInput.body) return;
        analyzePhishing({
            sender: phishingInput.sender || 'attacker@unknown.net',
            subject: phishingInput.subject || 'Urgent Security Update',
            body: phishingInput.body,
            hasUrl: phishingInput.hasUrl
        });
        setPhishingInput(prev => ({ ...prev, body: '', subject: '' }));
    };

    // Derived Metrics 
    const metrics = useMemo(() => ({
        activeThreats: state.alerts.filter(a => a.status !== 'Resolved').length,
        securedAssets: state.endpoints.filter(e => e.status === 'Healthy').length,
        riskTrend: state.riskScore.score > 50 ? 'down' : 'up'
    }), [state.alerts, state.endpoints, state.riskScore.score]);

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-20">
            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Active Threats"
                    value={metrics.activeThreats.toString()}
                    change={`${state.alerts.length} total events`}
                    trend="up"
                    icon={<ShieldAlert className="text-red-500" />}
                />
                <StatCard
                    title="Risk Velocity"
                    value={state.riskScore.level}
                    change={`${state.riskScore.score}/100`}
                    trend={metrics.riskTrend}
                    icon={<Activity className="text-orange-500" />}
                />
                <StatCard
                    title="AI Confidence"
                    value="99.2%"
                    change="+0.2%"
                    trend="up"
                    icon={<Zap className="text-accent" />}
                />
                <StatCard
                    title="Secured Assets"
                    value={metrics.securedAssets.toString()}
                    change={`${state.endpoints.length} monitored`}
                    trend="neutral"
                    icon={<Lock className="text-green-500" />}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1 min-h-[400px] flex flex-col items-center justify-center bg-gradient-to-br from-secondary/50 to-background border-accent/20">
                    <h2 className="text-xl font-bold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        Global Risk Score
                    </h2>
                    <RiskGauge score={state.riskScore.score} level={state.riskScore.level} />

                    <div className="grid grid-cols-2 gap-4 w-full mt-8 text-center text-xs text-muted-foreground">
                        <div>
                            <div className="font-bold text-foreground text-lg">{state.riskScore.breakdown.email}</div>
                            Email Risk
                        </div>
                        <div>
                            <div className="font-bold text-foreground text-lg">{state.riskScore.breakdown.identity}</div>
                            Identity Risk
                        </div>
                        <div>
                            <div className="font-bold text-foreground text-lg">{state.riskScore.breakdown.behavioral}</div>
                            Behavioral
                        </div>
                        <div>
                            <div className="font-bold text-foreground text-lg">{state.riskScore.breakdown.endpoint}</div>
                            Endpoint Risk
                        </div>
                    </div>
                </Card>

                <Card title="Risk Velocity Trend" className="lg:col-span-2 min-h-[400px]">
                    <TrendChart history={state.history} />
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Live Threat Stream" className="h-[600px] flex flex-col border-white/5">
                    <div className="flex-1 overflow-hidden relative">
                        <div className="absolute inset-0 overflow-y-auto pr-2 custom-scrollbar">
                            <ThreatFeed alerts={state.alerts} />
                        </div>
                    </div>
                </Card>

                <div className='flex flex-col gap-6'>
                    <Card
                        title="AI Simulation Lab"
                        className={`flex-1 transition-all duration-300 ${!state.isRunning ? 'border-yellow-500/20 shadow-[0_0_15px_-5px_rgba(234,179,8,0.2)]' : 'border-white/5'}`}
                    >
                        <div className="space-y-4">
                            <div className="p-4 bg-white/5 rounded-lg border border-white/10 relative overflow-hidden">
                                {!state.isRunning && (
                                    <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] text-yellow-500 font-bold bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20 animate-pulse">
                                        <Pause size={10} /> SIMULATION PAUSED
                                    </div>
                                )}
                                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-accent">
                                    <Mail className="w-4 h-4" />
                                    Phishing Attack Emulator
                                </h4>

                                <div className="space-y-3">
                                    <input
                                        value={phishingInput.sender}
                                        onChange={(e) => setPhishingInput(prev => ({ ...prev, sender: e.target.value }))}
                                        placeholder="Sender (e.g., hr-update@corporate-login.net)"
                                        className="w-full bg-black/20 border border-white/10 rounded-md p-2 text-xs focus:border-accent outline-none"
                                    />
                                    <textarea
                                        value={phishingInput.body}
                                        onChange={(e) => setPhishingInput(prev => ({ ...prev, body: e.target.value }))}
                                        placeholder="Email Body Content..."
                                        className="w-full h-20 bg-black/20 border border-white/10 rounded-md p-2 text-xs focus:border-accent outline-none resize-none"
                                    />
                                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={phishingInput.hasUrl}
                                            onChange={(e) => setPhishingInput(prev => ({ ...prev, hasUrl: e.target.checked }))}
                                            className="accent-accent"
                                        />
                                        Inject Malware/Redirect URL
                                    </label>
                                </div>

                                <button
                                    onClick={handleRunSimulation}
                                    className="mt-4 w-full py-2 bg-gradient-to-r from-accent to-blue-600 text-white font-bold rounded-md hover:opacity-90 transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                                >
                                    <Play size={12} /> Inject Phishing Scenario
                                </button>
                            </div>

                            <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-purple-400">
                                    <Terminal className="w-4 h-4" />
                                    Adversary Emulation Engine
                                </h4>
                                <div className="flex gap-2">
                                    <button
                                        onClick={toggleSimulation}
                                        className={`flex-1 py-2 rounded-md font-medium text-xs transition-colors border flex items-center justify-center gap-2 ${state.isRunning
                                            ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/50 hover:bg-yellow-500/20'
                                            : 'bg-green-500/10 text-green-500 border-green-500/50 hover:bg-green-500/20'
                                            }`}
                                    >
                                        {state.isRunning ? <Pause size={12} /> : <Play size={12} />}
                                        {state.isRunning ? 'Pause Engine' : 'Resume Engine'}
                                    </button>
                                    <button
                                        onClick={resetSimulation}
                                        className="flex-1 py-2 bg-red-500/10 text-red-500 border border-red-500/50 rounded-md font-medium text-xs hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <RefreshCw size={12} /> Reset System
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card title="Incident Response Console" className="border-white/5">
                        <div className="grid grid-cols-2 gap-3">
                            <ControlButton
                                label="Lock Account"
                                color="red"
                                icon={<Lock size={14} />}
                                onClick={() => lockAccount('admin-lock')}
                            />
                            <ControlButton
                                label="Isolate Endpoint"
                                color="orange"
                                icon={<Shield size={14} />}
                                onClick={() => isolateEndpoint('ep3')}
                            />
                            <ControlButton
                                label="Trigger MFA"
                                color="yellow"
                                icon={<Zap size={14} />}
                                onClick={() => triggerMFA('admin_user')}
                            />
                            <ControlButton
                                label="Quarantine Email"
                                color="blue"
                                icon={<AlertCircle size={14} />}
                                onClick={() => quarantineEmail('e1')}
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function ControlButton({ label, color, icon, onClick }: any) {
    const colors: any = {
        red: 'bg-red-500/10 text-red-500 border-red-500/30 hover:bg-red-500/20',
        orange: 'bg-orange-500/10 text-orange-500 border-orange-500/30 hover:bg-orange-500/20',
        yellow: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30 hover:bg-yellow-500/20',
        blue: 'bg-blue-500/10 text-blue-500 border-blue-500/30 hover:bg-blue-500/20',
    };

    return (
        <button
            onClick={onClick}
            className={`flex items-center justify-center gap-2 py-3 rounded-lg border font-semibold text-xs transition-all ${colors[color]}`}
        >
            {icon} {label}
        </button>
    );
}

function StatCard({ title, value, change, trend, icon }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-secondary/30 backdrop-blur-md border border-white/5 p-5 rounded-xl flex items-start justify-between group hover:bg-secondary/40 transition-colors"
        >
            <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-bold">{title}</p>
                <h3 className="text-2xl font-bold text-white group-hover:text-accent transition-colors">{value}</h3>
                <div className={`text-xs mt-2 flex items-center font-mono ${trend === 'up' ? 'text-green-400' : (trend === 'down' ? 'text-red-400' : 'text-gray-400')}`}>
                    {change} {trend === 'up' && '↑'} {trend === 'down' && '↓'}
                </div>
            </div>
            <div className="p-2 bg-white/5 rounded-lg border border-white/5 group-hover:border-accent/30 group-hover:bg-accent/5 transition-all">
                {icon}
            </div>
        </motion.div>
    );
}
