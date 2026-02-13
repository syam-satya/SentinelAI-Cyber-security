import { useState, useEffect } from 'react';
import { useSimulator } from '../context/SimulatorContext';
import { Card } from '../components/ui/Card';
import { Save, ShieldAlert, Sliders, Globe, AlertTriangle, CheckCircle2, Mail } from 'lucide-react';

export function Settings() {
    const { state, updateConfig } = useSimulator();
    const [config, setConfig] = useState(state.config);
    const [hasChanges, setHasChanges] = useState(false);

    // Sync local state
    useEffect(() => {
        setConfig(state.config);
    }, [state.config]);

    const handleChange = (newConfig: any) => {
        setConfig(newConfig);
        setHasChanges(true);
    };

    const handleSave = () => {
        updateConfig(config);
        setHasChanges(false);
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">Security Governance</h2>
                    <p className="text-sm text-muted-foreground mt-1">Configure global threat response policies and simulation parameters.</p>
                </div>
                <div className="flex gap-2">
                    {hasChanges && (
                        <button
                            onClick={handleSave}
                            className="px-4 py-1.5 bg-accent text-white rounded-md text-xs font-bold hover:bg-accent/90 transition-all flex items-center gap-2"
                        >
                            <Save size={14} /> Save Configuration
                        </button>
                    )}
                    <span className="px-3 py-1.5 bg-green-500/10 text-green-500 rounded-full text-xs border border-green-500/20 font-bold flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        SYSTEM ONLINE
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 space-y-2">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2">
                        <ShieldAlert size={18} className="text-accent" />
                        Threat Defense Rules
                    </h3>
                    <p className="text-sm text-muted-foreground">Automated enforcement policies for real-time mitigation.</p>
                </div>

                <Card className="md:col-span-2 border-white/5">
                    <div className="space-y-4">
                        <PolicyToggle
                            title="Auto-Quarantine Phishing"
                            description="Automatically move high-risk emails to isolation lab."
                            checked={config.autoResponse.autoQuarantine}
                            onChange={(val: boolean) => handleChange({ ...config, autoResponse: { ...config.autoResponse, autoQuarantine: val } })}
                        />
                        <PolicyToggle
                            title="Endpoint Isolation Protocol"
                            description="Revoke network access for nodes with positive malware heuristics."
                            checked={config.autoResponse.autoIsolate}
                            onChange={(val: boolean) => handleChange({ ...config, autoResponse: { ...config.autoResponse, autoIsolate: val } })}
                        />
                        <PolicyToggle
                            title="Adaptive MFA Trigger"
                            description="Challenge suspicious authentication attempts with MFA Push."
                            checked={config.autoResponse.autoMFA}
                            onChange={(val: boolean) => handleChange({ ...config, autoResponse: { ...config.autoResponse, autoMFA: val } })}
                        />
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-white/5">
                <div className="md:col-span-1 space-y-2">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2">
                        <Sliders size={18} className="text-purple-400" />
                        Simulation Parameters
                    </h3>
                    <p className="text-sm text-muted-foreground">Adjust the intensity and frequency of automated simulations.</p>
                </div>

                <Card className="md:col-span-2 border-white/5">
                    <div className="space-y-6">
                        <div>
                            <label className="text-sm font-bold text-gray-300 mb-3 block uppercase tracking-wider">Campaign Intensity</label>
                            <div className="flex gap-2 p-1 bg-black/40 rounded-lg border border-white/5">
                                {['Low', 'Medium', 'High'].map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => handleChange({ ...config, phishingIntensity: level as any })}
                                        className={`flex-1 py-2 text-[10px] font-black uppercase rounded-md transition-all ${config.phishingIntensity === level
                                            ? 'bg-accent text-white shadow-lg'
                                            : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                                            }`}
                                    >
                                        {level}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-bold text-gray-300 uppercase tracking-wider">Attack Frequency</label>
                                <span className="text-xs font-mono text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                                    {config.attackFrequency}% PROBABILITY
                                </span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                step="5"
                                value={config.attackFrequency}
                                onChange={(e) => handleChange({ ...config, attackFrequency: parseInt(e.target.value) })}
                                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent transition-all"
                            />
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-white/5">
                <div className="md:col-span-1 space-y-2">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2">
                        <Globe size={18} className="text-orange-400" />
                        Policy Enforcement Log
                    </h3>
                    <p className="text-sm text-muted-foreground">Historical record of assets and domains blocked by AI policies.</p>
                </div>

                <Card className="md:col-span-2 border-white/5">
                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-2 pr-1">
                        {[
                            ...state.emails.filter(e => e.status === 'Quarantined').map(e => ({ type: 'EMAIL', val: e.sender, time: e.timestamp })),
                            ...state.scanResults.filter(s => s.verdict === 'Malicious').map(s => ({ type: 'URL', val: s.url, time: s.timestamp }))
                        ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).length === 0 ? (
                            <div className="text-center py-12 bg-white/5 rounded-lg border border-dashed border-white/10">
                                <AlertTriangle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                                <div className="text-sm text-muted-foreground/50">No policy enforcements recorded.</div>
                            </div>
                        ) : (
                            [
                                ...state.emails.filter(e => e.status === 'Quarantined').map(e => ({ type: 'EMAIL', val: e.sender, time: e.timestamp })),
                                ...state.scanResults.filter(s => s.verdict === 'Malicious').map(s => ({ type: 'URL', val: s.url, time: s.timestamp }))
                            ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-lg hover:border-red-500/20 transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-1.5 rounded-md ${item.type === 'EMAIL' ? 'bg-orange-500/10 text-orange-500' : 'bg-red-500/10 text-red-500'}`}>
                                            {item.type === 'EMAIL' ? <Mail size={12} /> : <Globe size={12} />}
                                        </div>
                                        <div>
                                            <div className="text-xs font-bold text-white group-hover:text-red-400 transition-colors uppercase tracking-tight">{item.type} BLOCKED</div>
                                            <div className="text-[10px] text-muted-foreground font-mono truncate max-w-[300px]">{item.val}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] text-muted-foreground">{new Date(item.time).toLocaleTimeString()}</div>
                                        <div className="text-[9px] text-green-500 font-bold flex items-center justify-end gap-1">
                                            <CheckCircle2 size={8} /> ENFORCED
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}

function PolicyToggle({ title, description, checked, onChange }: any) {
    return (
        <label className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 hover:border-accent/30 transition-all cursor-pointer group">
            <div className="flex-1 pr-4">
                <div className="text-sm font-bold text-white group-hover:text-accent transition-colors">{title}</div>
                <div className="text-xs text-muted-foreground leading-relaxed mt-1">{description}</div>
            </div>
            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-accent shadow-[0_0_10px_var(--accent)]' : 'bg-white/10'}`}>
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    className="sr-only"
                />
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
            </div>
        </label>
    );
}
