import React from 'react';
import { SampleDocument } from '../types';

interface FacsimileDocumentProps {
  doc: SampleDocument;
  maskPii?: boolean;
  scrubbedText?: string;
}

/**
 * Renders crisp, offline-ready HTML/SVG facsimile document sheets in a fixed
 * 800x1060 coordinate space so bounding boxes align with sub-pixel precision.
 */
export const FacsimileDocument: React.FC<FacsimileDocumentProps> = ({
  doc,
  maskPii = false,
  scrubbedText,
}) => {
  const firstPdfPageUrl = doc.pdfPages?.[0]?.imageUrl;
  if (doc.kind === 'custom_upload' && (firstPdfPageUrl || doc.customImageUrl)) {
    const imgHref = firstPdfPageUrl ?? doc.customImageUrl ?? '';
    return (
      <svg
        viewBox="0 0 800 1060"
        className="w-full h-auto block select-none bg-white"
        role="img"
        aria-label={doc.customFileName ?? 'Uploaded document'}
      >
        <rect x="0" y="0" width="800" height="1060" fill="#F8FAFC" />
        <image
          href={imgHref}
          x="24"
          y="24"
          width="752"
          height="1012"
          preserveAspectRatio="xMidYMid meet"
        />
        {maskPii &&
          doc.pdfPiiMasks?.map((mask) => (
            <g key={mask.id}>
              <rect
                x={mask.x}
                y={mask.y}
                width={Math.min(mask.width, 260)}
                height={Math.max(mask.height, 22)}
                rx="4"
                fill="#059669"
              />
              <text
                x={mask.x + 8}
                y={mask.y + Math.max(mask.height, 22) * 0.72}
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {mask.token ?? '[PII_MASKED]'}
              </text>
            </g>
          ))}
        {maskPii && (!doc.pdfPiiMasks || doc.pdfPiiMasks.length === 0) && (
          <g>
            <rect x="44" y="44" width="230" height="36" rx="8" fill="#059669" />
            <text x="159" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
              PII MASKED LOCALLY
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (doc.kind === 'custom_upload') {
    const source = maskPii && scrubbedText ? scrubbedText : doc.rawText;
    const lines = source.split('\n').slice(0, 26);
    return (
      <svg
        viewBox="0 0 800 1060"
        className="w-full h-auto block select-none bg-white"
        role="img"
        aria-label="Uploaded document OCR sheet"
      >
        <rect x="0" y="0" width="800" height="1060" fill="#FFFFFF" />
        <rect x="24" y="24" width="752" height="1012" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="24" y="24" width="752" height="56" rx="8" fill="#0F172A" />
        <text x="48" y="59" fill="#FFFFFF" fontSize="18" fontWeight="700" fontFamily="Inter, sans-serif">
          LOCAL OCR DOCUMENT SHEET — {doc.customFileName ?? 'Uploaded File'}
        </text>
        {lines.map((line, idx) => (
          <text
            key={idx}
            x="48"
            y={124 + idx * 32}
            fill="#1E293B"
            fontSize="15"
            fontFamily="JetBrains Mono, monospace"
          >
            {line.slice(0, 74)}
          </text>
        ))}
      </svg>
    );
  }

  if (doc.kind === 'electricity_bill') {
    return (
      <svg
        viewBox="0 0 800 1060"
        className="w-full h-auto block select-none bg-white"
        role="img"
        aria-label="DGVCL Electricity Bill Facsimile"
      >
        {/* Paper Base */}
        <rect x="0" y="0" width="800" height="1060" fill="#FFFFFF" />
        <rect x="16" y="16" width="768" height="1028" fill="#FCFCFD" stroke="#CBD5E1" strokeWidth="2" />

        {/* Subtle Watermark */}
        <text
          x="400"
          y="550"
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="64"
          fontWeight="800"
          opacity="0.38"
          transform="rotate(-24 400 550)"
          fontFamily="Inter, sans-serif"
        >
          DGVCL BILL COPY
        </text>

        {/* Top Official Utility Banner */}
        <rect x="28" y="28" width="744" height="118" rx="6" fill="#0F172A" />
        <circle cx="82" cy="87" r="32" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
        <path d="M84 65 L69 90 H82 L78 109 L96 83 H83 Z" fill="#FBBF24" />
        <text x="128" y="66" fill="#FFFFFF" fontSize="16.5" fontWeight="800" fontFamily="Inter, sans-serif">
          DAKSHIN GUJARAT VIJ COMPANY LIMITED (DGVCL)
        </text>
        <text x="132" y="92" fill="#94A3B8" fontSize="13.5" fontWeight="600" fontFamily="Inter, sans-serif">
          ELECTRICITY CONSUMPTION BILL • DOMESTIC TARIFF (LTMD-1)
        </text>
        <text x="132" y="118" fill="#38BDF8" fontSize="13" fontWeight="600" fontFamily="JetBrains Mono, monospace">
          Ref: DGVCL/SUR/2026/991420   |   Issue Date: 03 Dec 2026
        </text>
        <rect x="640" y="48" width="112" height="32" rx="4" fill="#059669" />
        <text x="696" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
          SURAT URBAN
        </text>

        {/* Consumer & Billing Info Block (bbox-dgvcl-header: x=34 y=168 w=732 h=112) */}
        <rect x="38" y="172" width="724" height="104" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="54" y="200" fill="#475569" fontSize="12" fontWeight="700">CONSUMER NAME</text>
        <text x="54" y="222" fill={maskPii ? '#059669' : '#0F172A'} fontSize="17" fontWeight="800">
          {maskPii ? '[CITIZEN_NAME]' : 'Rameshbhai Patel'}
        </text>
        <text x="54" y="246" fill="#334155" fontSize="13">14, Shantinagar Society, Adajan, Surat - 395009</text>
        <text x="54" y="266" fill={maskPii ? '#059669' : '#0F172A'} fontSize="13" fontFamily="JetBrains Mono, monospace">
          Registered Mobile: {maskPii ? '[PHONE_1]' : '+91 98250 41920'}
        </text>

        <line x1="455" y1="184" x2="455" y2="266" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="476" y="200" fill="#475569" fontSize="12" fontWeight="700">CONSUMER NO.</text>
        <text x="476" y="224" fill={maskPii ? '#059669' : '#0F172A'} fontSize="20" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          {maskPii ? '[CONSUMER_1]' : '4829104421'}
        </text>
        <text x="476" y="248" fill="#475569" fontSize="12" fontWeight="700">BILLING CYCLE</text>
        <text x="476" y="266" fill="#0F172A" fontSize="14" fontWeight="700">
          Oct–Nov 2026 (60 Days)
        </text>

        {/* Section Title */}
        <text x="42" y="324" fill="#0F172A" fontSize="14" fontWeight="800" letterSpacing="0.8">
          METER READING &amp; HISTORICAL BASELINE
        </text>
        <line x1="42" y1="332" x2="758" y2="332" stroke="#0F172A" strokeWidth="1.5" />

        {/* Meter Reading Block (bbox-meter-jump: x=34 y=344 w=732 h=124) */}
        <rect x="38" y="348" width="724" height="116" rx="4" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="56" y="374" fill="#64748B" fontSize="12" fontWeight="700">METER NO.</text>
        <text x="56" y="396" fill="#0F172A" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono, monospace">GUJ-883412</text>

        <text x="215" y="374" fill="#64748B" fontSize="12" fontWeight="700">PREVIOUS READING</text>
        <text x="215" y="396" fill="#0F172A" fontSize="18" fontWeight="800" fontFamily="JetBrains Mono, monospace">14,210 kWh</text>

        <text x="405" y="374" fill="#64748B" fontSize="12" fontWeight="700">CURRENT READING</text>
        <text x="405" y="396" fill="#DC2626" fontSize="18" fontWeight="800" fontFamily="JetBrains Mono, monospace">14,890 kWh</text>

        <text x="595" y="374" fill="#64748B" fontSize="12" fontWeight="700">BILLED UNITS</text>
        <text x="595" y="396" fill="#DC2626" fontSize="20" fontWeight="800" fontFamily="JetBrains Mono, monospace">680 kWh</text>

        <line x1="56" y1="416" x2="742" y2="416" stroke="#FDE68A" strokeWidth="1.5" />
        <text x="56" y="444" fill="#92400E" fontSize="14" fontWeight="700">
          Historical 6-Cycle Average Consumption: 210 kWh (~₹1,420.00 / cycle)
        </text>
        <rect x="615" y="425" width="130" height="26" rx="4" fill="#DC2626" />
        <text x="680" y="442" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">
          3.2x SPIKE JUMP
        </text>

        {/* Charge Breakdown Table */}
        <text x="42" y="502" fill="#0F172A" fontSize="14" fontWeight="800" letterSpacing="0.8">
          CHARGE BREAKDOWN (LTMD-1 DOMESTIC SLAB)
        </text>
        <rect x="38" y="514" width="724" height="34" fill="#E2E8F0" />
        <text x="54" y="536" fill="#0F172A" fontSize="13" fontWeight="800">DESCRIPTION</text>
        <text x="540" y="536" fill="#0F172A" fontSize="13" fontWeight="800">BASIS</text>
        <text x="742" y="536" textAnchor="end" fill="#0F172A" fontSize="13" fontWeight="800">AMOUNT (₹)</text>

        <rect x="38" y="548" width="724" height="38" fill="#FFFFFF" stroke="#E2E8F0" />
        <text x="54" y="572" fill="#1E293B" fontSize="14">Energy Charges + Fixed Charge + FPPPA + Electricity Duty</text>
        <text x="540" y="572" fill="#475569" fontSize="13" fontFamily="JetBrains Mono, monospace">680 kWh</text>
        <text x="742" y="572" textAnchor="end" fill="#0F172A" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace">₹6,130.00</text>

        {/* Late Surcharge Row (bbox-late-surcharge: x=34 y=590 w=732 h=54) */}
        <rect x="38" y="594" width="724" height="46" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1.5" />
        <text x="54" y="616" fill="#991B1B" fontSize="14" fontWeight="700">
          Late Payment Surcharge (Prematurely added prior to 18 Dec 2026)
        </text>
        <text x="54" y="633" fill="#B91C1C" fontSize="11.5">
          *Applied before due date expiry
        </text>
        <text x="742" y="622" textAnchor="end" fill="#DC2626" fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          ₹350.00
        </text>

        {/* Total Billed Row (bbox-total-billed: x=34 y=660 w=732 h=92) */}
        <rect x="38" y="664" width="724" height="84" rx="4" fill="#0F172A" />
        <text x="58" y="698" fill="#CBD5E1" fontSize="13" fontWeight="700">TOTAL AMOUNT PAYABLE (BILLED)</text>
        <text x="58" y="726" fill="#94A3B8" fontSize="12.5">
          Estimated Fair Baseline: ₹1,770.00 | Disputed Excess: ₹4,710.00
        </text>
        <text x="740" y="718" textAnchor="end" fill="#FFFFFF" fontSize="30" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          ₹6,480.00
        </text>

        {/* Due Date & Disconnection Clause (bbox-due-date: x=34 y=786 w=732 h=92) */}
        <rect x="38" y="790" width="724" height="84" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
        <text x="56" y="818" fill="#0F172A" fontSize="15" fontWeight="800">
          DUE DATE FOR PAYMENT: 18 Dec 2026
        </text>
        <text x="56" y="842" fill="#334155" fontSize="13">
          Notice: Non-payment by 18 Dec 2026 may attract supply disconnection under Sec. 56, Electricity Act 2003.
        </text>
        <text x="56" y="862" fill="#059669" fontSize="12.5" fontWeight="700">
          Consumer Right: Tender 6-cycle avg (₹1,420) under protest before 18 Dec to halt disconnection.
        </text>

        {/* Footer Barcode & Seal */}
        <g transform="translate(46, 912)">
          {[0, 6, 10, 18, 22, 30, 34, 40, 48, 52, 60, 66, 72, 80, 84, 92, 96, 104, 112, 116, 126, 134, 140, 148, 154, 162, 170].map((bx, i) => (
            <rect key={i} x={bx} y="0" width={i % 3 === 0 ? 4 : 2} height="54" fill="#0F172A" />
          ))}
          <text x="0" y="72" fill="#64748B" fontSize="11" fontFamily="JetBrains Mono, monospace">
            {maskPii ? '[CONSUMER_1]-DGVCL-20261203-6480' : '4829104421-DGVCL-20261203-6480'}
          </text>
        </g>

        <circle cx="670" cy="948" r="44" fill="none" stroke="#0F172A" strokeWidth="2" strokeDasharray="4 3" />
        <text x="670" y="944" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="800">DGVCL BILLING</text>
        <text x="670" y="958" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="800">SYSTEM VERIFIED</text>
      </svg>
    );
  }

  if (doc.kind === 'kyc_scam') {
    return (
      <svg
        viewBox="0 0 800 1060"
        className="w-full h-auto block select-none bg-white"
        role="img"
        aria-label="Suspicious Fake KYC Freeze Notice Facsimile"
      >
        <rect x="0" y="0" width="800" height="1060" fill="#FFFFFF" />
        <rect x="16" y="16" width="768" height="1028" fill="#FFFCFC" stroke="#FCA5A5" strokeWidth="2" />

        {/* Watermark */}
        <text
          x="400"
          y="550"
          textAnchor="middle"
          fill="#FEE2E2"
          fontSize="60"
          fontWeight="800"
          opacity="0.65"
          transform="rotate(-24 400 550)"
          fontFamily="Inter, sans-serif"
        >
          UNVERIFIED NOTICE
        </text>

        {/* Fake Header (bbox-scam-header: x=34 y=62 w=732 h=112) */}
        <rect x="38" y="66" width="724" height="104" rx="6" fill="#7F1D1D" />
        <text x="400" y="96" textAnchor="middle" fill="#FECACA" fontSize="13" fontWeight="800" letterSpacing="2">
          URGENT REGULATORY NOTICE — FINAL WARNING
        </text>
        <text x="400" y="128" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800">
          JOINT SBI / RBI CENTRAL KYC COMPLIANCE CELL
        </text>
        <text x="400" y="154" textAnchor="middle" fill="#FDE68A" fontSize="13" fontFamily="JetBrains Mono, monospace">
          Ref No: RBI-SBI/KYC/2026/FREEZE-772   |   Date: 05 Dec 2026
        </text>

        {/* Victim PII Block (bbox-scam-pii: x=34 y=230 w=732 h=84) */}
        <rect x="38" y="234" width="724" height="76" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="58" y="262" fill="#475569" fontSize="12" fontWeight="700">ADDRESSED TO ACCOUNT HOLDER</text>
        <text x="58" y="288" fill={maskPii ? '#059669' : '#0F172A'} fontSize="18" fontWeight="800">
          {maskPii ? '[CITIZEN_NAME]' : 'Rajesh Kumar Sharma'}
        </text>
        <text x="380" y="262" fill="#475569" fontSize="12" fontWeight="700">ACCOUNT NO.</text>
        <text x="380" y="288" fill={maskPii ? '#059669' : '#0F172A'} fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          {maskPii ? '[ACCT_1]' : '30948271654'}
        </text>
        <text x="580" y="262" fill="#475569" fontSize="12" fontWeight="700">LINKED PAN</text>
        <text x="580" y="288" fill={maskPii ? '#059669' : '#0F172A'} fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          {maskPii ? '[PAN_1]' : 'ABCDE1234F'}
        </text>

        {/* Threat & Panic Deadline Block (bbox-scam-deadline: x=34 y=392 w=732 h=146) */}
        <rect x="38" y="396" width="724" height="138" rx="6" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
        <text x="58" y="428" fill="#991B1B" fontSize="16" fontWeight="800">
          NOTICE OF IMMINENT PERMANENT ACCOUNT FREEZE
        </text>
        <text x="58" y="456" fill="#1E293B" fontSize="14">
          Your savings account {maskPii ? '[ACCT_1]' : '30948271654'} has been flagged for incomplete Central KYC verification.
        </text>
        <text x="58" y="482" fill="#DC2626" fontSize="15" fontWeight="800">
          To prevent PERMANENT ACCOUNT FREEZE within 24 HOURS, you must remit a
        </text>
        <text x="58" y="510" fill="#DC2626" fontSize="16" fontWeight="800">
          mandatory refundable "KYC Reactivation Fee" of ₹4,999.00 immediately.
        </text>

        {/* Fraudulent UPI & Link Block (bbox-scam-upi: x=34 y=604 w=732 h=158) */}
        <rect x="38" y="608" width="724" height="150" rx="6" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
        <text x="58" y="638" fill="#92400E" fontSize="14" fontWeight="800" letterSpacing="0.8">
          INSTANT VERIFICATION PAYMENT CHANNEL (UNOFFICIAL)
        </text>
        <text x="58" y="672" fill="#0F172A" fontSize="15" fontWeight="700">UPI Handle:</text>
        <text x="165" y="672" fill="#DC2626" fontSize="18" fontWeight="800" fontFamily="JetBrains Mono, monospace">
          rbi-kyc-verify@okicici
        </text>
        <text x="58" y="704" fill="#0F172A" fontSize="15" fontWeight="700">Web Link:</text>
        <text x="165" y="704" fill="#DC2626" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace" textDecoration="underline">
          http://sbi-kyc-update-alert.in/pay
        </text>
        <text x="58" y="738" fill="#78350F" fontSize="13">
          Failure to pay ₹4,999 within 24 hours will result in permanent blocking without branch appeal.
        </text>

        {/* Fake QR Graphic inside the UPI box */}
        <g transform="translate(625, 625)">
          <rect x="0" y="0" width="112" height="112" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <rect x="12" y="12" width="26" height="26" fill="none" stroke="#0F172A" strokeWidth="4" />
          <rect x="20" y="20" width="10" height="10" fill="#0F172A" />
          <rect x="74" y="12" width="26" height="26" fill="none" stroke="#0F172A" strokeWidth="4" />
          <rect x="82" y="20" width="10" height="10" fill="#0F172A" />
          <rect x="12" y="74" width="26" height="26" fill="none" stroke="#0F172A" strokeWidth="4" />
          <rect x="20" y="82" width="10" height="10" fill="#0F172A" />
          <rect x="48" y="48" width="16" height="16" fill="#DC2626" />
          <text x="56" y="106" textAnchor="middle" fill="#DC2626" fontSize="9" fontWeight="800">FAKE UPI QR</text>
        </g>

        {/* Footer Caution */}
        <rect x="38" y="830" width="724" height="90" rx="6" fill="#F1F5F9" stroke="#CBD5E1" />
        <text x="58" y="862" fill="#0F172A" fontSize="13" fontWeight="700">
          FORENSIC RED FLAGS DETECTED BY NYAYASETU:
        </text>
        <text x="58" y="886" fill="#475569" fontSize="12.5">
          • Non-HTTPS ".in" lookalike URL • Third-party @okicici UPI handle • Impossible SBI+RBI joint cell
        </text>
        <text x="58" y="906" fill="#475569" fontSize="12.5">
          • RBI Guidelines prohibit any fee or UPI payment to avoid KYC account freeze.
        </text>
      </svg>
    );
  }

  // Sample 3: Bank Hidden Penalty & Auto-Debit Notice (HDFC)
  return (
    <svg
      viewBox="0 0 800 1060"
      className="w-full h-auto block select-none bg-white"
      role="img"
      aria-label="HDFC Bank Hidden Penalty Notice Facsimile"
    >
      <rect x="0" y="0" width="800" height="1060" fill="#FFFFFF" />
      <rect x="16" y="16" width="768" height="1028" fill="#FCFCFD" stroke="#CBD5E1" strokeWidth="2" />

      {/* Corporate Bank Header */}
      <rect x="28" y="28" width="744" height="114" rx="6" fill="#0F172A" />
      <rect x="52" y="54" width="44" height="44" rx="4" fill="#DC2626" />
      <rect x="64" y="66" width="20" height="20" fill="#FFFFFF" />
      <text x="114" y="72" fill="#FFFFFF" fontSize="22" fontWeight="800">
        HDFC BANK LIMITED
      </text>
      <text x="114" y="96" fill="#94A3B8" fontSize="13" fontWeight="600" letterSpacing="1">
        RETAIL BANKING OPERATIONS • ACCOUNT SERVICE CHARGES INTIMATION
      </text>
      <text x="114" y="122" fill="#38BDF8" fontSize="12.5" fontFamily="JetBrains Mono, monospace">
        Registered Office: HDFC Bank House, Senapati Bapat Marg, Mumbai - 400013
      </text>

      {/* Bank Reference & Customer Block (bbox-bank-header: x=34 y=162 w=732 h=110) */}
      <rect x="38" y="166" width="724" height="102" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="56" y="194" fill="#475569" fontSize="12" fontWeight="700">CUSTOMER NAME</text>
      <text x="56" y="218" fill={maskPii ? '#059669' : '#0F172A'} fontSize="18" fontWeight="800">
        {maskPii ? '[CITIZEN_NAME]' : 'Meera Deshmukh'}
      </text>
      <text x="56" y="246" fill={maskPii ? '#059669' : '#334155'} fontSize="13" fontFamily="JetBrains Mono, monospace">
        Mobile: {maskPii ? '[PHONE_1]' : '+91 98201 77412'}   |   Issue Date: 01 Dec 2026
      </text>

      <line x1="430" y1="178" x2="430" y2="256" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="452" y="194" fill="#475569" fontSize="12" fontWeight="700">NOTICE REFERENCE</text>
      <text x="452" y="216" fill="#0F172A" fontSize="15" fontWeight="800" fontFamily="JetBrains Mono, monospace">
        HDFC/CHG/2026/8841
      </text>
      <text x="452" y="240" fill="#475569" fontSize="12" fontWeight="700">SAVINGS ACCOUNT NO.</text>
      <text x="452" y="258" fill={maskPii ? '#059669' : '#0F172A'} fontSize="16" fontWeight="800" fontFamily="JetBrains Mono, monospace">
        {maskPii ? '[ACCT_1]' : '501002948172'}
      </text>

      {/* Section Title */}
      <text x="42" y="320" fill="#0F172A" fontSize="14" fontWeight="800" letterSpacing="0.8">
        SUMMARY OF CUMULATIVE PENALTY LEVIED
      </text>
      <line x1="42" y1="328" x2="758" y2="328" stroke="#0F172A" strokeWidth="1.5" />

      {/* Penalty Breakdown (bbox-bank-penalty: x=34 y=344 w=732 h=146) */}
      <rect x="38" y="348" width="724" height="138" rx="4" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5" />
      <text x="58" y="382" fill="#1E293B" fontSize="14.5" fontWeight="600">
        Monthly Average Balance (MAB) Non-Maintenance Penalty (Q3 Cumulative)
      </text>
      <text x="738" y="382" textAnchor="end" fill="#0F172A" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        ₹1,000.00
      </text>

      <text x="58" y="416" fill="#475569" fontSize="14">
        Applicable Goods &amp; Services Tax (GST @ 18%)
      </text>
      <text x="738" y="416" textAnchor="end" fill="#0F172A" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        ₹180.00
      </text>

      <line x1="58" y1="434" x2="738" y2="434" stroke="#FCD34D" strokeWidth="1.5" />
      <text x="58" y="466" fill="#92400E" fontSize="16" fontWeight="800">
        TOTAL AUTO-DEBITED / RECOVERABLE PENALTY
      </text>
      <text x="738" y="468" textAnchor="end" fill="#B45309" fontSize="24" fontWeight="800" fontFamily="JetBrains Mono, monospace">
        ₹1,180.00
      </text>

      {/* Missing Prior Intimation Admission (bbox-bank-nointimation: x=34 y=540 w=732 h=120) */}
      <rect x="38" y="544" width="724" height="112" rx="4" fill="#FEF2F2" stroke="#EF4444" strokeWidth="1.5" />
      <text x="58" y="574" fill="#991B1B" fontSize="13.5" fontWeight="800" letterSpacing="0.5">
        REMARKS &amp; INTIMATION LOG (REGULATORY NON-COMPLIANCE):
      </text>
      <text x="58" y="602" fill="#1E293B" fontSize="14">
        Cumulative charges applied directly via system batch run on 28 Nov 2026
      </text>
      <text x="58" y="626" fill="#DC2626" fontSize="14.5" fontWeight="800">
        without prior 30-day SMS or Email shortfall intimation due to alert-gateway sync delay.
      </text>

      {/* Ombudsman Window (bbox-bank-ombudsman: x=34 y=710 w=732 h=120) */}
      <rect x="38" y="714" width="724" height="112" rx="4" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
      <text x="58" y="744" fill="#1E40AF" fontSize="13.5" fontWeight="800" letterSpacing="0.5">
        GRIEVANCE REDRESSAL &amp; RBI OMBUDSMAN ESCALATION:
      </text>
      <text x="58" y="772" fill="#1E293B" fontSize="13.5">
        1. File written refund complaint with Bank Nodal Officer within 30 days (by 31 Dec 2026).
      </text>
      <text x="58" y="798" fill="#1E3A8A" fontSize="13.5" fontWeight="700">
        2. Escalate under Reserve Bank – Integrated Ombudsman Scheme (RB-IOS), 2026
      </text>
      <text x="58" y="818" fill="#1E40AF" fontSize="13" fontFamily="JetBrains Mono, monospace">
        Portal: cms.rbi.org.in   |   Toll-Free Helpline: 14448   |   90-Day Escalation Window
      </text>

      {/* Bank Signature / Footer */}
      <line x1="38" y1="885" x2="762" y2="885" stroke="#CBD5E1" strokeWidth="1" />
      <text x="42" y="920" fill="#64748B" fontSize="12">
        This is a system-generated retail banking notice. Always verify charges on official NetBanking statements.
      </text>
      <rect x="570" y="902" width="188" height="44" rx="4" fill="#F8FAFC" stroke="#94A3B8" />
      <text x="664" y="922" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">
        HDFC RETAIL OPERATIONS
      </text>
      <text x="664" y="938" textAnchor="middle" fill="#64748B" fontSize="10">
        AUTHORIZED ELECTRONIC NOTICE
      </text>
    </svg>
  );
};
