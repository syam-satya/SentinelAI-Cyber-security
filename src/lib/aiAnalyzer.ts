
export interface AIAnalysisResult {
    isSuspicious: boolean;
    probability: number;
    flags: string[];
    explanation: string;
}

const SUSPICIOUS_KEYWORDS = [
    'verify your account',
    'urgent action required',
    'password expiration',
    'unusual login attempt',
    'bank transfer',
    'wire transfer',
    'invoice attached',
    'admin access',
    'security alert'
];

const MANIPULATIVE_PHRASES = [
    'act now',
    'don\'t wait',
    'limited time',
    'immediate attention',
    'click here to verify'
];

export function analyzeContent(text: string): AIAnalysisResult {
    const lowerText = text.toLowerCase();
    const flags: string[] = [];
    let score = 0;

    SUSPICIOUS_KEYWORDS.forEach(keyword => {
        if (lowerText.includes(keyword)) {
            score += 0.2;
            flags.push(`Suspicious keyword: "${keyword}"`);
        }
    });

    MANIPULATIVE_PHRASES.forEach(phrase => {
        if (lowerText.includes(phrase)) {
            score += 0.3;
            flags.push(`Manipulative language: "${phrase}"`);
        }
    });

    // Check for excessive urgency (simulated)
    if ((lowerText.match(/!/g) || []).length > 3) {
        score += 0.15;
        flags.push("Excessive urgency markers");
    }

    const probability = Math.min(0.99, score);

    return {
        isSuspicious: probability > 0.5,
        probability,
        flags,
        explanation: flags.length > 0
            ? `AI detected potential threat indicators: ${flags.join(', ')}`
            : "No significant threat indicators detected."
    };
}
