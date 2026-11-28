
function calculateRisk(claim) {
    let score = 0;
    let reasons = [];

    if (claim.amount > 200000) {
        score += 25;
        reasons.push({
            reason: "High claim amount",
            points: 25
        });
    }

    if (claim.policyAgeDays < 30) {
        score += 20;
        reasons.push({
            reason: "Policy recently activated",
            points: 20
        });
    }

    if (claim.previousClaims >= 3) {
        score += 15;
        reasons.push({
            reason: "Multiple previous claims",
            points: 15
        });
    }

    if (!claim.documentsComplete) {
        score += 10;
        reasons.push({
            reason: "Missing documents",
            points: 10
        });
    }

    if (claim.inconsistentDetails) {
        score += 15;
        reasons.push({
            reason: "Inconsistent incident details",
            points: 15
        });
    }

    score = Math.min(score, 100);

    let level;

    if (score >= 60) {
        level = "High";
    } else if (score >= 30) {
        level = "Medium";
    } else {
        level = "Low";
    }

    return {
        score: score,
        level: level,
        reasons: reasons
    };
}
