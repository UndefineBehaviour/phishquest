# 🛡️ PhishQuest – Cybersecurity Awareness Game with Instructor Analytics

![Status](https://img.shields.io/badge/Status-In%20Development-yellow)
![Java](https://img.shields.io/badge/Java-17%2B-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-REST%20API-6DB33F?logo=springboot)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql)

**PhishQuest** is an interactive, web-based cybersecurity awareness game designed to help users recognize and defend against real-world phishing and social engineering attacks—including phishing emails, fake login pages, SMS/UPI scams, and deceptive messaging chats. 

Developed as an **F.Y. M.C.A. (Academic Year 2026–2027)** project under the guidance of **Prof. Ifrah Kampoo**.

---

## 🎯 Problem & Motivation

Technical defenses like spam filters and firewalls cannot stop attacks that trick people into clicking malicious links, sharing OTPs, or approving fraudulent UPI requests. Traditional security awareness material is often passive, generic, and provides trainers with no insight into where users actually struggle.

**PhishQuest** solves this through **active, game-based learning**:
* Players practice identifying warning signs inside realistic mock interfaces.
* A rule-based **adaptive difficulty engine** tailors scenarios to each player's weak areas.
* Immediate post-decision feedback highlights the exact **red flags**.
* An **instructor analytics dashboard** tracks class-wide performance and measures real learning gains via pre-test and post-test assessments.

---

## ✨ Planned Features & Modules

1. **Authentication & Role Management:** Separate role-based access for **Players** and **Instructors** with personal progress tracking.
2. **Realistic Simulation Interfaces:** Interactive mock UIs for email inboxes, browser address bars & login pages, SMS threads, and messaging chats.
3. **Database-Driven Scenario Engine:** Stores 24+ locally relevant scenarios across four threat categories, allowing instructors to add, edit, or retire scenarios without code changes.
4. **Adaptive Difficulty & Scoring:** Three difficulty tiers that dynamically adjust based on recent player accuracy, paired with a scoring system and leaderboard.
5. **Actionable Red-Flag Feedback:** Detailed explanations after every choice showing what indicators were missed or spotted.
6. **Instructor Analytics & Reporting:** Dashboard highlighting class accuracy by threat category, most-missed scenarios, and CSV data export.
7. **Pre-Test & Post-Test Evaluation:** Built-in assessment modes to measure awareness improvement before and after gameplay.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, React Router, JavaScript (ES6+), HTML5/CSS3 |
| **Backend** | Java 17+, Spring Boot (REST API), JDBC / Spring Data JPA |
| **Database** | MySQL 8 |
| **Tools & Testing** | Git & GitHub, Postman, VS Code / IntelliJ IDEA |
| **Deployment** | Free-tier Cloud Hosting (HTTPS) |

---

## 🏗️ System Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                    React 18 Frontend                        │
│   (Mock Threat Simulators, Player Portal, Admin Dashboard)  │
└──────────────────────────────┬──────────────────────────────┘
                               │ JSON over HTTPS (REST API)
┌──────────────────────────────▼──────────────────────────────┐
│                 Spring Boot Backend (Java 17)               │
│  • Auth & RBAC       • Adaptive Scenario Engine             │
│  • Scoring & Red-Flag Logic  • Pre/Post-Test & Analytics    │
└──────────────────────────────┬──────────────────────────────┘
                               │ JDBC / JPA
┌──────────────────────────────▼──────────────────────────────┐
│                      MySQL 8 Database                       │
│   (Users, Scenarios, Session Logs, Assessment Results)      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗺️ Development Roadmap

- [x] Problem identification & awareness gap survey design
- [x] System architecture & database schema design
- [ ] Spring Boot REST API & MySQL integration
- [ ] Role-based authentication (Player & Instructor)
- [ ] Mock simulation UIs (Email, Login Page, SMS/UPI, Chat)
- [ ] Adaptive difficulty engine & red-flag feedback system
- [ ] Instructor analytics dashboard & CSV export
- [ ] Cloud deployment (HTTPS) & Pre-Test / Post-Test evaluation study

---

## 📌 Note on Scope

All threat scenarios, brands, links, and messages inside PhishQuest use strictly fictional organizations and sample data for educational simulation purposes. No real phishing emails or messages are sent.
