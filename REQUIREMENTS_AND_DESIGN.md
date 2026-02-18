# ResuMatch — Requirements & Design Document

**Document Version:** 1.0  
**Date:** 18 February 2026  
**Project:** ResuMatch – Intelligent Resume Screening Tool  
**Type:** Client-Side Single-Page Application (SPA)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Stakeholders & Goals](#2-stakeholders--goals)
3. [Functional Requirements](#3-functional-requirements)
4. [Non-Functional Requirements](#4-non-functional-requirements)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture](#6-system-architecture)
7. [Application Flow](#7-application-flow)
8. [ATS Scoring Engine Design](#8-ats-scoring-engine-design)
9. [UI Component Design](#9-ui-component-design)
10. [Data Design](#10-data-design)
11. [File Handling Design](#11-file-handling-design)
12. [History & Persistence Design](#12-history--persistence-design)
13. [Security & Privacy Design](#13-security--privacy-design)
14. [Constraints & Assumptions](#14-constraints--assumptions)

---

## 1. Project Overview

**ResuMatch** is a fully client-side, browser-based Applicant Tracking System (ATS) simulator. It allows HR professionals, recruiters, and candidates to evaluate how well a resume matches a given job description using an intelligent multi-dimensional scoring engine.

All processing happens **locally in the browser** — no data is transmitted to any external server, making it privacy-first and zero-infrastructure.

---

## 2. Stakeholders & Goals

| Stakeholder | Goal |
|---|---|
| HR / Recruiter | Quickly screen resumes against JDs without uploading to cloud tools |
| Job Candidate | Self-evaluate resume fit before applying |
| Hiring Manager | Get an objective, structured match report |
| Developer / Prodapt | Demonstrate ATS capability in a lightweight, deployable tool |

### Primary Goals
- Provide a **multi-dimensional ATS score** (not just keyword count)
- Support **multiple input formats**: paste text, upload TXT/PDF/DOCX/DOC, or capture via camera
- Deliver **actionable recommendations** for improving resume-JD alignment
- Maintain **full privacy** — zero server calls for analysis
- Persist **analysis history** locally for trend tracking

---

## 3. Functional Requirements

### FR-01: Resume Input
- **FR-01.1** User can paste resume text into a textarea
- **FR-01.2** User can upload a `.txt` file (read as plain text)
- **FR-01.3** User can upload a `.pdf` file (text extracted via PDF.js)
- **FR-01.4** User can upload a `.docx` file (unzipped and XML-parsed via JSZip)
- **FR-01.5** User can upload a `.doc` file (best-effort ASCII extraction)
- **FR-01.6** User can capture a document photo via device camera (OCR via Tesseract.js)
- **FR-01.7** Character and word count are displayed in real-time
- **FR-01.8** A warning is shown if input exceeds 8,000 characters

### FR-02: Job Description Input
- **FR-02.1** Same input methods as FR-01 apply to the Job Description panel
- **FR-02.2** Both panels support drag-and-drop file upload

### FR-03: Analysis Engine
- **FR-03.1** System performs Technology Stack analysis across 8 categories
- **FR-03.2** System performs Experience Level analysis (years + seniority)
- **FR-03.3** System performs Role Alignment analysis across 13 role types
- **FR-03.4** System performs Keyword Match analysis
- **FR-03.5** System performs Soft Skills analysis
- **FR-03.6** System performs Resume Section Structure detection
- **FR-03.7** System calculates a weighted Overall Score (0–100)
- **FR-03.8** System generates a Verdict (Excellent / Good / Partial / Poor)
- **FR-03.9** System generates an Executive Summary paragraph
- **FR-03.10** System generates prioritized Recommendations (High / Medium / Low)

### FR-04: Results Display
- **FR-04.1** Display overall score as an animated arc gauge
- **FR-04.2** Display score tooltip breakdown on hover
- **FR-04.3** Display individual category score cards (Tech, Exp, Role, Keyword)
- **FR-04.4** Display matched skills (green), missing skills (red), bonus skills (blue)
- **FR-04.5** Display soft skills matched/missing
- **FR-04.6** Display resume section detection results
- **FR-04.7** Display keyword frequency table
- **FR-04.8** Display Word Diff tab (side-by-side highlighted comparison)
- **FR-04.9** Display Executive Summary tab
- **FR-04.10** Launch confetti animation for scores ≥ 80

### FR-05: Export
- **FR-05.1** User can export results as a printable PDF report
- **FR-05.2** User can download results as a text report
- **FR-05.3** User can copy report to clipboard

### FR-06: History
- **FR-06.1** Each analysis is automatically saved to browser localStorage
- **FR-06.2** History panel displays all past analyses as cards
- **FR-06.3** History shows a score trend line chart (Canvas-drawn)
- **FR-06.4** User can load a past analysis back into the results view
- **FR-06.5** User can delete individual history entries
- **FR-06.6** User can clear all history
- **FR-06.7** History panel is collapsible/expandable
- **FR-06.8** History count badge shows number of saved entries

### FR-07: UX / Accessibility
- **FR-07.1** Dark/Light theme toggle with localStorage persistence
- **FR-07.2** Keyboard shortcut `Ctrl+Enter` triggers analysis
- **FR-07.3** Toast notifications for all user actions
- **FR-07.4** Paste-hint toast when both fields are filled
- **FR-07.5** ARIA labels on all interactive elements
- **FR-07.6** Skip-to-content link for screen readers
- **FR-07.7** Responsive layout for mobile and tablet

---

## 4. Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-01 | Performance | Analysis completes in < 500ms for typical inputs |
| NFR-02 | Privacy | Zero network requests for analysis data |
| NFR-03 | Availability | Works fully offline after initial page load |
| NFR-04 | Compatibility | Supports Chrome 90+, Firefox 88+, Edge 90+, Safari 14+ |
| NFR-05 | Accessibility | WCAG 2.1 AA compliant |
| NFR-06 | Storage | localStorage usage < 5MB (history auto-trimmed) |
| NFR-07 | File Size | No file > 50MB should be processed |
| NFR-08 | Maintainability | Single-file JS architecture, no build step required |

---

## 5. Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                     TECHNOLOGY STACK                        │
├──────────────────────┬──────────────────────────────────────┤
│  Layer               │  Technology                          │
├──────────────────────┼──────────────────────────────────────┤
│  Structure           │  HTML5 (Semantic)                    │
│  Styling             │  Vanilla CSS3 (Custom Properties,    │
│                      │  CSS Grid, Flexbox, Animations)      │
│  Application Logic   │  Vanilla JavaScript ES2020+          │
│                      │  (Classes, async/await, Modules)     │
├──────────────────────┼──────────────────────────────────────┤
│  PDF Parsing         │  PDF.js v3.11.174 (Mozilla)          │
│                      │  CDN: cdn.jsdelivr.net               │
│  DOCX Parsing        │  JSZip v3.10.1                       │
│                      │  CDN: cdn.jsdelivr.net               │
│  OCR (Camera)        │  Tesseract.js v5                     │
│                      │  CDN: cdn.jsdelivr.net               │
├──────────────────────┼──────────────────────────────────────┤
│  Persistence         │  Browser localStorage API            │
│  Visualization       │  HTML5 Canvas API (trend chart,      │
│                      │  confetti animation, score arc)      │
│  Typography          │  Google Fonts (Inter, JetBrains Mono)│
├──────────────────────┼──────────────────────────────────────┤
│  Hosting             │  Static file server / Render.com     │
│  Version Control     │  Git / GitHub                        │
└──────────────────────┴──────────────────────────────────────┘
```

### External CDN Dependencies

| Library | Version | Purpose | URL |
|---|---|---|---|
| PDF.js | 3.11.174 | PDF text extraction | cdn.jsdelivr.net |
| PDF.js Worker | 3.11.174 | PDF background worker | cdn.jsdelivr.net |
| JSZip | 3.10.1 | DOCX unzipping | cdn.jsdelivr.net |
| Tesseract.js | 5.x | Camera OCR | cdn.jsdelivr.net |
| Google Fonts | — | Inter + JetBrains Mono | fonts.googleapis.com |

> **Note:** All CDN libraries are loaded at page startup. Analysis itself uses zero external APIs.

---

## 6. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (CLIENT)                         │
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────────┐  │
│  │  index.html  │    │   styles.css  │    │     app.js       │  │
│  │  (Structure) │    │  (Styling)    │    │  (Logic Engine)  │  │
│  └──────┬───────┘    └──────────────┘    └────────┬─────────┘  │
│         │                                          │            │
│         └──────────────────┬───────────────────────┘            │
│                            │                                    │
│              ┌─────────────▼──────────────┐                    │
│              │      ResuMatchApp Class     │                    │
│              │  (UI Controller / State)    │                    │
│              └──────────────┬─────────────┘                    │
│                             │                                   │
│         ┌───────────────────┼───────────────────┐              │
│         │                   │                   │              │
│  ┌──────▼──────┐   ┌────────▼───────┐  ┌───────▼──────┐      │
│  │ File Handler│   │ ATS Scoring    │  │ History Mgr  │      │
│  │             │   │ Engine         │  │              │      │
│  │ - PDF.js    │   │ - analyzeMatch │  │ - save       │      │
│  │ - JSZip     │   │ - 8 dimensions │  │ - load       │      │
│  │ - Tesseract │   │ - scoring      │  │ - delete     │      │
│  │ - FileReader│   │ - verdict      │  │ - trend chart│      │
│  └─────────────┘   └───────────────┘  └──────────────┘      │
│                             │                                   │
│              ┌──────────────▼──────────────┐                   │
│              │       localStorage           │                   │
│              │  (History, Theme, Settings)  │                   │
│              └─────────────────────────────┘                   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  External CDN Libraries                  │   │
│  │   PDF.js │ JSZip │ Tesseract.js │ Google Fonts          │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Application Flow

### 7.1 High-Level User Flow

```
User Opens App
      │
      ▼
┌─────────────────────────────────────────────────────────────┐
│                    INPUT PHASE                              │
│                                                             │
│  Resume Input ──────────────────────────────────────────┐  │
│  ┌─────────────────────────────────────────────────┐    │  │
│  │  Option A: Paste text into textarea             │    │  │
│  │  Option B: Upload file (TXT/PDF/DOCX/DOC)       │    │  │
│  │  Option C: Drag & drop file onto upload zone    │    │  │
│  │  Option D: Camera capture → OCR                 │    │  │
│  └─────────────────────────────────────────────────┘    │  │
│                                                          │  │
│  Job Description Input ──────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────────┐       │
│  │  (Same 4 options as Resume Input)               │       │
│  └─────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────┘
      │
      ▼ (Click "Analyze Match" or Ctrl+Enter)
┌─────────────────────────────────────────────────────────────┐
│                   ANALYSIS PHASE                            │
│                                                             │
│  Validate inputs (length checks)                           │
│       │                                                     │
│       ▼                                                     │
│  Show loading overlay                                       │
│       │                                                     │
│       ▼                                                     │
│  analyzeMatch(resumeText, jdText)                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  1. Technology Stack Analysis    → techScore         │  │
│  │  2. Experience Level Analysis    → expScore          │  │
│  │  3. Role Alignment Analysis      → roleScore         │  │
│  │  4. Keyword Match Analysis       → keywordScore      │  │
│  │  5. Section Structure Detection  → sectionBonus      │  │
│  │  6. Soft Skills Analysis         → softScore         │  │
│  │  7. Education Bonus              → educationBonus    │  │
│  │  8. Weighted Overall Score       → overallScore      │  │
│  │  9. Verdict Generation                               │  │
│  │  10. Recommendations Generation                      │  │
│  │  11. Executive Summary Generation                    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────┐
│                   RESULTS PHASE                             │
│                                                             │
│  renderResults(result)                                      │
│  ├── Score Arc Gauge (animated SVG)                        │
│  ├── Verdict Badge                                          │
│  ├── Score Breakdown Cards (4 categories)                  │
│  ├── Skills Panel (matched / missing / bonus)              │
│  ├── Tabs:                                                  │
│  │   ├── Overview (summary + recommendations)              │
│  │   ├── Skills (detailed tech + soft skills)              │
│  │   ├── Keywords (frequency table)                        │
│  │   └── Word Diff (side-by-side comparison)               │
│  ├── Confetti (if score ≥ 80)                              │
│  └── Auto-save to History                                  │
└─────────────────────────────────────────────────────────────┘
      │
      ▼
┌─────────────────────────────────────────────────────────────┐
│                   EXPORT / HISTORY PHASE                    │
│                                                             │
│  ├── Export PDF (window.print() with styled print CSS)     │
│  ├── Download Report (text file)                           │
│  ├── Copy to Clipboard                                      │
│  └── History Panel (load / delete / trend chart)           │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 File Upload Flow

```
User selects / drops file
         │
         ▼
   readFile(file, ...)
         │
    ┌────┴────────────────────────────────────────┐
    │                                             │
    ▼ .pdf                  ▼ .docx               ▼ .txt / .doc
_extractPdfText()     _extractDocxText()     FileReader.readAsText()
    │                       │                     │
    │  PDF.js               │  JSZip              │  Native API
    │  ├─ getDocument()     │  ├─ loadAsync()     │
    │  ├─ getPage()         │  ├─ file(           │
    │  └─ getTextContent()  │  │   'word/doc.xml')│
    │                       │  └─ async('string') │
    │                       │       │             │
    │                       │  Strip XML tags     │
    │                       │  Decode entities    │
    ▼                       ▼                     ▼
         Plain text inserted into textarea
                    │
                    ▼
           updateCounter() — refresh char/word count
```

### 7.3 Camera OCR Flow

```
User clicks "Camera" button
         │
         ▼
  openCameraModal(target)
         │
         ▼
  navigator.mediaDevices.getUserMedia()
         │
         ▼
  Live video stream → <video> element
         │
         ▼
  User clicks "Capture"
         │
         ▼
  Draw frame to <canvas>
         │
         ▼
  Tesseract.js.recognize(canvas)
         │
         ▼
  Extracted text → target textarea
```

---

## 8. ATS Scoring Engine Design

### 8.1 Scoring Dimensions & Weights

```
┌─────────────────────────────────────────────────────────────┐
│                  OVERALL SCORE FORMULA                      │
│                                                             │
│  Score = (Tech   × 0.30)                                   │
│        + (Exp    × 0.20)                                   │
│        + (Role   × 0.20)                                   │
│        + (Keyword× 0.15)                                   │
│        + (Soft   × 0.10)                                   │
│        + (Section× 0.05)  [scaled 0-15 → contribution]    │
│        + Education Bonus (0 or +5)                         │
│                                                             │
│  Capped at 100                                              │
└─────────────────────────────────────────────────────────────┘
```

### 8.2 Technology Stack Analysis

```
Input: resumeText, jdText
         │
         ▼
extractTechnologies(text)
  └─ Scan 8 categories × N terms each:
     ├─ languages    (weight 1.2) — 30+ terms
     ├─ frontend     (weight 1.1) — 30+ terms
     ├─ backend      (weight 1.1) — 30+ terms
     ├─ databases    (weight 1.0) — 25+ terms
     ├─ cloud        (weight 1.0) — 30+ terms
     ├─ mobile       (weight 1.0) — 13 terms
     ├─ data/ML      (weight 1.0) — 30+ terms
     └─ tools        (weight 0.9) — 30+ terms
         │
         ▼
  For each JD tech term:
    ├─ Found in resume → techMatched[] + weighted score
    └─ Not found       → techMissing[]
         │
         ▼
  techScore = (weightedMatched / weightedTotal) × 100
```

### 8.3 Experience Analysis

```
extractYears(text)
  └─ 5 regex patterns for year mentions
         │
         ▼
  resumeMaxYears vs jdMinYears
  ├─ resumeYears ≥ jdMin + 2  → score 100 (exceeds)
  ├─ resumeYears ≥ jdMin      → score 85  (meets)
  ├─ resumeYears ≥ jdMin - 1  → score 65  (close)
  └─ resumeYears < jdMin - 1  → score 20-60 (gap)
         │
         ▼
  Fallback: detectSeniority() keyword matching
  Levels: intern → junior → mid → senior → lead → principal
```

### 8.4 Verdict Thresholds

| Score Range | Verdict | Class |
|---|---|---|
| ≥ 80 | 🎯 Excellent Match | `verdict-excellent` |
| 65–79 | ✅ Good Match | `verdict-good` |
| 45–64 | ⚠️ Partial Match | `verdict-fair` |
| < 45 | ❌ Poor Match | `verdict-poor` |

### 8.5 Recommendation Priority Logic

| Condition | Priority | Recommendation |
|---|---|---|
| Critical tech missing (weight ≥ 1.1) | HIGH | Acquire Core Technology Skills |
| Experience gap > 1 year | HIGH | Address Experience Gap |
| No role match found | HIGH | Align Job Title / Role |
| Keyword score < 60% | MEDIUM | Add Missing Keywords |
| Soft skills < 50% | MEDIUM | Highlight Soft Skills |
| Missing resume sections | LOW | Improve Resume Structure |

---

## 9. UI Component Design

### 9.1 Page Layout

```
┌──────────────────────────────────────────────────────────┐
│  HEADER  [Logo] [Nav Badge] [Theme Toggle]               │
├──────────────────────────────────────────────────────────┤
│  HERO    [Title] [Subtitle] [Stats: 95% accuracy, etc.]  │
├──────────────────────────────────────────────────────────┤
│  INPUT SECTION                                           │
│  ┌─────────────────────┐  ┌─────────────────────────┐   │
│  │  RESUME PANEL       │  │  JOB DESCRIPTION PANEL  │   │
│  │  [Upload Zone]      │  │  [Upload Zone]           │   │
│  │  [PDF Preview]      │  │  [PDF Preview]           │   │
│  │  [Textarea]         │  │  [Textarea]              │   │
│  │  [Char/Word Count]  │  │  [Char/Word Count]       │   │
│  └─────────────────────┘  └─────────────────────────┘   │
│  [Analyze Match Button]                                  │
├──────────────────────────────────────────────────────────┤
│  RESULTS SECTION (hidden until analysis)                 │
│  ┌──────────────────────────────────────────────────┐   │
│  │  [Score Arc] [Verdict] [Export Buttons]          │   │
│  │  [Score Cards: Tech | Exp | Role | Keyword]      │   │
│  │  [Skills: Matched | Missing | Bonus]             │   │
│  │  TABS: [Overview] [Skills] [Keywords] [WordDiff] │   │
│  └──────────────────────────────────────────────────┘   │
├──────────────────────────────────────────────────────────┤
│  HISTORY SECTION                                         │
│  [Header + Count Badge + Collapse + Clear All]           │
│  [Score Trend Chart (Canvas)]                            │
│  [History Cards: Score | Verdict | Date | View | Delete] │
├──────────────────────────────────────────────────────────┤
│  FOOTER  [Brand] [Privacy Note]                          │
├──────────────────────────────────────────────────────────┤
│  OVERLAYS: Toast | Confetti Canvas | Camera Modal        │
└──────────────────────────────────────────────────────────┘
```

### 9.2 Design System

| Token | Value |
|---|---|
| Primary Color | `#7c3aed` (Purple) |
| Accent Color | `#06b6d4` (Cyan) |
| Background | `#0a0f1e` (Dark Navy) |
| Surface | `#0f172a` |
| Card | `#1e293b` |
| Border | `rgba(255,255,255,0.08)` |
| Text Primary | `#f1f5f9` |
| Text Secondary | `#94a3b8` |
| Success | `#10b981` (Green) |
| Warning | `#f59e0b` (Amber) |
| Error | `#ef4444` (Red) |
| Font | Inter (UI), JetBrains Mono (code) |
| Border Radius | 8px (sm), 12px (md), 16px (lg) |

---

## 10. Data Design

### 10.1 Analysis Result Object

```javascript
{
  overallScore: Number,          // 0-100
  verdict: String,               // "🎯 Excellent Match" etc.
  verdictClass: String,          // CSS class
  verdictDesc: String,           // Description text
  scores: {
    tech:    { score, label, desc },
    exp:     { score, label, desc },
    role:    { score, label, desc },
    keyword: { score, label, desc }
  },
  skills: {
    matched: String[],           // tech terms found in both
    missing: String[],           // JD terms not in resume
    bonus:   String[]            // resume terms not in JD
  },
  softSkills: {
    matched: String[],
    missing: String[]
  },
  sections: {
    hasSkills: Boolean,
    hasExperience: Boolean,
    hasEducation: Boolean,
    hasSummary: Boolean,
    hasProjects: Boolean,
    hasCerts: Boolean,
    hasAchievements: Boolean
  },
  experience: {
    resumeYears: Number,
    jdMinYears: Number,
    jdMaxYears: Number,
    resumeSeniority: String,
    jdSeniority: String,
    status: "met" | "partial" | "unmet",
    detail: String
  },
  keywords: [{ keyword: String, found: Boolean }],
  recommendations: [{
    priority: "high" | "medium" | "low",
    title: String,
    detail: String
  }],
  summary: String,
  _resumeText: String,           // raw text for diff
  _jdText: String
}
```

### 10.2 History Entry Object (localStorage)

```javascript
{
  id: String,                    // timestamp-based unique ID
  date: String,                  // formatted date string
  score: Number,
  verdict: String,
  verdictClass: String,
  verdictDesc: String,
  tech: Number,                  // techScore
  exp: Number,                   // expScore
  role: Number,                  // roleScore
  keyword: Number,               // keywordScore
  matched: String[],             // matched skills
  missing: String[],             // missing skills
  bonus: String[],
  keywords: String[],
  recommendations: Object[],
  summary: String,
  techDesc: String,
  expDesc: String,
  roleDesc: String,
  keywordDesc: String
}
```

### 10.3 localStorage Schema

| Key | Type | Description |
|---|---|---|
| `resuMatchHistory` | JSON Array | Array of History Entry objects |
| `resuMatchTheme` | String | `"dark"` or `"light"` |

---

## 11. File Handling Design

```
┌─────────────────────────────────────────────────────────────┐
│                   FILE HANDLING MATRIX                      │
├──────────┬──────────────────────┬───────────────────────────┤
│  Format  │  Method              │  Library                  │
├──────────┼──────────────────────┼───────────────────────────┤
│  .txt    │  FileReader          │  Native Browser API       │
│          │  .readAsText()       │                           │
├──────────┼──────────────────────┼───────────────────────────┤
│  .pdf    │  file.arrayBuffer()  │  PDF.js (Mozilla)         │
│          │  pdfjsLib            │  + Web Worker             │
│          │  .getDocument()      │                           │
│          │  .getTextContent()   │                           │
├──────────┼──────────────────────┼───────────────────────────┤
│  .docx   │  file.arrayBuffer()  │  JSZip                    │
│          │  JSZip.loadAsync()   │                           │
│          │  → word/document.xml │                           │
│          │  → strip XML tags    │                           │
│          │  → decode entities   │                           │
├──────────┼──────────────────────┼───────────────────────────┤
│  .doc    │  FileReader          │  Native (best-effort)     │
│          │  .readAsText()       │  ASCII extraction only    │
│          │  + binary stripping  │                           │
├──────────┼──────────────────────┼───────────────────────────┤
│  Camera  │  getUserMedia()      │  Tesseract.js v5          │
│          │  → Canvas capture    │  (LSTM OCR engine)        │
│          │  → Tesseract.OCR()   │                           │
└──────────┴──────────────────────┴───────────────────────────┘
```

---

## 12. History & Persistence Design

```
Analysis Completes
       │
       ▼
saveToHistory(result)
  ├─ Build history entry object
  ├─ Read existing history from localStorage
  ├─ Prepend new entry (newest first)
  ├─ Trim to last 50 entries (prevent overflow)
  └─ Write back to localStorage
       │
       ▼
renderHistory()
  ├─ Read history from localStorage
  ├─ Update count badge (#historyCount)
  ├─ Draw trend chart (_drawTrendChart)
  │    ├─ Canvas gradient fill
  │    ├─ Score line (purple stroke)
  │    └─ Score dots (color by threshold)
  └─ Render history cards
       ├─ Score circle (color by threshold)
       ├─ Verdict + date
       ├─ Tech/Exp/Role/Keyword breakdown
       ├─ Matched/Missing skill tags
       ├─ [View] button → loadHistoryEntry()
       └─ [Delete] button → deleteHistoryEntry()
```

---

## 13. Security & Privacy Design

| Concern | Approach |
|---|---|
| **Data Privacy** | Zero server calls — all processing in browser |
| **File Handling** | Files read locally via FileReader / ArrayBuffer, never uploaded |
| **localStorage** | Only analysis metadata stored, not full resume text |
| **Camera Access** | Requested via `getUserMedia()` with explicit user permission |
| **XSS Prevention** | All dynamic content uses `textContent` / `innerHTML` with sanitized data |
| **CDN Integrity** | Libraries loaded from trusted CDN (jsdelivr.net) |
| **No Cookies** | No cookies, no tracking, no analytics |

---

## 14. Constraints & Assumptions

### Constraints
- **No Backend**: The application is entirely client-side. No API, no database, no server.
- **No Build Tool**: No webpack, Vite, or TypeScript compilation. Pure HTML/CSS/JS.
- **CDN Dependency**: PDF.js, JSZip, and Tesseract.js require internet access on first load.
- **localStorage Limit**: Browsers typically allow 5–10MB per origin.
- **OCR Accuracy**: Tesseract.js accuracy depends on image quality and font clarity.
- **Legacy DOC**: Binary `.doc` (Word 97-2003) format has no reliable client-side parser; best-effort only.

### Assumptions
- Users have a modern browser (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
- Resume and JD text are in English
- Input text is reasonably formatted (not scanned image PDFs without OCR)
- Users understand this is an ATS *simulator*, not a certified HR tool

---

## Appendix A: Module Responsibility Map

| Module / Function | File | Responsibility |
|---|---|---|
| `TECH_TAXONOMY` | app.js | 8-category tech term dictionary with weights |
| `ROLE_KEYWORDS` | app.js | 13 role types with keyword variants |
| `EXP_PATTERNS` | app.js | Regex patterns for year extraction |
| `SENIORITY_LEVELS` | app.js | Seniority tier definitions |
| `normalizeText()` | app.js | Lowercase + punctuation removal |
| `tokenize()` | app.js | Text → unique token set |
| `extractYears()` | app.js | Years of experience extraction |
| `detectSeniority()` | app.js | Seniority level detection |
| `extractTechnologies()` | app.js | Tech term scanning per category |
| `extractKeywords()` | app.js | Important keyword extraction |
| `detectSections()` | app.js | Resume section header detection |
| `extractSoftSkills()` | app.js | Soft skill term matching |
| `analyzeMatch()` | app.js | Core 8-dimension scoring engine |
| `generateRecommendations()` | app.js | Priority-ranked recommendations |
| `generateSummary()` | app.js | Executive summary paragraph |
| `ResuMatchApp` | app.js | UI controller class |
| `ResuMatchApp.init()` | app.js | App bootstrap |
| `ResuMatchApp.bindEvents()` | app.js | All DOM event listeners |
| `ResuMatchApp.initDragDrop()` | app.js | Drag & drop + file input |
| `ResuMatchApp.readFile()` | app.js | File type routing |
| `ResuMatchApp._extractPdfText()` | app.js | PDF.js integration |
| `ResuMatchApp._extractDocxText()` | app.js | JSZip DOCX parsing |
| `ResuMatchApp.runAnalysis()` | app.js | Analysis orchestration |
| `ResuMatchApp.renderResults()` | app.js | Results UI rendering |
| `ResuMatchApp.saveToHistory()` | app.js | localStorage persistence |
| `ResuMatchApp.renderHistory()` | app.js | History panel rendering |
| `ResuMatchApp.loadHistoryEntry()` | app.js | Restore past analysis |
| `ResuMatchApp.deleteHistoryEntry()` | app.js | Remove single entry |
| `ResuMatchApp._drawTrendChart()` | app.js | Canvas trend visualization |
| `ResuMatchApp.exportPdf()` | app.js | Print-to-PDF export |
| `ResuMatchApp.launchConfetti()` | app.js | Canvas confetti animation |
| `ResuMatchApp.showToast()` | app.js | Toast notification system |

---

*Document prepared for Prodapt Project-2 | ResuMatch v1.0 | February 2026*
