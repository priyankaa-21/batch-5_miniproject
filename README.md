# ClaimGuard – Insurance Claim Risk Analysis Dashboard

**ClaimGuard** is a web-based insurance claim risk analysis dashboard designed to identify and analyze potentially high-risk insurance claims using a rule-based risk scoring system.

## About the Project

ClaimGuard helps users monitor insurance claims, evaluate their risk levels, and identify potentially suspicious claim patterns through an interactive dashboard.

The system analyzes claim information and assigns risk scores based on predefined rules, helping users understand which claims may require further investigation.

## Objectives

- To simplify insurance claim monitoring and analysis.
- To identify potentially high-risk insurance claims.
- To calculate risk scores using predefined rules.
- To classify claims based on their risk levels.
- To provide an interactive dashboard for claim visualization.
- To support better claim review and decision-making.

## Features

- **Dashboard Overview:** Displays total claims and risk-level statistics.
- **All Claims:** Provides a centralized view of insurance claim records.
- **Risk Scoring:** Calculates risk scores using a predefined rules engine.
- **Risk Classification:** Categorizes claims according to their calculated risk levels.
- **Risk Reasons:** Displays factors contributing to individual claim risk scores.
- **Search and Filters:** Helps users find claims using available details and risk categories.
- **Visualization:** Presents claim information and risk insights through an interactive interface.
- **Claim Triage:** Helps prioritize claims that may require further review.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Dashboard functionality and risk calculations |
| JSON | Insurance claim data storage |
| Git & GitHub | Version control and team collaboration |

## Project Structure

```text
ClaimGuard/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   └── app.js
│
├── data/
│   └── claims.json
│
└── README.md
```

## Working of the Project

1. Insurance claim records are loaded from the JSON dataset.
2. The JavaScript rules engine analyzes individual claims.
3. A risk score is calculated for each claim.
4. Claims are classified into different risk levels.
5. Risk reasons are generated based on the applicable rules.
6. The dashboard displays claim statistics and risk information.
7. Users can search, filter, and review claims for further investigation.

## How to Run the Project

1. Clone the repository:

   ```bash
   git clone https://github.com/priyankaa-21/batch-5_miniproject
   ```

2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if it is not already installed.
4. Open `index.html`.
5. Right-click and select **Open with Live Server**.
6. The ClaimGuard dashboard will open in your browser.

## Team Members & Responsibilities

**1. Pranav Kumar Verma (2415001138)**

Responsible for developing the Risk Scoring System and Rules Engine. His work includes implementing predefined rules to calculate claim risk scores, identify risk factors, and classify insurance claims based on their risk levels.

**2. Priyanka Baghel (2415001198)**

Responsible for developing the Visualization and Claim Triage features. Her work includes presenting claim statistics, displaying risk insights, and helping users identify and prioritize claims that may require further investigation.

**3. Puneet Kumar Sharma (2415001216)**

Responsible for project integration, testing, and documentation. His work includes ensuring that different modules work together properly, checking dashboard functionality, identifying errors, and maintaining project documentation.

**4. Sahil Khan (2415001362)**

Responsible for frontend development and user interface design. His work includes creating the dashboard layout, navigation, styling, and maintaining a consistent and user-friendly interface.

**5. Saksham Garg (2415001375)**

Responsible for claims data management and dashboard development. His work includes organizing insurance claim records in JSON format and integrating claim data with the dashboard for proper display and analysis.

## Future Scope

- Integration with a backend database.
- Machine learning-based insurance fraud detection.
- User authentication and role-based access.
- Advanced analytics and reporting.
- Automated claim alerts and notifications.
- Integration with real-world insurance claim datasets.

## Conclusion

ClaimGuard demonstrates how a rule-based risk scoring system can help analyze insurance claims and highlight potentially suspicious cases.

By combining claim data, risk classification, and interactive visualization, the project provides a structured approach to insurance claim monitoring and triage.

---

**ClaimGuard – Making Insurance Claim Analysis Smarter.**
