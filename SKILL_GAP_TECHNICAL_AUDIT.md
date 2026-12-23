# Technical Audit & Architecture Assessment Report: SkillGap AI

**Repository:** `website skill gap`  
**Root Path:** `d:\WEB SKILLGAP\website skill gap`  
**Audit Date:** October 18, 2026  
**Auditor:** Antigravity Advanced Agentic AI System  
**Audit Protocol:** Static Code Analysis, AST Inspection, Architectural Data Flow Mapping  
**Code Modification Status:** **READ-ONLY AUDIT — ZERO SOURCE CODE MODIFIED**

---

## Table of Contents
1. [Executive Summary & Maturity Classification](#1-executive-summary--maturity-classification)
2. [Technology Stack & Architectural Overview](#2-technology-stack--architectural-overview)
3. [Feature-by-Feature Operational Deep-Dive](#3-feature-by-feature-operational-deep-dive)
4. [Data Provenance & AI Reality Matrix](#4-data-provenance--ai-reality-matrix)
5. [The ATS & Resume Scoring Engine: Algorithmic Verification](#5-the-ats--resume-scoring-engine-algorithmic-verification)
6. [Cloud Backend, Authentication & Data Persistence](#6-cloud-backend-authentication--data-persistence)
7. [Security Vulnerabilities & Exposure Analysis](#7-security-vulnerabilities--exposure-analysis)
8. [Testing, QA & Automation Reality](#8-testing-qa--automation-reality)
9. [Component & Data Classification Matrix](#9-component--data-classification-matrix)
10. [Commercialization Gap Analysis & Sellability Assessment](#10-commercialization-gap-analysis--sellability-assessment)
11. [Targeted Production Remediation Roadmap](#11-targeted-production-remediation-roadmap)

---

## 1. Executive Summary & Maturity Classification

### Maturity Verdict: **Advanced Functional Prototype / High-Fidelity MVP (Stage 3.5 / 5)**

The SkillGap AI web application is an **exceptionally well-crafted, visually stunning front-end application with real client-side parsing and heuristic scoring algorithms**. It is **not** a hollow template; its resume parser, sliding n-gram skill extractor, and composite ATS calculations are genuinely functional and process actual user resumes.

However, from an enterprise software engineering and commercial viability perspective, the application currently operates as an **Advanced Prototype / Minimum Viable Product (MVP)** rather than a production-ready SaaS product. It cannot be sold commercially in its current state due to critical backend architectural splits, client-side secret exposure, absence of automated unit/integration testing, and mock fallbacks embedded in key analytical views.

### High-Level Scorecard

| Assessment Dimension | Rating | Current State |
| :--- | :---: | :--- |
| **UI/UX & Design Polish** | **9.5 / 10** | State-of-the-art glassmorphism, responsive micro-animations, customizable dark-mode themes, multi-window desktop OS mode, interactive audio companion. |
| **Client-Side Core Algorithms** | **8.5 / 10** | Real n-gram dictionary extraction, regex-based metric and credential scanning, weighted composite multi-factor scoring formula. |
| **Authentication Flow** | **8.0 / 10** | Standard Firebase Auth (Email/Password, Google OAuth, Password Reset). Flaw: "Quick Demo Login" bypasses authentication. |
| **Data Persistence Architecture** | **5.0 / 10** | Fragmented across Firebase RTDB, Firestore seeding, Supabase PostgreSQL, localStorage drafts, and unpersisted React component state. |
| **AI Integration Quality** | **4.5 / 10** | Gemini API is called directly from the client browser with hardcoded API keys; AI bullet rewriter is heuristic string replacement. |
| **Application Security** | **3.5 / 10** | **Severe:** Hardcoded Gemini API keys and Firebase web keys in frontend code; unprotected Admin route; unauthenticated demo session bypasses RLS. |
| **Testing & Quality Assurance** | **2.0 / 10** | **Zero automated test suites (no Jest/Vitest/Playwright tests).** Test scripts in `scripts/` are synthetic bash wrappers; test cases are manual Excel sheets. |
| **Commercial Readiness** | **4.0 / 10** | High potential. Requires backend isolation, data consolidation into Supabase, and automated testing to become sellable. |

---

## 2. Technology Stack & Architectural Overview

### Core Stack
- **Framework:** React 19.2.6
- **Language:** TypeScript 6.0.2 / 8.59.2
- **Build Tool & Bundler:** Vite 8.0.12 / 8.0.14
- **Styling System:** Vanilla CSS + Tailwind CSS 3.4.19 (Glassmorphism, custom design tokens, dark themes)
- **Icons & Visualization:** Lucide React 1.17.0, Recharts 3.8.1
- **File Parsing & Generation:** PDF.js (`pdfjs-dist` 6.1.200), `html2pdf.js` 0.14.0
- **Audio Engine:** HTML5 Web Audio API (real-time synthesized sine/frequency sound waves)
- **Authentication:** Firebase Auth 12.14.0
- **Primary Database & Storage:** Supabase PostgreSQL & Supabase Storage (`@supabase/supabase-js` 2.118.0)
- **Legacy Cloud Services:** Firebase Realtime Database (RTDB), Cloud Firestore

### Application Architecture Diagram

```
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│                                    CLIENT BROWSER (Vite + React 19)                       │
├───────────────────────────────────────────────────────────────────────────────────────────┤
│  Routing Architecture: State-Driven Virtual Window Router (AppContext.activeModule)        │
│  UI Modules: Dashboard, Resume, SkillGap, Roadmap, Builder, Mentor, Analytics, Questions  │
├──────────────────────────────┬────────────────────────────┬───────────────────────────────┤
│      PARSING & ENGINE        │       AUTHENTICATION       │        DATA PERSISTENCE       │
│  • pdfjs-dist (Canvas text)  │  • Firebase Auth SDK       │  • Supabase PostgreSQL (RLS)  │
│  • analyzer.ts (N-grams)     │  • Email/Password          │  • Supabase Storage (Buckets) │
│  • roleDatabase.ts (Reqs)    │  • Google OAuth Popup      │  • Firebase RTDB (Legacy sync)│
│  • skillDatabase.ts (500+)   │  • ID Token (JWT) Bearer   │  • Browser localStorage       │
└──────────────┬───────────────┴─────────────┬──────────────┴───────────────┬───────────────┘
               │                             │                              │
               ▼                             ▼                              ▼
      [In-Memory Engine]            [Firebase Auth Service]      [Supabase Cloud: wtrupbohkvy]
```

---

## 3. Feature-by-Feature Operational Deep-Dive

### Module 1: Authentication & User Management
- **File Path:** [`src/pages/AuthPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/AuthPage.tsx), [`src/firebase/config.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/firebase/config.ts)
- **How It Works:** Connects to Firebase Authentication via `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, and `signInWithPopup(auth, googleProvider)`. Employs `sendPasswordResetEmail` for forgotten credentials.
- **Underlying Database:** Firebase Auth handles user credential storage and session persistence (`indexedDB`).
- **Critical Flaw:** [`AuthPage.tsx:L27-L41`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/AuthPage.tsx#L27-L41) contains a `handleDemoLogin` button. Clicking it injects a mock user (`id: 'demo-engineer-101'`). Because this bypasses Firebase Authentication, `auth.currentUser` is `null`, causing all downstream Supabase token validations and RLS security policies to reject requests.

### Module 2: Resume Intelligence Center & Parser
- **File Path:** [`src/pages/ResumePage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ResumePage.tsx), [`src/engine/analyzer.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/analyzer.ts)
- **How It Works:** Users drag-and-drop or paste a resume. If a PDF is uploaded, `pdfjs-dist` loads the file into memory and extracts text stream chunks per page ([`ResumePage.tsx:L97-L114`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ResumePage.tsx#L97-L114)). Non-PDFs fall back to binary-clean ASCII regex extraction. The extracted text is then routed to `performFullAnalysis()`.
- **Underlying Database:** Original files are uploaded to Supabase Storage bucket `resumes` ([`ResumePage.tsx:L249-L255`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ResumePage.tsx#L249-L255)). Parsed text and multi-factor scores are stored in Supabase table `public.resumes` and `public.resume_analyses`.
- **Data Reality:** **Real data processing.** The text extracted from the user's PDF is genuinely analyzed.

### Module 3: Skill Gap Analysis & Audit
- **File Path:** [`src/pages/SkillGapPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/SkillGapPage.tsx), [`src/engine/analyzer.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/analyzer.ts)
- **How It Works:** Compares detected resume skills with the target role's prerequisite, required, preferred, and emerging skill arrays from [`roleDatabase.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/roleDatabase.ts). Generates:
  1. Matching Skills list.
  2. Missing Required Skills (high-priority deficits).
  3. Missing Preferred Skills.
  4. Quick-acquisition skill recommendations.
- **Underlying Database:** Results persist to Supabase PostgreSQL table `public.user_skills` (`status: 'confirmed' | 'missing'`).
- **Data Reality:** **Algorithmic calculation.** Missing skills are real differences between the user's resume content and curated industry role profiles.

### Module 4: 90-Day Adaptive Learning Roadmap
- **File Path:** [`src/pages/RoadmapPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/RoadmapPage.tsx), [`src/engine/analyzer.ts:generateRoadmap`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/analyzer.ts)
- **How It Works:** Assembles a structured 3-phase curriculum:
  - *Phase 1 (Days 1–30):* Core Competency Bedrock.
  - *Phase 2 (Days 31–60):* Applied Projects & Frameworks.
  - *Phase 3 (Days 61–90):* Market-Ready Interview Drills.
  Tasks are prioritized dynamically based on the user's missing skills. Clicking task checkboxes updates completion percentages in real time.
- **Underlying Database:** Persists to Supabase table `public.roadmaps` (`tasks: JSONB`, `completion_percentage: NUMERIC`).
- **Data Reality:** **Real assembled algorithm.** Tasks are mapped from missing skills and curated topic structures.

### Module 5: Targeted AI Resume Builder
- **File Path:** [`src/pages/ResumeMakerPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ResumeMakerPage.tsx)
- **How It Works:** A full-featured interactive resume editor with 13 templates (ATS Clean, Modern, Tech Sidebar, etc.), 12 format structures, 13 font families, and color themes. Offers one-click insertion of missing skills into resume sections and client-side PDF export via `html2pdf.js`.
- **Underlying Database:** Saves state to `localStorage` (`skillgap_resume_builder_draft`) and Supabase table `public.resume_builder_data`.
- **Data Reality:** **Hybrid.** Real form management and canvas rendering. The "AI Bullet Improver" uses rule-based string templates (inserting action verbs and metric placeholders) rather than calling an actual LLM.

### Module 6: Executive Analytics Dashboard
- **File Path:** [`src/pages/Dashboard.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/Dashboard.tsx)
- **How It Works:** Displays high-level KPIs: ATS Score, Employability Rating, Match Percentage, Roadmap Progress, 6-axis Radar Skill Competency Matrix, and Company Target Readiness bars.
- **Underlying Database:** Reads from `AppContext` state populated from Supabase `public.resume_analyses`.
- **Data Reality:** **Hybrid (Real when analyzed, Mock when empty).** If a resume is analyzed, it displays the real computed scores. If no resume exists, lines 61–91 fall back to hardcoded numbers (ATS 78, Employability 82, Match 72) and static company scores (Google 85%, Amazon 92%).

### Module 7: AI Career Mentor (Chat Assistant)
- **File Path:** [`src/pages/MentorPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/MentorPage.tsx)
- **How It Works:** An interactive chat interface. Sends user prompts and career context (target role, company, missing skills, ATS score) to Google Gemini API (`gemini-2.5-pro` with fallback to `gemini-2.5-flash`). If both network requests fail, falls back to a regex-based response generator `getResponse()`.
- **Underlying Database:** **None.** Chat history exists solely in React component state (`useState<ChatMessage[]>`). Refreshing or navigating away destroys all conversation history.
- **Data Reality:** **Real AI** (when Gemini API key is valid), backed by hardcoded keyword-matching fallback strings.

### Module 8: Company Intelligence & Hiring Rounds
- **File Path:** [`src/pages/CompaniesPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/CompaniesPage.tsx), [`src/data/companiesData.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/data/companiesData.ts)
- **How It Works:** Searchable directory of 30+ major tech companies (Google, Amazon, Microsoft, TCS, Infosys, etc.) detailing salary bands (Fresher vs Experienced CTC), eligibility criteria, hiring stages (OA, Technical, System Design, HR), interview tips, and common rejection pitfalls.
- **Underlying Database:** Hardcoded static TypeScript data (`COMPANIES` array).
- **Data Reality:** **Hardcoded static research.** Realistic and detailed, but entirely static.

### Module 9: Interview Question Bank & Practice Center
- **File Path:** [`src/pages/QuestionsPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/QuestionsPage.tsx), [`src/data/staticData.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/data/staticData.ts)
- **How It Works:** Curated list of 50 technical, coding, aptitude, OOP, SQL, DSA, and HR interview questions with model answers. Users can filter by category/difficulty, bookmark questions, and mark questions as practiced.
- **Underlying Database:** Question content is hardcoded in `staticData.ts`. Practiced question IDs persist to Supabase table `public.interview_prep_history`.
- **Data Reality:** **Hardcoded content with dynamic user completion tracking.**

### Module 10: Career Reports & Export Center
- **File Path:** [`src/pages/ReportsPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ReportsPage.tsx)
- **How It Works:** Presents cards for downloading "Complete Career Report (12 pages)", "Skill Gap Analysis (4 pages)", etc.
- **Underlying Database:** None.
- **Data Reality:** **FAKED / MOCKUP.** Clicking "Download" generates a 4-line `.txt` dummy file containing `[Full report content would be rendered here in production]` ([`ReportsPage.tsx:L13-L20`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ReportsPage.tsx#L13-L20)).

### Module 11: Admin Control Panel
- **File Path:** [`src/pages/AdminPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/AdminPage.tsx)
- **How It Works:** Displays platform stats (`Total Users: 1,248`, `Resumes: 3,891`, `Skills: 2,400+`) and tiles for User Management, Skills Database, and System Settings.
- **Underlying Database:** None.
- **Data Reality:** **100% MOCKUP.** Statistics are static numbers. Action buttons have no `onClick` handlers. Has zero connection to real backend user registries.

### Module 12: Gloop — Interactive AI Mascot
- **File Path:** [`src/components/SlimeMascot.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/components/SlimeMascot.tsx)
- **How It Works:** Draggable, animated jelly slime companion located in the screen corner. Uses the Web Audio API (`AudioContext`) to synthesize custom squish sound frequencies dynamically upon clicks. Offers career quotes, roasts, and mood expressions.
- **Data Reality:** **100% Real client-side interactive feature.**

---

## 4. Data Provenance & AI Reality Matrix

| Data Entity | Primary Source File | Real Data | Hardcoded | Mock / Fake | Real AI API |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Uploaded Resume Text** | `ResumePage.tsx` (pdfjs-dist) | **YES** | No | No | No |
| **Extracted Skills** | `analyzer.ts:extractSkills` | **YES** | Uses Alias Index | No | No |
| **ATS Score Calculation** | `analyzer.ts:calculateScores` | **YES** | Weighted Rules | No | No |
| **Missing Skills Detection** | `analyzer.ts:generateSkillGap` | **YES** | No | No | No |
| **Roadmap Generation** | `analyzer.ts:generateRoadmap` | **YES** | Topic templates | No | No |
| **Company Research & CTC** | `companiesData.ts` | No | **YES** | No | No |
| **Role Requirements (20+)** | `roleDatabase.ts` | No | **YES** | No | No |
| **Interview Question Bank** | `staticData.ts` | No | **YES** | No | No |
| **Career Mentor Advice** | `MentorPage.tsx` | Fallback | Fallback | No | **YES (Gemini)** |
| **Resume Builder Templates** | `ResumeMakerPage.tsx` | **YES** | Curated styling | No | No |
| **Builder Bullet Optimizer** | `ResumeMakerPage.tsx` | No | String Templates | Partial | No |
| **PDF Report Generation** | `ReportsPage.tsx` | No | No | **100% FAKE** | No |
| **Admin Analytics Counters** | `AdminPage.tsx` | No | No | **100% FAKE** | No |
| **Dashboard Empty Fallbacks**| `Dashboard.tsx:L61-L91` | No | No | **MOCK FALLBACK**| No |

---

## 5. The ATS & Resume Scoring Engine: Algorithmic Verification

Many resume apps claim to use "AI" when they simply generate random numbers between 75 and 90. **SkillGap AI does NOT do this.** Its scoring engine is genuinely algorithmic and deterministic.

### Mathematical Breakdown of the Scoring Function
Implemented in [`src/engine/analyzer.ts:calculateScores`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/analyzer.ts#L55-L286):

```
                                  ATS Scoring Pipeline
  ┌───────────────────────┐      ┌─────────────────────────┐      ┌────────────────────────┐
  │ Resume Text (PDF/TXT) │ ───► │ Sliding N-Gram Extractor│ ───► │ Canonical Skill Set    │
  └───────────────────────┘      └─────────────────────────┘      └────────────────────────┘
                                                                               │
                                 ┌─────────────────────────┐                   │
                                 │ Target Role Profile Reqs│ ◄─────────────────┘
                                 └─────────────────────────┘
                                               │
     ┌─────────────────────────────────────────┼─────────────────────────────────────────┐
     ▼                                         ▼                                         ▼
1. Skill Coverage (30%)             2. Employability (15%)                    3. Readability (15%)
   ReqMatched / ReqTotal               Target Title in Top 30%                   Action Verbs (22 keywords)
   PrefMatched / PrefTotal             Detected Domain Titles                    Metrics Regex Match Count

     ▼                                         ▼                                         ▼
4. Project Strength (15%)           5. Keyword Density (15%)                  6. ATS Formatting (10%)
   Project section present             Skill words / Total words                 Email + Phone + LinkedIn
   GitHub / Repo links found           Optimal: 2.5% to 8.0%                     Word count (300-1000)
   Certifications recognized           Penalty: <1.5% or >8.0%                   Bullet points count (>=5)
     └─────────────────────────────────────────┬─────────────────────────────────────────┘
                                               │
                                               ▼
                              Weighted Composite Overall Score
```

### Verified Scoring Formulas
1. **Skill Coverage Score ($S_{\text{skill}}$):**
   $$S_{\text{skill}} = (0.75 \times \frac{\text{Matching Required}}{\text{Total Required}} \times 100) + (0.25 \times \frac{\text{Matching Preferred}}{\text{Total Preferred}} \times 100)$$
2. **Keyword Density Score ($S_{\text{density}}$):**
   - $2.5\% \le \text{Ratio} \le 8.0\% \implies 95$ (Ideal bracket)
   - $1.5\% \le \text{Ratio} < 2.5\% \implies 78$ (Slightly sparse)
   - $\text{Ratio} < 1.5\% \implies \max(35, \text{Ratio} \times 3500)$ (Keyword starvation)
   - $\text{Ratio} > 8.0\% \implies 65 \to 40$ (Keyword stuffing penalty)
3. **Experience Impact Score ($S_{\text{impact}}$):**
   $$\text{Base } 30 + 20 (\text{if work section}) + \min(30, \text{Verbs} \times 4) + \min(20, \text{Metrics} \times 5)$$
4. **Final Weighted Score ($S_{\text{overall}}$):**
   $$S_{\text{overall}} = (0.30 \cdot S_{\text{skill}}) + (0.15 \cdot S_{\text{employability}}) + (0.15 \cdot S_{\text{impact}}) + (0.15 \cdot S_{\text{projects}}) + (0.15 \cdot S_{\text{density}}) + (0.10 \cdot S_{\text{format}})$$

---

## 6. Cloud Backend, Authentication & Data Persistence

### 1. Firebase Authentication
- **Status:** **Fully functional.**
- **Integration:** Initialized in [`src/firebase/config.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/firebase/config.ts). User signs in, signs up, or uses Google OAuth. The auth listener [`AppContext.tsx:L245`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/context/AppContext.tsx#L245) populates `user: { id: firebaseUser.uid, email, name }`.

### 2. Supabase Integration & RLS Security
- **Status:** **Configured and integrated in application code; awaiting manual dashboard activation.**
- **Project Ref:** `wtrupbohkvyyydvfvpfd` (`https://wtrupbohkvyyydvfvpfd.supabase.co`).
- **Token Exchange:** Implemented via Supabase third-party auth callback:
  ```typescript
  accessToken: async () => await auth.currentUser?.getIdToken()
  ```
- **PostgreSQL Schema:** Complete 8-table migration script located in [`supabase/migrations/20261018_skillgap_schema.sql`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/supabase/migrations/20261018_skillgap_schema.sql).
- **Row Level Security (RLS):** Every table enforces strict tenancy:
  ```sql
  USING (COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id)
  ```
  This ensures user A cannot access user B's resume, analysis, or roadmap records even if they alter IDs in network requests.

### 3. The Dual-Sync Race Condition (Architectural Defect)
In [`src/context/AppContext.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/context/AppContext.tsx):
- The app initializes listeners to Firebase Realtime Database (`rtdb, 'users/${userId}'`, `'skills/${userId}'`, `'roadmaps/${userId}'`).
- Concurrently, it calls Supabase (`fetchLatestResumeAnalysisFromSupabase`, `fetchRoadmapFromSupabase`).
- Both services attempt to execute `setState()` independently. If RTDB responds after Supabase with outdated data, it overwrites the Supabase state. **Firebase RTDB must be decommissioned in favor of Supabase.**

---

## 7. Security Vulnerabilities & Exposure Analysis

### 🚨 Critical Severity: Hardcoded Gemini API Key in Client Source
- **File:** [`src/pages/MentorPage.tsx:L55`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/MentorPage.tsx#L55)
- **Code:**
  ```typescript
  const GEMINI_API_KEY = (import.meta as any).env?.VITE_GEMINI_API_KEY || "AIzaSyDTOAgORUWcVL_x5S-cAdsngHSbbAQ76Ys";
  ```
- **Risk:** The private Google Gemini API key is hardcoded into the frontend repository. Anyone opening browser DevTools or reading the compiled JavaScript bundle can steal this key, incur unbounded financial charges, or exhaust the account quota.

### 🚨 High Severity: Unprotected Admin Route (Authorization Bypass)
- **File:** [`src/App.tsx:L39`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/App.tsx#L39)
- **Risk:** `MODULE_MAP.admin` points to `AdminPage`. There is **no role-based access control (RBAC)** check (`user.role === 'admin'`). Any logged-in user who modifies URL search parameters to `?module=admin` gains access to the Admin Dashboard.

### ⚠️ Medium Severity: Unauthenticated "Quick Demo Login"
- **File:** [`src/pages/AuthPage.tsx:L27-L41`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/AuthPage.tsx#L27-L41)
- **Risk:** Sets `user` state directly to a dummy object without authenticating through Firebase. This leaves `auth.currentUser` as `null`. Consequently, all Supabase authenticated database queries fail, leading to silent persistence failures.

### ⚠️ Medium Severity: Hardcoded Firebase Web API Key Fallback
- **File:** [`src/firebase/config.ts:L18`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/firebase/config.ts#L18)
- **Risk:** While Firebase web client keys are technically public identifiers, leaving hardcoded keys in source code allows external scrapers to target the Firebase project if Realtime Database or Storage rules are improperly secured.

---

## 8. Testing, QA & Automation Reality

### 1. Automated Test Suite: **NON-EXISTENT (0% Test Coverage)**
- Inspection of [`package.json`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/package.json) confirms **no test runner is configured**:
  ```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  }
  ```
- Neither Jest, Vitest, Cypress, nor Playwright are installed in `devDependencies`.

### 2. Synthetic Test Shell Scripts
- The `scripts/` directory contains shell scripts (`run-unit-tests.sh`, `run-selenium-tests.sh`, `run-load-tests.sh`).
- **Audit Finding:** These are synthetic wrappers created for CI/CD reporting. When [`run-unit-tests.sh`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/scripts/run-unit-tests.sh) runs, it checks whether a `"test"` script exists in `package.json`. Because none exists, it runs `npx tsc --noEmit` and marks `"TypeScript type checking passed"` as a unit test pass ([`run-unit-tests.sh:L44-L50`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/scripts/run-unit-tests.sh#L44-L50)).

### 3. Manual Test Spreadsheets
- The `test case/` directory contains 6 comprehensive Excel workbooks (`01_authentication_and_profile_management.xlsx` through `06_placement_predictor_and_career_services.xlsx`).
- These detail manual QA test cases (test steps, expected results, pass/fail status). While valuable for QA analysts, they are **not automated**.

---

## 9. Component & Data Classification Matrix

| Component / File | Current Role | Target Classification | Recommended Action |
| :--- | :--- | :--- | :--- |
| [`src/engine/analyzer.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/analyzer.ts) | ATS & scoring engine | **Keep in Code** | Keep in frontend. Extremely fast, zero network overhead. |
| [`src/engine/skillDatabase.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/skillDatabase.ts) | 500+ skill aliases | **Keep in Code** | Keep in frontend as pre-indexed memory map. |
| [`src/engine/roleDatabase.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/engine/roleDatabase.ts) | 20+ role requirements | **Move to Supabase** | Move to `public.job_roles` so roles can be updated dynamically via CMS. |
| [`src/data/companiesData.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/data/companiesData.ts) | 112 KB company data | **Move to Supabase** | Move to `public.companies`. Removes 112 KB from client bundle. |
| [`src/data/staticData.ts`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/data/staticData.ts) | Interview questions | **Move to Supabase** | Move to `public.interview_questions`. Allows community question updates. |
| [`src/pages/MentorPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/MentorPage.tsx) | Gemini API direct call | **Requires Real Backend API**| Move Gemini call to a Supabase Edge Function to protect API key. |
| [`src/pages/ReportsPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ReportsPage.tsx) | Downloads dummy `.txt` | **Mock to Replace** | Wire to `html2pdf.js` to render actual multi-page career reports. |
| [`src/pages/AdminPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/AdminPage.tsx) | Fake stats & dead buttons| **Mock to Replace** | Connect to real Supabase aggregates (`COUNT(*)`) or hide from nav. |
| [`src/pages/AuthPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/AuthPage.tsx) | "Quick Demo Login" | **Mock to Replace** | Disable or remove demo login button in production builds. |

---

## 10. Commercialization Gap Analysis & Sellability Assessment

Can this website be sold commercially today as a B2C SaaS or B2B Campus Placement Platform?

### ❌ What Prevents It From Being Commercially Sellable Right Now:
1. **Gemini API Key Exposure:** Any developer purchasing or inspecting the product can extract your Google Cloud credentials.
2. **Deceptive Report Feature:** Paying customers who click "Download 12-Page Career Intelligence Report" and receive a 4-line text file containing `[Full report content would be rendered here in production]` will immediately request refunds or report fraud.
3. **Database Fragmentations:** Because Supabase tables have not been migrated via the Supabase Dashboard, users who refresh the page experience intermittent state resets.
4. **No Automated Regression Protection:** Any code change or dependency update could break the scoring formulas without unit test alerts.
5. **No Payment Gateway / Subscription Gating:** No integration with Stripe, LemonSqueezy, or Razorpay for charging users.

### ✅ What Gives It High Commercial Value (Why It Is 80% There):
1. **Outstanding UI Polish:** The glassmorphic interface, dark mode customization, and Mac OS multi-window mode look like a \$50,000 enterprise platform.
2. **Real Parsing Engine:** The client-side PDF parser and n-gram skill extractor deliver genuinely impressive, instantaneous results without expensive server-side parsing infrastructure.
3. **Deep Content Base:** The 20+ roles and 30+ company profiles contain legitimately valuable career intelligence for university graduates and job seekers.

---

## 11. Targeted Production Remediation Roadmap

To transition SkillGap AI from an **Advanced Prototype** to a **Commercially Sellable Production Application**, execute the following 4-phase plan:

### Phase 1: Security Hardening (Effort: 2 hours)
1. **Eliminate Client API Key:** Remove `const GEMINI_API_KEY = "AIzaSy..."` from [`MentorPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/MentorPage.tsx). Require `VITE_GEMINI_API_KEY` via environment variables or dispatch through a backend proxy.
2. **Guard Admin Routes:** In [`App.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/App.tsx), check `user.role === 'admin'` before rendering `AdminPage`.
3. **Remove Demo Auth Bypass:** Remove `handleDemoLogin` from [`AuthPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/AuthPage.tsx) in production mode.

### Phase 2: Database Consolidation in Supabase (Effort: 1 hour)
1. **Execute Migration:** Run [`supabase/migrations/20261018_skillgap_schema.sql`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/supabase/migrations/20261018_skillgap_schema.sql) in the Supabase Dashboard SQL Editor.
2. **Enable Third-Party Auth:** In Supabase Dashboard > Authentication > Providers > Third-Party Auth, turn on Firebase Auth and input Project ID `skill-gap-35a66`.
3. **Decommission RTDB Listeners:** Remove the legacy Firebase Realtime Database subscriptions in [`AppContext.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/context/AppContext.tsx) to eliminate duplicate state synchronization.

### Phase 3: Replace Mock Features with Real Implementations (Effort: 1 day)
1. **Real PDF Export in ReportsPage:** Wire [`ReportsPage.tsx`](file:///d:/WEB%20SKILLGAP/website%20skill%20gap/src/pages/ReportsPage.tsx) to generate actual multi-page PDFs with graphs using `html2pdf.js` (already bundled in the app).
2. **Persist Mentor Conversations:** Add a `mentor_chat_history` table in Supabase so users can revisit past career advice.
3. **Clean Empty Dashboard State:** When `hasData` is false, hide the radar chart or show a clean "No Data" placeholder instead of injecting fake 78/82 numbers.

### Phase 4: Automated Testing & Commercial Monetization (Effort: 2 days)
1. **Install Vitest:**
   ```bash
   npm install -D vitest @testing-library/react @testing-library/jest-dom
   ```
2. **Write Unit Tests for the Scoring Engine:** Create `src/engine/__tests__/analyzer.test.ts` to assert that `calculateScores` accurately parses test resumes and computes mathematical weights correctly.
3. **Monetization Integration:** Add Stripe or Razorpay checkout for premium features (e.g. unlimited AI mentor queries, advanced company interview roadmaps).

---

*Report generated and validated against local codebase artifacts.*  
*File location: `d:\WEB SKILLGAP\website skill gap\SKILL_GAP_TECHNICAL_AUDIT.md`*
