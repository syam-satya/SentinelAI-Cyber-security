export const analyzeUrl = (url: string): { riskScore: number; indicators: string[] } => {
    let riskScore = 0;
    const indicators: string[] = [];
    const lowerUrl = url.toLowerCase();

    // 1. Structure Checks
    if (!lowerUrl.startsWith('https://')) {
        riskScore += 30;
        indicators.push('Insecure Protocol (HTTP)');
    }
    if (url.length > 75) {
        riskScore += 15;
        indicators.push('Unusually Long URL');
    }
    if (lowerUrl.includes('@')) { // Obfuscation
        riskScore += 25;
        indicators.push('Obfuscated Credentials');
    }

    // 2. TLD Checks
    const tldMatch = lowerUrl.match(/\.[a-z]{2,}(\/|$)/);
    if (tldMatch) {
        const suspiciousTLDs = ['.xyz', '.site', '.live', '.top', '.club', '.info', '.tk', '.cn'];
        if (suspiciousTLDs.some(tld => lowerUrl.includes(tld))) {
            riskScore += 20;
            indicators.push('Suspicious TLD');
        }
    }

    // 3. Keyword Checks
    const suspiciousKeywords = ['login', 'verify', 'secure', 'account', 'update', 'billing', 'signin', 'confirm'];
    if (suspiciousKeywords.some(kw => lowerUrl.includes(kw))) {
        riskScore += 25;
        indicators.push('Deceptive Keywords');
    }

    // 4. IP Check
    if (/^http(s)?:\/\/(\d{1,3}\.){3}\d{1,3}/.test(lowerUrl)) {
        riskScore += 40;
        indicators.push('Direct IP Access');
    }

    return { riskScore: Math.min(100, riskScore), indicators };
};
