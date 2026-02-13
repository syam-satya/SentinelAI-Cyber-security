export type RiskLevel = 'Safe' | 'Suspicious' | 'High' | 'Critical';

export interface RiskScore {
    score: number; // 0-100
    level: RiskLevel;
    breakdown: {
        email: number;
        identity: number;
        behavioral: number;
        endpoint: number;
    };
    timestamp: string;
}

export interface ThreatAlert {
    id: string;
    timestamp: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    source: 'Email' | 'Identity' | 'Behavioral' | 'Endpoint';
    message: string;
    details?: string;
    status?: 'Active' | 'Resolved';
}

export interface FalsePositive extends ThreatAlert {
    analyst: string;
    reason: string;
    resolvedAt: string;
}

export interface Email {
    id: string;
    sender: string;
    subject: string;
    timestamp: string;
    riskScore: number;
    status: 'Safe' | 'Suspicious' | 'Quarantined';
    aiAnalysis?: string;
}

export interface MFALog {
    id: string;
    userId: string;
    timestamp: string;
    method: 'SMS' | 'Authenticator' | 'Push' | 'EmailOTP';
    status: 'Success' | 'Failed' | 'Pending';
    location: string;
}

export interface Endpoint {
    id: string;
    name: string;
    os: string;
    ip: string;
    status: 'Healthy' | 'Infected' | 'Isolated';
    lastActive: string;
    riskScore: number;
}

export interface UserEntity {
    id: string;
    name: string;
    role: 'User' | 'Admin' | 'Executive';
    riskScore: number;
    status: 'Active' | 'Locked' | 'Review';
    email?: string;
    password?: string;
    mfaEnabled?: boolean;
}

export interface SimulationConfig {
    phishingIntensity: 'Low' | 'Medium' | 'High';
    attackFrequency: number;
    autoResponse: {
        autoMFA: boolean;
        autoIsolate: boolean;
        autoQuarantine: boolean;
    };
}

export interface ScanResult {
    url: string;
    verdict: 'Safe' | 'Malicious' | 'Suspicious';
    score: number;
    indicators: string[];
    explanation: string;
    timestamp: string;
}

export interface SimulatorState {
    riskScore: RiskScore;
    history: RiskScore[];
    alerts: ThreatAlert[];
    emails: Email[];
    mfaLogs: MFALog[];
    endpoints: Endpoint[];
    isRunning: boolean;
    activeView: 'dashboard' | 'email' | 'identity' | 'endpoint' | 'settings' | 'false-positives';
    user: UserEntity | null;
    config: SimulationConfig;
    scanResults: ScanResult[];
    falsePositives: FalsePositive[];
}
