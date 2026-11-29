# ClaimGuard – Insurance Claim Risk Analysis Dashboard

ClaimGuard is a web-based dashboard designed to analyze insurance claims and identify potentially suspicious or high-risk claims using a rule-based risk scoring system. It helps organize claims, understand risk factors, and prioritize claims for further review.

## Live Demo

🚀 https://batch-5-miniproject.onrender.com/

## Project Overview

The main objective of ClaimGuard is to simplify insurance claim monitoring by analyzing different claim details and assigning a risk score to each claim.

Based on predefined rules, claims are categorized into Low, Medium, or High risk. The dashboard provides an overview of claims, detailed risk analysis, and a triage queue to help prioritize claim reviews.

## Features

- **Dashboard:** Overview of total claims, high-risk, medium-risk, and low-risk claims.
- **All Claims:** View, search, filter, sort, and explore insurance claim records.
- **Risk Analysis:** Analyze risk scores, claim amounts, risk distribution, and common risk factors.
- **Triage Queue:** Prioritize claims into urgent review, review required, and normal processing.
- **Risk Scoring System:** Automatically calculate risk scores based on predefined rules.
- **Claim Details:** View detailed information about individual claims, including risk factors and claim status.
- **CSV Export:** Export claim records into a CSV report.
- **Interactive Interface:** Sidebar navigation, search, filters, sorting, and claim detail modal.
- **Risk Score Animation:** Animated risk score visualization when viewing claim details.

## Risk Assessment Logic

ClaimGuard uses a rule-based scoring system to evaluate insurance claims.

| Risk Factor | Condition | Score |
|---|---|---:|
| High Claim Amount | Claim amount greater than ₹2,00,000 | +25 |
| Recently Activated Policy | Policy age less than 30 days | +20 |
| Multiple Previous Claims | 3 or more previous claims | +15 |
| Missing Documents | Required documents are incomplete | +10 |
| Inconsistent Details | Incident details are inconsistent | +15 |

The total risk score is capped at 100.

### Risk Categories

| Risk Score | Category |
|---|---|
| 60–100 | High Risk |
| 30–59 | Medium Risk |
| 0–29 | Low Risk |

Risk scores help determine which claims should receive priority during review.

## Triage Queue

Claims are organized into three processing categories:

- **Urgent Review:** High-risk claims requiring priority attention.
- **Review Required:** Medium-risk claims requiring further verification.
- **Normal Processing:** Low-risk claims that can proceed through normal processing.

Claims are prioritized based on their risk level and risk score.

## Technology Stack

- **HTML5** – Structure of the web application.
- **CSS3** – Styling, layout, dashboard design, and responsive interface.
- **JavaScript** – Application logic, navigation, calculations, filtering, sorting, and interactions.
- **JSON** – Stores the sample insurance claim dataset.
- **Git & GitHub** – Version control and project collaboration.
- **Render** – Deployment and hosting of the live application.

## Project Structure

```text
ClaimGuard/
│
├── index.html
├── app.js
│
├── css/
│   └── style.css
│
├── data/
│   └── claims.json
│
└── README.md
```

## How It Works

1. The application loads claim records from the JSON dataset.
2. Each claim is evaluated using predefined risk assessment rules.
3. A risk score and risk category are assigned to every claim.
4. The dashboard displays claim statistics and recent claim records.
5. Users can search, filter, sort, and inspect claims.
6. The Risk Analysis section displays risk distribution and common risk factors.
7. The Triage Queue organizes claims according to their priority.
8. Claim records can be exported into a CSV report.

## How to Run Locally

1. Clone the repository:

```bash
git clone https://github.com/priyankaa-21/batch-5_miniproject
```

2. Open the project folder in VS Code.

3. Run the project using the Live Server extension or another local web server.

4. Open the application in your browser.

## Team Members & Roles

| S.No. | Name | University Roll No. | Role in Project |
|---:|---|---|---|
| 1 | Pranav Kumar Verma | 2415001138 | Risk Scoring & Rules Engine Developer |
| 2 | Priyanka Baghel | 2415001198 | Visualization & Triage Developer |
| 3 | Puneet Kumar Sharma | 2415001216 | Integration, Testing & Documentation Lead |
| 4 | Sahil Khan | 2415001362 | Frontend & UI Developer |
| 5 | Saksham Garg | 2415001375 | Claims Data & Dashboard Developer |

## Project Limitations

- The risk assessment system is based on predefined rules rather than machine learning.
- The dataset contains sample claim records.
- Risk scores indicate potential risk and do not confirm insurance fraud.
- Final claim decisions require manual investigation and verification.

## Future Scope

- Integration with a real insurance database.
- Machine learning-based fraud detection.
- User authentication and role-based access.
- Real-time claim monitoring.
- Advanced analytics and reporting.
- Integration with external verification services.

---

**ClaimGuard – Making Insurance Claim Risk Analysis Simpler.**
