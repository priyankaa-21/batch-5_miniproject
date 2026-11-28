let allClaims = [];
let riskAnimationId = 0;
let selectedRiskFilter = "All";
let selectedSort = "riskHigh";

// ================= CLAIM STATUS MANAGEMENT =================

const STATUS_OPTIONS = [
    "Pending",
    "Under Review",
    "Approved",
    "Rejected"
];

function getSavedClaimStatuses() {
    try {
        return JSON.parse(localStorage.getItem("claimStatuses")) || {};
    } catch (error) {
        console.error("Unable to read saved statuses:", error);
        return {};
    }
}

function saveClaimStatuses() {
    const statuses = {};

    allClaims.forEach(claim => {
        statuses[String(claim.id)] = claim.status || "Pending";
    });

    try {
        localStorage.setItem("claimStatuses", JSON.stringify(statuses));
    } catch (error) {
        console.error("Unable to save statuses:", error);
        alert("Status save nahi ho paya.");
    }
}

function getStatusClass(status) {
    return status.toLowerCase().replace(/\s+/g, "-");
}

function renderStatusBadge(status) {
    return `
        <span class="claim-status status-${getStatusClass(status)}">
            ${status}
        </span>
    `;
}

// ================= RISK CALCULATION =================

function calculateRisk(claim) {
    let score = 0;
    const reasons = [];

    if (claim.policyAgeDays < 30) {
        score += 25;
        reasons.push({
            reason: "Recently issued policy",
            points: 25
        });
    }

    if (claim.previousClaims >= 2) {
        score += 20;
        reasons.push({
            reason: "Multiple previous claims",
            points: 20
        });
    }

    if (!claim.documentsComplete) {
        score += 25;
        reasons.push({
            reason: "Incomplete documents",
            points: 25
        });
    }

    if (claim.inconsistentDetails) {
        score += 30;
        reasons.push({
            reason: "Inconsistent claim details",
            points: 30
        });
    }

    if (claim.amount >= 500000) {
        score += 10;
        reasons.push({
            reason: "High claim amount",
            points: 10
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
        score,
        level,
        reasons
    };
}

// ================= LOAD CLAIMS =================

async function loadClaims() {
    try {
        const response = await fetch("data/claims.json");

        if (!response.ok) {
            throw new Error("Unable to load claims.json");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Claims data must be an array.");
        }

        const savedStatuses = getSavedClaimStatuses();

        allClaims = data.map(claim => {
            const result = calculateRisk(claim);

            return {
                ...claim,
                status:
                    savedStatuses[String(claim.id)] ||
                    claim.status ||
                    "Pending",
                riskScore: result.score,
                riskLevel: result.level,
                riskReasons: result.reasons
            };
        });

        renderDashboard(allClaims);
        renderAllClaims();
        renderRiskAnalysis();
        renderTriageQueue();

    } catch (error) {
        console.error("Claims loading error:", error);

        alert(
            "Claims data load nahi hua.\n\n" +
            "Check karo data/claims.json file."
        );
    }
}

// ================= DASHBOARD =================

function renderDashboard(claims = allClaims) {

    document.getElementById("totalClaims").textContent =
        allClaims.length;

    document.getElementById("highRisk").textContent =
        allClaims.filter(c => c.riskLevel === "High").length;

    document.getElementById("mediumRisk").textContent =
        allClaims.filter(c => c.riskLevel === "Medium").length;

    document.getElementById("lowRisk").textContent =
        allClaims.filter(c => c.riskLevel === "Low").length;

    const table = document.getElementById("claimsTable");
    table.innerHTML = "";

    const recentClaims = claims.slice(0, 8);

    if (recentClaims.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-cell">
                    No claims found.
                </td>
            </tr>
        `;
        return;
    }

    recentClaims.forEach(claim => {

        const row = document.createElement("tr");
        row.className = "claim-row";

        row.innerHTML = `
            <td>${claim.id}</td>
            <td>${claim.customer}</td>
            <td>${claim.type}</td>
            <td>₹${claim.amount.toLocaleString("en-IN")}</td>
            <td>${claim.riskScore}/100</td>

            <td>
                <span class="risk-badge ${claim.riskLevel.toLowerCase()}">
                    ${claim.riskLevel}
                </span>
            </td>

            <td>
                ${renderStatusBadge(claim.status)}
            </td>
        `;

        row.addEventListener("click", () => {
            openClaimDetails(claim);
        });

        table.appendChild(row);
    });
}

// ================= ALL CLAIMS =================

function renderAllClaims() {

    const searchInput =
        document.getElementById("allClaimsSearch");

    const table =
        document.getElementById("allClaimsTable");

    const countElement =
        document.getElementById("filteredClaimsCount");

    const searchValue =
        searchInput.value.toLowerCase().trim();

    let filteredClaims = allClaims.filter(claim => {

        const matchesSearch =
            String(claim.id).toLowerCase().includes(searchValue) ||
            String(claim.customer).toLowerCase().includes(searchValue) ||
            String(claim.type).toLowerCase().includes(searchValue);

        const matchesRisk =
            selectedRiskFilter === "All" ||
            claim.riskLevel === selectedRiskFilter;

        return matchesSearch && matchesRisk;
    });

    filteredClaims.sort((a, b) => {

        switch (selectedSort) {

            case "riskHigh":
                return b.riskScore - a.riskScore;

            case "riskLow":
                return a.riskScore - b.riskScore;

            case "amountHigh":
                return b.amount - a.amount;

            case "amountLow":
                return a.amount - b.amount;

            case "nameAZ":
                return a.customer.localeCompare(b.customer);

            default:
                return b.riskScore - a.riskScore;
        }
    });

    countElement.textContent = filteredClaims.length;
    table.innerHTML = "";

    if (filteredClaims.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="8" class="empty-cell">
                    No claims found.
                </td>
            </tr>
        `;

        return;
    }

    filteredClaims.forEach(claim => {

        const row = document.createElement("tr");
        row.className = "claim-row";

        row.innerHTML = `
            <td>${claim.id}</td>
            <td>${claim.customer}</td>
            <td>${claim.type}</td>

            <td>
                ₹${claim.amount.toLocaleString("en-IN")}
            </td>

            <td>
                <strong>${claim.riskScore}/100</strong>
            </td>

            <td>
                <span class="risk-badge ${claim.riskLevel.toLowerCase()}">
                    ${claim.riskLevel}
                </span>
            </td>

            <td>
                <span class="risk-factor-count">
                    ${claim.riskReasons.length} Factors
                </span>
            </td>

            <td>
                ${renderStatusBadge(claim.status)}
            </td>
        `;

        row.addEventListener("click", () => {
            openClaimDetails(claim);
        });

        table.appendChild(row);
    });
}

// ================= RISK ANALYSIS =================

function renderRiskAnalysis() {

    const total = allClaims.length;

    const highClaims = allClaims.filter(
        claim => claim.riskLevel === "High"
    );

    const mediumClaims = allClaims.filter(
        claim => claim.riskLevel === "Medium"
    );

    const lowClaims = allClaims.filter(
        claim => claim.riskLevel === "Low"
    );

    const totalScore = allClaims.reduce(
        (sum, claim) => sum + claim.riskScore,
        0
    );

    const totalAmount = allClaims.reduce(
        (sum, claim) => sum + claim.amount,
        0
    );

    const averageScore = total > 0
        ? Math.round(totalScore / total)
        : 0;

    document.getElementById("analysisTotalClaims").textContent =
        total;

    document.getElementById("averageRiskScore").textContent =
        averageScore + "/100";

    document.getElementById("analysisHighRisk").textContent =
        highClaims.length;

    document.getElementById("totalClaimAmount").textContent =
        "₹" + totalAmount.toLocaleString("en-IN");

    function updateDistribution(count, textId, barId) {

        const percentage = total > 0
            ? Math.round((count / total) * 100)
            : 0;

        document.getElementById(textId).textContent =
            `${count} (${percentage}%)`;

        document.getElementById(barId).style.width =
            percentage + "%";
    }

    updateDistribution(
        highClaims.length,
        "highRiskDistribution",
        "highRiskBar"
    );

    updateDistribution(
        mediumClaims.length,
        "mediumRiskDistribution",
        "mediumRiskBar"
    );

    updateDistribution(
        lowClaims.length,
        "lowRiskDistribution",
        "lowRiskBar"
    );

    const factorCounts = {};

    allClaims.forEach(claim => {

        claim.riskReasons.forEach(reason => {

            factorCounts[reason.reason] =
                (factorCounts[reason.reason] || 0) + 1;

        });
    });

    const sortedFactors = Object.entries(factorCounts)
        .sort((a, b) => b[1] - a[1]);

    const factorsContainer =
        document.getElementById("commonRiskFactors");

    factorsContainer.innerHTML = "";

    if (sortedFactors.length === 0) {

        factorsContainer.innerHTML = `
            <p class="no-risk-message">
                No risk factors detected.
            </p>
        `;

        return;
    }

    sortedFactors.forEach(([reason, count]) => {

        const item = document.createElement("div");
        item.className = "common-factor-item";

        item.innerHTML = `
            <span class="common-factor-name">
                ${reason}
            </span>

            <span class="common-factor-count">
                ${count} Claims
            </span>
        `;

        factorsContainer.appendChild(item);
    });
}

// ================= TRIAGE QUEUE =================

function getPriority(claim) {

    if (claim.riskLevel === "High") {
        return {
            label: "Urgent Review",
            priority: 1
        };
    }

    if (claim.riskLevel === "Medium") {
        return {
            label: "Review Required",
            priority: 2
        };
    }

    return {
        label: "Normal Processing",
        priority: 3
    };
}

function renderTriageQueue() {

    const triageList =
        document.getElementById("triageList");

    const urgentClaims = allClaims.filter(
        claim => claim.riskLevel === "High"
    );

    const reviewClaims = allClaims.filter(
        claim => claim.riskLevel === "Medium"
    );

    const normalClaims = allClaims.filter(
        claim => claim.riskLevel === "Low"
    );

    document.getElementById("urgentCount").textContent =
        urgentClaims.length;

    document.getElementById("reviewCount").textContent =
        reviewClaims.length;

    document.getElementById("normalCount").textContent =
        normalClaims.length;

    const sortedClaims = [...allClaims].sort((a, b) => {

        const priorityA = getPriority(a).priority;
        const priorityB = getPriority(b).priority;

        if (priorityA !== priorityB) {
            return priorityA - priorityB;
        }

        return b.riskScore - a.riskScore;
    });

    triageList.innerHTML = "";

    if (sortedClaims.length === 0) {

        triageList.innerHTML = `
            <p class="empty-queue">
                No claims available in the triage queue.
            </p>
        `;

        return;
    }

    sortedClaims.forEach((claim, index) => {

        const priority = getPriority(claim);

        const card = document.createElement("div");
        card.className = "triage-card";

        card.innerHTML = `
            <div class="triage-card-left">

                <span class="priority-number">
                    #${index + 1}
                </span>

                <div class="triage-claim-info">

                    <h3>
                        ${claim.id} - ${claim.customer}
                    </h3>

                    <p>${claim.type} Insurance</p>

                    <strong>
                        ₹${claim.amount.toLocaleString("en-IN")}
                    </strong>

                </div>
            </div>

            <div class="triage-card-right">

                <span class="risk-badge ${claim.riskLevel.toLowerCase()}">
                    ${claim.riskLevel}
                </span>

                <strong class="triage-score">
                    ${claim.riskScore}/100
                </strong>

                <span class="priority-label">
                    ${priority.label}
                </span>

            </div>
        `;

        card.addEventListener("click", () => {
            openClaimDetails(claim);
        });

        triageList.appendChild(card);
    });
}

// ================= SIDEBAR NAVIGATION =================

function showView(view) {

    const sections = [
        "dashboardWelcome",
        "dashboardStats",
        "dashboardClaims",
        "allClaimsSection",
        "riskAnalysisSection",
        "triageSection"
    ];

    sections.forEach(id => {
        document.getElementById(id).style.display = "none";
    });

    if (view === "dashboard") {

        document.getElementById("dashboardWelcome").style.display = "block";
        document.getElementById("dashboardStats").style.display = "grid";
        document.getElementById("dashboardClaims").style.display = "block";

    }

    else if (view === "allClaims") {

        document.getElementById("allClaimsSection").style.display = "block";
        renderAllClaims();

    }

    else if (view === "riskAnalysis") {

        document.getElementById("riskAnalysisSection").style.display = "block";
        renderRiskAnalysis();

    }

    else if (view === "triage") {

        document.getElementById("triageSection").style.display = "block";
        renderTriageQueue();

    }

    document.querySelectorAll(".sidebar nav a").forEach(link => {

        link.classList.remove("active");

        if (link.dataset.view === view) {
            link.classList.add("active");
        }
    });
}

// ================= ANIMATED RISK SCORE =================

function animateRiskScore(claim) {

    const currentAnimation = ++riskAnimationId;

    const scoreElement =
        document.getElementById("animatedRiskScore");

    const barElement =
        document.getElementById("animatedRiskBar");

    const levelElement =
        document.getElementById("animatedRiskLevel");

    let currentScore = 0;
    let factorIndex = 0;

    scoreElement.textContent = "0";
    barElement.style.width = "0%";

    function updateRiskLevel(score) {

        if (score >= 60) {

            levelElement.textContent = "High Risk";
            levelElement.className = "risk-badge high";

            barElement.style.background = "#ef4444";
            scoreElement.style.color = "#ef4444";

        } else if (score >= 30) {

            levelElement.textContent = "Medium Risk";
            levelElement.className = "risk-badge medium";

            barElement.style.background = "#f59e0b";
            scoreElement.style.color = "#f59e0b";

        } else {

            levelElement.textContent = "Low Risk";
            levelElement.className = "risk-badge low";

            barElement.style.background = "#22c55e";
            scoreElement.style.color = "#22c55e";
        }
    }

    const reasons = claim.riskReasons;

    function animateNextFactor() {

        if (currentAnimation !== riskAnimationId) return;

        if (factorIndex >= reasons.length) {

            scoreElement.textContent = claim.riskScore;
            barElement.style.width = claim.riskScore + "%";

            updateRiskLevel(claim.riskScore);

            return;
        }

        const reason = reasons[factorIndex];

        const targetScore = Math.min(
            currentScore + reason.points,
            100
        );

        const breakdownItem = document.getElementById(
            `riskFactor${factorIndex}`
        );

        if (breakdownItem) {
            breakdownItem.classList.add("active-factor");
        }

        let startTime = null;
        const duration = 800;

        function animateFrame(timestamp) {

            if (currentAnimation !== riskAnimationId) return;

            if (!startTime) startTime = timestamp;

            const progress = Math.min(
                (timestamp - startTime) / duration,
                1
            );

            const easedProgress =
                1 - Math.pow(1 - progress, 3);

            const animatedScore = Math.round(
                currentScore +
                (targetScore - currentScore) * easedProgress
            );

            scoreElement.textContent = animatedScore;
            barElement.style.width = animatedScore + "%";

            updateRiskLevel(animatedScore);

            if (progress < 1) {

                requestAnimationFrame(animateFrame);

            } else {

                currentScore = targetScore;
                factorIndex++;

                setTimeout(() => {

                    if (currentAnimation === riskAnimationId) {
                        animateNextFactor();
                    }

                }, 300);
            }
        }

        requestAnimationFrame(animateFrame);
    }

    if (reasons.length === 0) {

        scoreElement.textContent = claim.riskScore;
        barElement.style.width = claim.riskScore + "%";

        updateRiskLevel(claim.riskScore);

        return;
    }

    animateNextFactor();
}

// ================= CLAIM DETAILS MODAL =================

function openClaimDetails(claim) {

    const modal =
        document.getElementById("claimModal");

    const details =
        document.getElementById("claimDetails");

    const breakdown =
        document.getElementById("riskBreakdown");

    details.innerHTML = `

        <div class="detail-grid">

            <div class="detail-item">
                <small>Claim ID</small>
                <strong>${claim.id}</strong>
            </div>

            <div class="detail-item">
                <small>Claimant</small>
                <strong>${claim.customer}</strong>
            </div>

            <div class="detail-item">
                <small>Insurance Type</small>
                <strong>${claim.type}</strong>
            </div>

            <div class="detail-item">
                <small>Claim Amount</small>
                <strong>
                    ₹${claim.amount.toLocaleString("en-IN")}
                </strong>
            </div>

            <div class="detail-item">
                <small>Policy Age</small>
                <strong>${claim.policyAgeDays} days</strong>
            </div>

            <div class="detail-item">
                <small>Previous Claims</small>
                <strong>${claim.previousClaims}</strong>
            </div>

            <div class="detail-item">
                <small>Documents Complete</small>
                <strong>
                    ${claim.documentsComplete ? "Yes" : "No"}
                </strong>
            </div>

            <div class="detail-item">
                <small>Inconsistent Details</small>
                <strong>
                    ${claim.inconsistentDetails ? "Yes" : "No"}
                </strong>
            </div>

        </div>

        <div class="status-control">

            <label for="claimStatusSelect">
                Update Claim Status
            </label>

            <select id="claimStatusSelect" class="status-select">

                ${STATUS_OPTIONS.map(status => `
                    <option value="${status}"
                        ${claim.status === status ? "selected" : ""}>
                        ${status}
                    </option>
                `).join("")}

            </select>

            <p class="current-status-text">
                Current status:
                ${renderStatusBadge(claim.status)}
            </p>

        </div>

        <div class="animated-risk-card">

            <h3>Animated Risk Analysis</h3>

            <div class="animated-score-container">
                <span id="animatedRiskScore">0</span>
                <span class="score-total">/100</span>
            </div>

            <div class="risk-progress-track">
                <div id="animatedRiskBar" class="risk-progress-bar"></div>
            </div>

            <span id="animatedRiskLevel" class="risk-badge low">
                Low Risk
            </span>

        </div>
    `;

    document.getElementById("claimStatusSelect")
        .addEventListener("change", function() {
            updateClaimStatus(claim.id, this.value);
        });

    if (claim.riskReasons.length === 0) {

        breakdown.innerHTML = `
            <h3>Risk Factor Breakdown</h3>

            <p class="no-risk-message">
                No risk factors detected for this claim.
            </p>
        `;

    } else {

        breakdown.innerHTML = `
            <h3>Risk Factor Breakdown</h3>

            ${claim.riskReasons.map((reason, index) => `

                <div class="breakdown-item animated-factor"
                     id="riskFactor${index}">

                    <span>${reason.reason}</span>

                    <span class="score-positive">
                        +${reason.points} points
                    </span>

                </div>

            `).join("")}
        `;
    }

    modal.classList.add("show");

    animateRiskScore(claim);
}

// ================= UPDATE CLAIM STATUS =================

function updateClaimStatus(claimId, newStatus) {

    if (!STATUS_OPTIONS.includes(newStatus)) {
        return;
    }

    const claim = allClaims.find(
        item => String(item.id) === String(claimId)
    );

    if (!claim) {
        return;
    }

    claim.status = newStatus;

    saveClaimStatuses();

    const dashboardSearch =
        document.getElementById("searchInput");

    const searchValue = dashboardSearch
        ? dashboardSearch.value.toLowerCase().trim()
        : "";

    const dashboardClaims = allClaims.filter(item =>

        String(item.id).toLowerCase().includes(searchValue) ||
        String(item.customer).toLowerCase().includes(searchValue) ||
        String(item.type).toLowerCase().includes(searchValue)

    );

    renderDashboard(dashboardClaims);
    renderAllClaims();
    renderRiskAnalysis();
    renderTriageQueue();

    const currentStatusText =
        document.querySelector(".current-status-text");

    if (currentStatusText) {

        currentStatusText.innerHTML =
            `Current status: ${renderStatusBadge(newStatus)}`;
    }
}

// ================= MODAL CLOSE =================

document.getElementById("closeModal")
    .addEventListener("click", () => {

        riskAnimationId++;

        document.getElementById("claimModal")
            .classList.remove("show");

    });

document.getElementById("claimModal")
    .addEventListener("click", event => {

        if (event.target.id === "claimModal") {

            riskAnimationId++;

            event.target.classList.remove("show");
        }
    });

// ================= DASHBOARD SEARCH =================

document.getElementById("searchInput")
    .addEventListener("input", function() {

        const searchValue =
            this.value.toLowerCase().trim();

        const filteredClaims = allClaims.filter(claim =>

            String(claim.id).toLowerCase().includes(searchValue) ||
            String(claim.customer).toLowerCase().includes(searchValue) ||
            String(claim.type).toLowerCase().includes(searchValue)

        );

        renderDashboard(filteredClaims);
    });

// ================= ALL CLAIMS SEARCH =================

document.getElementById("allClaimsSearch")
    .addEventListener("input", () => {

        renderAllClaims();

    });

// ================= RISK FILTERS =================

document.querySelectorAll(".filter-btn")
    .forEach(button => {

        button.addEventListener("click", () => {

            selectedRiskFilter = button.dataset.risk;

            document.querySelectorAll(".filter-btn")
                .forEach(btn => {
                    btn.classList.remove("active");
                });

            button.classList.add("active");

            renderAllClaims();
        });
    });

// ================= CLAIM SORTING =================

document.getElementById("claimsSort")
    .addEventListener("change", function() {

        selectedSort = this.value;

        renderAllClaims();
    });

// ================= SIDEBAR LINKS =================

document.querySelectorAll(".sidebar nav a")
    .forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            showView(link.dataset.view);
        });
    });

// ================= CSV EXPORT =================

function exportClaimsToCSV() {

    const searchValue = document
        .getElementById("allClaimsSearch")
        .value.toLowerCase()
        .trim();

    let claimsToExport = allClaims.filter(claim => {

        const matchesSearch =
            String(claim.id).toLowerCase().includes(searchValue) ||
            String(claim.customer).toLowerCase().includes(searchValue) ||
            String(claim.type).toLowerCase().includes(searchValue);

        const matchesRisk =
            selectedRiskFilter === "All" ||
            claim.riskLevel === selectedRiskFilter;

        return matchesSearch && matchesRisk;
    });

    claimsToExport.sort((a, b) => {

        switch (selectedSort) {

            case "riskHigh":
                return b.riskScore - a.riskScore;

            case "riskLow":
                return a.riskScore - b.riskScore;

            case "amountHigh":
                return b.amount - a.amount;

            case "amountLow":
                return a.amount - b.amount;

            case "nameAZ":
                return a.customer.localeCompare(b.customer);

            default:
                return b.riskScore - a.riskScore;
        }
    });

    if (claimsToExport.length === 0) {

        alert("No claims available to export.");

        return;
    }

    const headers = [
        "Claim ID",
        "Customer",
        "Insurance Type",
        "Claim Amount",
        "Risk Score",
        "Risk Level",
        "Risk Factors",
        "Claim Status"
    ];

    const rows = claimsToExport.map(claim => [

        claim.id,
        claim.customer,
        claim.type,
        claim.amount,
        claim.riskScore,
        claim.riskLevel,
        claim.riskReasons.map(reason => reason.reason).join("; "),
        claim.status || "Pending"

    ]);

    const csvContent = [
        headers,
        ...rows

    ].map(row =>

        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")

    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "insurance_claims_report.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

document.getElementById("exportClaimsBtn")
    .addEventListener("click", exportClaimsToCSV);

// ================= START APP =================

loadClaims();