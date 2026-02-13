import { ThreatAlert } from './types';

const THREAT_TYPES = [
    { source: 'Email', message: 'Phishing attempt detected' as const, severity: 'high' as const },
    { source: 'Identity', message: 'Abnormal login location' as const, severity: 'medium' as const },
    { source: 'Behavioral', message: 'Mass file deletion detected' as const, severity: 'critical' as const },
    { source: 'Endpoint', message: 'Unsigned process execution' as const, severity: 'high' as const },
    { source: 'Email', message: 'Suspicious attachment blocked' as const, severity: 'medium' as const },
    { source: 'Identity', message: 'Multiple failed login attempts' as const, severity: 'low' as const },
];

export function generateRandomAlert(): ThreatAlert {
    const template = THREAT_TYPES[Math.floor(Math.random() * THREAT_TYPES.length)];

    return {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        source: template.source as any,
        message: template.message,
        severity: template.severity,
        details: 'Automated simulation event'
    };
}
