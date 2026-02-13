import { RiskScore, RiskLevel } from './types';

// Weights
const EMAIL_WEIGHT = 0.25;
const IDENTITY_WEIGHT = 0.20;
const BEHAVIORAL_WEIGHT = 0.30;
const ENDPOINT_WEIGHT = 0.25;
const FALSE_POSITIVE_ADJUSTMENT = -0.15;

/**
 * Calculates the overall risk score based on individual components.
 */
export function calculateRiskScore(
    emailRisk: number,
    identityRisk: number,
    behavioralRisk: number,
    endpointRisk: number,
    falsePositiveCount: number = 0
): RiskScore {
    // Base score calculation
    let score = (emailRisk * EMAIL_WEIGHT) +
        (identityRisk * IDENTITY_WEIGHT) +
        (behavioralRisk * BEHAVIORAL_WEIGHT) +
        (endpointRisk * ENDPOINT_WEIGHT);

    // Apply false positive adjustment (reduces risk posture)
    // The instruction says "Confirm applied weight: falsePositiveWeight = -0.15"
    // We'll multiply the adjustment by the number of FP corrections to reflect "Learning Applied"
    const adjustment = falsePositiveCount * FALSE_POSITIVE_ADJUSTMENT * 10; // Scale for visible impact
    score = Math.max(0, Math.round(score + adjustment));

    let level: RiskLevel = 'Safe';
    if (score >= 80) level = 'Critical';
    else if (score >= 60) level = 'High';
    else if (score >= 30) level = 'Suspicious';

    return {
        score,
        level,
        breakdown: {
            email: emailRisk,
            identity: identityRisk,
            behavioral: behavioralRisk,
            endpoint: endpointRisk
        },
        timestamp: new Date().toISOString()
    };
}

/**
 * Dynamically computes risk score from application state entities.
 */
export function deriveRiskFromState(
    emails: { riskScore: number; status: string }[],
    endpoints: { riskScore: number; status: string }[],
    alerts: { severity: string; status?: string }[],
    falsePositiveCount: number = 0
): RiskScore {
    // 1. Email Risk: Average of active suspicious email scores (un-quarantined)
    const activeEmails = emails.filter(e => e.status !== 'Quarantined');
    const avgEmailRisk = activeEmails.length > 0
        ? activeEmails.reduce((acc, curr) => acc + curr.riskScore, 0) / activeEmails.length
        : 10; // Baseline low risk

    // 2. Endpoint Risk: Average of active endpoint scores (un-isolated)
    const activeEndpoints = endpoints.filter(e => e.status !== 'Isolated');
    const avgEndpointRisk = activeEndpoints.length > 0
        ? activeEndpoints.reduce((acc, curr) => acc + curr.riskScore, 0) / activeEndpoints.length
        : 5;

    // 3. Identity/Behavioral: Inferred from unresolved alerts
    const unresolvedAlerts = alerts.filter(a => a.status !== 'Resolved');
    const criticalCount = unresolvedAlerts.filter(a => a.severity === 'critical').length;
    const highCount = unresolvedAlerts.filter(a => a.severity === 'high').length;

    const identityRisk = Math.min(100, (criticalCount * 25) + (highCount * 10) + 10);
    const behavioralRisk = Math.min(100, (criticalCount * 30) + (highCount * 15) + 15);

    return calculateRiskScore(avgEmailRisk, identityRisk, behavioralRisk, avgEndpointRisk, falsePositiveCount);
}

/**
 * Simulates a small fluctuation in risk scores to mimic live data.
 */
export function simulateRiskFluctuation(currentScore: RiskScore, falsePositiveCount: number = 0): RiskScore {
    // Only fluctuate within +/- 2 points to keep steady baseline unless events happen
    const fluctuate = (val: number) => {
        const delta = (Math.random() - 0.5) * 4;
        return Math.max(0, Math.min(100, Math.round(val + delta)));
    };

    return calculateRiskScore(
        fluctuate(currentScore.breakdown.email),
        fluctuate(currentScore.breakdown.identity),
        fluctuate(currentScore.breakdown.behavioral),
        fluctuate(currentScore.breakdown.endpoint),
        falsePositiveCount
    );
}

export const INITIAL_RISK_STATE: RiskScore = {
    score: 15,
    level: 'Safe',
    breakdown: {
        email: 12,
        identity: 8,
        behavioral: 15,
        endpoint: 5
    },
    timestamp: new Date().toISOString()
};
