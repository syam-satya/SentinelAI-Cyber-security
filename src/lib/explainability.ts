export interface SystemExplanation {
    technical: string;
    summary: string;
}

export function generateExplanation(
    eventType: 'Login' | 'File' | 'Network' | 'Admin',
    details: Record<string, string>,
    riskScore: number
): SystemExplanation {

    const severity = riskScore > 80 ? 'CRITICAL' : riskScore > 60 ? 'HIGH' : 'SUSPICIOUS';

    let technical = '';
    let summary = '';

    switch (eventType) {
        case 'Login':
            technical = `[${severity}] Auth event detected from IP ${details.ip} at ${details.time} (Geo: ${details.geo}). Anomaly score: ${riskScore}. Flags: ${details.flags || 'None'}.`;

            if (riskScore > 60) {
                summary = `Unusual login attempt from ${details.geo}. This location is not in the user's typical access profile, indicating potential account compromise.`;
            } else {
                summary = `Standard login activity from ${details.geo}. Matches recent behavior patterns.`;
            }
            break;

        case 'File':
            technical = `[${severity}] File access: ${details.filename} by ${details.user}. Entropy: ${details.entropy}. Perms: ${details.perms}.`;
            if (riskScore > 70) {
                summary = `High-risk file access detected. User accessed sensitive data outside normal working hours or role permissions.`;
            } else {
                summary = `Routine file operation within expected parameters.`;
            }
            break;

        case 'Admin':
            technical = `[${severity}] Privilege escalation event: ${details.action} by ${details.user}. Context: ${details.context}.`;
            if (riskScore > 80) {
                summary = `Critical administrative action detected without prior approval ticket. Potential insider threat or compromised admin credentials.`;
            } else {
                summary = `Administrative action logged.`;
            }
            break;

        default:
            technical = `[${severity}] Event: ${eventType}. Details: ${JSON.stringify(details)}`;
            summary = `System logged a ${eventType} event with risk score ${riskScore}.`;
    }

    return { technical, summary };
}
