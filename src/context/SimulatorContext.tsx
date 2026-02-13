import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import {
    ThreatAlert,
    SimulatorState,
    Email,
    Endpoint,
    UserEntity,
    SimulationConfig,
    FalsePositive
} from '../lib/types';
import {
    INITIAL_RISK_STATE,
    simulateRiskFluctuation,
    deriveRiskFromState
} from '../lib/riskEngine';
import { generateRandomAlert } from '../lib/simulator';
import { analyzeContent } from '../lib/aiAnalyzer';
import { analyzeUrl } from '../lib/urlScanner';

const INITIAL_EMAILS: Email[] = [
    { id: 'e1', sender: 'ceo@partner.com', subject: 'Urgent Wire Transfer', riskScore: 85, status: 'Suspicious', timestamp: new Date().toISOString() },
    { id: 'e2', sender: 'support@cloud.net', subject: 'Account Verification', riskScore: 60, status: 'Suspicious', timestamp: new Date().toISOString() },
    { id: 'e3', sender: 'newsletter@tech.io', subject: 'Platform Update', riskScore: 10, status: 'Safe', timestamp: new Date().toISOString() },
];

const INITIAL_ENDPOINTS: Endpoint[] = [
    { id: 'ep1', name: 'Workstation-A', os: 'Windows 11', ip: '192.168.1.104', status: 'Healthy', riskScore: 15, lastActive: 'Now' },
    { id: 'ep2', name: 'Server-DB-01', os: 'Linux', ip: '10.0.0.5', status: 'Healthy', riskScore: 50, lastActive: '5m ago' },
    { id: 'ep3', name: 'Laptop-Remote', os: 'macOS', ip: '192.168.4.22', status: 'Infected', riskScore: 90, lastActive: '1m ago' },
];

const INITIAL_USER: UserEntity = {
    id: 'current-user',
    name: 'Head of Security',
    role: 'Admin',
    riskScore: 0,
    status: 'Active'
};

const INITIAL_CONFIG: SimulationConfig = {
    phishingIntensity: 'Medium',
    attackFrequency: 30,
    autoResponse: {
        autoMFA: false,
        autoIsolate: false,
        autoQuarantine: false
    }
};

interface PhishingInput {
    sender: string;
    subject: string;
    body: string;
    hasUrl: boolean;
}

interface SimulatorContextType {
    state: SimulatorState;
    addAlert: (alert: ThreatAlert) => void;
    markAsFalsePositive: (alertId: string, analyst: string, reason: string) => void;
    resetSimulation: () => void;
    toggleSimulation: () => void;
    quarantineEmail: (id: string) => void;
    lockAccount: (id: string) => void;
    triggerMFA: (userId: string) => void;
    isolateEndpoint: (id: string) => void;
    analyzePhishing: (input: PhishingInput) => void;
    scanUrl: (url: string) => void;
    updateConfig: (config: Partial<SimulationConfig>) => void;
}

const SimulatorContext = createContext<SimulatorContextType | undefined>(undefined);

export function SimulatorProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<SimulatorState>({
        riskScore: INITIAL_RISK_STATE,
        history: [INITIAL_RISK_STATE],
        alerts: [],
        emails: INITIAL_EMAILS,
        mfaLogs: [],
        endpoints: INITIAL_ENDPOINTS,
        isRunning: true,
        activeView: 'dashboard',
        user: INITIAL_USER,
        config: INITIAL_CONFIG,
        scanResults: [],
        falsePositives: []
    });

    useEffect(() => {
        setState(prev => {
            const newScore = deriveRiskFromState(prev.emails, prev.endpoints, prev.alerts, prev.falsePositives.length);
            return {
                ...prev,
                riskScore: newScore,
                history: [...prev.history, newScore].slice(-20)
            };
        });
    }, [state.emails, state.endpoints, state.alerts.length, state.falsePositives.length]);

    const addAlert = useCallback((alert: ThreatAlert) => {
        setState(prev => ({
            ...prev,
            alerts: [alert, ...prev.alerts].slice(0, 50)
        }));
    }, []);

    const markAsFalsePositive = useCallback((alertId: string, analyst: string, reason: string) => {
        setState(prev => {
            const alert = prev.alerts.find(a => a.id === alertId);
            if (!alert) return prev;

            const fpEntry: FalsePositive = {
                ...alert,
                status: 'Resolved',
                analyst,
                reason,
                resolvedAt: new Date().toISOString()
            };

            return {
                ...prev,
                alerts: prev.alerts.filter(a => a.id !== alertId),
                falsePositives: [fpEntry, ...prev.falsePositives]
            };
        });
    }, []);

    const resetSimulation = useCallback(() => {
        setState({
            riskScore: INITIAL_RISK_STATE,
            history: [INITIAL_RISK_STATE],
            alerts: [],
            emails: INITIAL_EMAILS,
            mfaLogs: [],
            endpoints: INITIAL_ENDPOINTS,
            isRunning: true,
            activeView: 'dashboard',
            user: INITIAL_USER,
            config: INITIAL_CONFIG,
            scanResults: [],
            falsePositives: []
        });
    }, []);

    const toggleSimulation = useCallback(() => {
        setState(prev => ({ ...prev, isRunning: !prev.isRunning }));
    }, []);

    const quarantineEmail = useCallback((id: string) => {
        setState(prev => ({
            ...prev,
            emails: prev.emails.map(e => e.id === id ? { ...e, status: 'Quarantined', riskScore: 0 } : e)
        }));
    }, []);

    const isolateEndpoint = useCallback((id: string) => {
        setState(prev => ({
            ...prev,
            endpoints: prev.endpoints.map(ep => ep.id === id ? { ...ep, status: 'Isolated', riskScore: 0 } : ep)
        }));
    }, []);

    const lockAccount = useCallback((id: string) => {
        setState(prev => ({
            ...prev,
            alerts: prev.alerts.map(a => a.id === id ? { ...a, status: 'Resolved' } : a)
        }));
    }, []);

    const triggerMFA = useCallback((userId: string) => {
        setState(prev => ({
            ...prev,
            mfaLogs: [{
                id: crypto.randomUUID(),
                userId,
                timestamp: new Date().toISOString(),
                method: 'Push',
                status: 'Pending',
                location: 'New York, US'
            }, ...prev.mfaLogs]
        }));
    }, []);

    const analyzePhishing = useCallback(({ sender, subject, body, hasUrl }: PhishingInput) => {
        const analysis = analyzeContent(body + ' ' + subject);
        let finalProbability = analysis.probability;
        if (state.config.phishingIntensity === 'High') finalProbability = Math.min(0.99, finalProbability + 0.2);
        if (hasUrl) finalProbability = Math.min(0.99, finalProbability + 0.3);

        const isSuspicious = finalProbability > 0.4;

        setState(prev => {
            const shouldQuarantine = isSuspicious && prev.config.autoResponse.autoQuarantine;
            const newEmail: Email = {
                id: `sim-${Date.now()}`,
                sender: sender || 'attacker@threat.net',
                subject: subject || 'Security Alert',
                riskScore: Math.floor(finalProbability * 100),
                status: shouldQuarantine ? 'Quarantined' : (isSuspicious ? 'Suspicious' : 'Safe'),
                timestamp: new Date().toISOString(),
                aiAnalysis: analysis.explanation
            };

            if (isSuspicious) {
                addAlert({
                    id: crypto.randomUUID(),
                    timestamp: new Date().toISOString(),
                    severity: finalProbability > 0.8 ? 'critical' : 'high',
                    source: 'Email',
                    message: `Simulation: ${subject}`,
                    details: `Source: ${sender}. AI Verdict: ${analysis.explanation}`,
                    status: 'Active'
                });
            }

            return {
                ...prev,
                emails: [newEmail, ...prev.emails]
            };
        });
    }, [state.config.phishingIntensity, addAlert]);

    const scanUrl = useCallback((url: string) => {
        const { riskScore, indicators } = analyzeUrl(url);
        const isMalicious = riskScore >= 70;

        setState(prev => ({
            ...prev,
            scanResults: [{
                url,
                verdict: isMalicious ? 'Malicious' : (riskScore >= 40 ? 'Suspicious' : 'Safe'),
                score: riskScore,
                indicators,
                explanation: isMalicious ? 'Malicious indicators detected.' : 'No threats found.',
                timestamp: new Date().toISOString()
            }, ...prev.scanResults]
        }));
    }, []);

    const updateConfig = useCallback((configUpdate: Partial<SimulationConfig>) => {
        setState(prev => ({
            ...prev,
            config: { ...prev.config, ...configUpdate }
        }));
    }, []);

    useEffect(() => {
        if (!state.isRunning) return;
        const interval = setInterval(() => {
            setState(prev => {
                const fluctuated = simulateRiskFluctuation(prev.riskScore, prev.falsePositives.length);
                let newAlerts = prev.alerts;
                if (Math.random() < (prev.config.attackFrequency / 500)) {
                    newAlerts = [generateRandomAlert(), ...prev.alerts].slice(0, 50);
                }
                return {
                    ...prev,
                    riskScore: fluctuated,
                    history: [...prev.history, fluctuated].slice(-20),
                    alerts: newAlerts
                };
            });
        }, 3000);
        return () => clearInterval(interval);
    }, [state.isRunning]);

    return (
        <SimulatorContext.Provider value={{
            state,
            addAlert,
            markAsFalsePositive,
            resetSimulation,
            toggleSimulation,
            quarantineEmail,
            lockAccount,
            triggerMFA,
            isolateEndpoint,
            analyzePhishing,
            scanUrl,
            updateConfig
        }}>
            {children}
        </SimulatorContext.Provider>
    );
}

export function useSimulator() {
    const context = useContext(SimulatorContext);
    if (context === undefined) {
        throw new Error('useSimulator must be used within a SimulatorProvider');
    }
    return context;
}
