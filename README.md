# NyayaSetu — Privacy-First Vernacular Bill & Notice Decoder

**NyayaSetu** is a 100% client-side, offline-capable React + TypeScript + Tailwind CSS web application for Indian citizens to audit utility bills, detect bank/KYC scams, verify regulatory penalties, and generate formal dispute letters in English and regional languages.

## Key Modules

1. **Zero-Leak Client-Side PII Scrubber (`src/utils/piiScrubber.ts`)**
   - Detects and masks Indian Bank Account numbers (`[ACCT_1]`), PAN cards (`[PAN_1]`), mobile numbers (`[PHONE_1]`), and utility Consumer IDs (`[CONSUMER_1]`) locally in the browser.
   - Includes a live **Inspect Scrubbed Cloud Payload vs. Local Original** diff viewer.

2. **Split-Screen Document Viewer & Bounding-Box Grounding (`src/components/DocumentViewer.tsx`, `src/components/FacsimileDocument.tsx`)**
   - Renders offline SVG facsimile document sheets (`800×1060`) with interactive `[x, y, width, height]` bounding boxes synced to insight cards and audit flags with a **Source Line Verified** badge.

3. **Deterministic Math & Regulatory "Trap" Auditor (`src/utils/auditEngine.ts`)**
   - Audits DGVCL electricity meter spikes and premature late surcharges, flags fake SBI/RBI KYC phishing notices, and checks bank penalties against **RB-IOS, 2026** prior-intimation rules.

4. **4-Card Vernacular Breakdown & Live Voice Readout (`src/components/VernacularBreakdown.tsx`)**
   - Translates findings across **English**, **हिन्दी (Hindi)**, **ગુજરાતી (Gujarati)**, and **मराठी (Marathi)** with `window.speechSynthesis` audio playback.

5. **One-Click Formal Dispute Letter Drafter (`src/components/DisputeLetterModal.tsx`)**
   - Re-hydrates masked PII locally inside the browser into printable/copyable grievance letters in English and Gujarati/Hindi.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
