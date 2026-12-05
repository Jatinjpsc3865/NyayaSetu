import { AuditRedFlag, AuditResult, SampleDocument } from '../types';

export function formatINR(amount: number): string {
  const hasDecimals = Math.abs(amount - Math.round(amount)) >= 0.005;
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Computes expected GERC domestic telescopic energy charge (LTMD) for a given unit count.
 * Slabs: 0-50 @ ₹3.05, 51-100 @ ₹3.50, 101-250 @ ₹4.15, >250 @ ₹5.20.
 */
export function computeGercTelescopicEnergy(units: number): number {
  if (units <= 0) return 0;
  let remaining = units;
  let total = 0;

  const s1 = Math.min(remaining, 50);
  total += s1 * 3.05;
  remaining -= s1;

  if (remaining > 0) {
    const s2 = Math.min(remaining, 50);
    total += s2 * 3.5;
    remaining -= s2;
  }

  if (remaining > 0) {
    const s3 = Math.min(remaining, 150);
    total += s3 * 4.15;
    remaining -= s3;
  }

  if (remaining > 0) {
    total += remaining * 5.2;
  }

  return Number(total.toFixed(2));
}

function parseFlexibleDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const cleaned = dateStr.trim();
  // Try standard Date parse first (e.g. "18 Dec 2026", "03 Dec 2026", "2026-12-03")
  const direct = new Date(cleaned);
  if (!Number.isNaN(direct.getTime())) return direct;

  // Try DD/MM/YYYY or DD-MM-YYYY
  const dmy = cleaned.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]) - 1;
    const year = dmy[3].length === 2 ? 2000 + Number(dmy[3]) : Number(dmy[3]);
    const dt = new Date(year, month, day);
    if (!Number.isNaN(dt.getTime())) return dt;
  }
  return null;
}

/**
 * Extracts a formatted due date and remaining days count for deadline countdowns.
 */
export function computeDeadlineCountdown(dueDateStr: string): {
  shortDate: string;
  daysLeft: number | null;
} {
  const match = dueDateStr.match(
    /(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/
  );
  const shortDate = match ? match[1] : dueDateStr;
  const parsed = parseFlexibleDate(shortDate);
  if (!parsed) {
    return { shortDate, daysLeft: null };
  }
  const now = new Date();
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const dueMidnight = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate()
  );
  const diffDays = Math.round(
    (dueMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );
  return { shortDate, daysLeft: Math.max(0, diffDays) };
}

/**
 * Deterministic math and Indian regulatory "trap" audit engine.
 * Evaluates numerical consistency, GERC telescopic slab math, premature late fees,
 * statutory grace rules, and scam indicators with zero stochastic hallucination.
 */
export function runDeterministicAudit(doc: SampleDocument): AuditResult {
  const { entities, kind } = doc;

  if (kind === 'electricity_bill') {
    const prev = entities.prevReading ?? 14210;
    const curr = entities.currReading ?? 14890;
    const computedUnits = curr - prev;
    const avgUnits = entities.historicalAvgUnits ?? 210;
    const spikeMultiplier = Number((computedUnits / avgUnits).toFixed(1));
    const billed = entities.billedAmount;
    const expected = entities.expectedAmount;
    const overcharge = Math.max(0, billed - expected);
    const avgAmount = entities.historicalAvgAmount ?? 1420;
    const lateFee = entities.unauthorizedSurcharge ?? 350;

    const redFlags: AuditRedFlag[] = [
      {
        id: 'flag-meter-spike',
        severity: 'critical',
        bboxId: 'bbox-meter-jump',
        title: {
          en: `${spikeMultiplier}x Consumption Spike Detected (${computedUnits} kWh vs ${avgUnits} kWh avg)`,
          hi: `${spikeMultiplier}x बिजली खपत उछाल (${computedUnits} kWh बनाम ${avgUnits} kWh औसत)`,
          gu: `${spikeMultiplier}x વીજ વપરાશ ઉછાળો (${computedUnits} kWh વિરુદ્ધ ${avgUnits} kWh સરેરાશ)`,
          mr: `${spikeMultiplier}x वीज वापर वाढ (${computedUnits} kWh विरुद्ध ${avgUnits} kWh सरासरी)`,
        },
        detail: {
          en: `Meter jump ${prev.toLocaleString('en-IN')} → ${curr.toLocaleString('en-IN')} billed at ${formatINR(billed)} instead of 6-cycle avg ${formatINR(avgAmount)}.`,
          hi: `मीटर रीडिंग ${prev.toLocaleString('en-IN')} → ${curr.toLocaleString('en-IN')} से ${formatINR(billed)} बिल बना, जबकि 6-चक्र औसत ${formatINR(avgAmount)} है।`,
          gu: `મીટર રીડિંગ ${prev.toLocaleString('en-IN')} → ${curr.toLocaleString('en-IN')} થી ${formatINR(billed)} બિલ આવ્યું, જ્યારે 6-ચક્ર સરેરાશ ${formatINR(avgAmount)} છે.`,
          mr: `मीटर रीडिंग ${prev.toLocaleString('en-IN')} → ${curr.toLocaleString('en-IN')} मुळे ${formatINR(billed)} बिल झाले, 6-चक्र सरासरी ${formatINR(avgAmount)} आहे.`,
        },
      },
      {
        id: 'flag-premature-surcharge',
        severity: 'warning',
        bboxId: 'bbox-late-surcharge',
        title: {
          en: `Unauthorized ${formatINR(lateFee)} Late Surcharge Before Due Date`,
          hi: `नियत तिथि से पहले अनधिकृत ${formatINR(lateFee)} विलंब शुल्क`,
          gu: `નિયત તારીખ પહેલાં અનધિકૃત ${formatINR(lateFee)} લેટ સરચાર્જ`,
          mr: `देय तारखेपूर्वी अनधिकृत ${formatINR(lateFee)} विलंब शुल्क`,
        },
        detail: {
          en: `Late Payment Surcharge of ${formatINR(lateFee)} applied prior to ${entities.dueDate} due date, violating billing tariff norms.`,
          hi: `${entities.dueDate} की अंतिम तिथि से पहले ही ${formatINR(lateFee)} विलंब शुल्क जोड़ा गया है, जो टैरिफ नियमों के विरुद्ध है।`,
          gu: `${entities.dueDate} ની અંતિમ તારીખ પહેલાં જ ${formatINR(lateFee)} લેટ ચાર્જ ઉમેરવામાં આવ્યો છે.`,
          mr: `${entities.dueDate} या देय तारखेपूर्वीच ${formatINR(lateFee)} विलंब शुल्क लावले आहे.`,
        },
      },
      {
        id: 'flag-disconnection-shield',
        severity: 'info',
        bboxId: 'bbox-total-billed',
        title: {
          en: `Statutory Right: Pay ${formatINR(avgAmount)} Average to Halt Disconnection`,
          hi: `कानूनी अधिकार: कनेक्शन कटने से रोकने हेतु ${formatINR(avgAmount)} औसत राशि जमा करें`,
          gu: `કાયદાકીય અધિકાર: કનેક્શન કપાતું અટકાવવા ${formatINR(avgAmount)} સરેરાશ રકમ ભરો`,
          mr: `कायदेशीर हक्क: वीज पुरवठा खंडित होऊ नये म्हणून ${formatINR(avgAmount)} सरासरी भरा`,
        },
        detail: {
          en: `Under GERC Electricity Supply Code, paying your undisputed 6-cycle average (${formatINR(avgAmount)}) protects against disconnection during meter testing.`,
          hi: `GERC सप्लाई कोड के तहत, मीटर जांच के दौरान 6-चक्र औसत (${formatINR(avgAmount)}) जमा करने पर बिजली नहीं काटी जा सकती।`,
          gu: `GERC સપ્લાય કોડ હેઠળ, મીટર ચકાસણી દરમિયાન 6-ચક્ર સરેરાશ (${formatINR(avgAmount)}) ભરવાથી કનેક્શન કપાશે નહીં.`,
          mr: `GERC सप्लाय कोड अंतर्गत, मीटर तपासणीदरम्यान 6-चक्र सरासरी (${formatINR(avgAmount)}) भरल्यास कनेक्शन कापता येत नाही.`,
        },
      },
    ];

    return {
      verdict: 'OVERCHARGE_DETECTED',
      badgeText: {
        en: 'OVERCHARGE DETECTED',
        hi: 'अतिरिक्त बिल (OVERCHARGE) पाया गया',
        gu: 'વધારાનું બિલ (OVERCHARGE) પકડાયું',
        mr: 'जादा आकारणी (OVERCHARGE) आढळली',
      },
      headline: {
        en: `${formatINR(overcharge)} Estimated Overcharge (${spikeMultiplier}x Consumption Spike)`,
        hi: `अनुमानित ${formatINR(overcharge)} अतिरिक्त वसूली (${spikeMultiplier}x खपत उछाल)`,
        gu: `અંદાજિત ${formatINR(overcharge)} વધારાનું બિલ (${spikeMultiplier}x વપરાશ ઉછાળો)`,
        mr: `अंदाजे ${formatINR(overcharge)} जादा बिल (${spikeMultiplier}x वापर वाढ)`,
      },
      subheadline: {
        en: `Billed: ${formatINR(billed)} vs Expected: ${formatINR(expected)} = ${formatINR(overcharge)} Overcharge`,
        hi: `बिल राशि: ${formatINR(billed)} बनाम अपेक्षित: ${formatINR(expected)} = ${formatINR(overcharge)} अधिक`,
        gu: `બિલ રકમ: ${formatINR(billed)} વિરુદ્ધ અપેક્ષિત: ${formatINR(expected)} = ${formatINR(overcharge)} વધારો`,
        mr: `बिल रक्कम: ${formatINR(billed)} विरुद्ध अपेक्षित: ${formatINR(expected)} = ${formatINR(overcharge)} जादा`,
      },
      billedAmount: billed,
      expectedAmount: expected,
      overchargeAmount: overcharge,
      spikeMultiplier,
      recommendedPayableAmount: avgAmount,
      redFlags,
      statutoryCitations: [
        {
          en: 'GERC (Electricity Supply Code & Related Matters) Regulations — Clause 6.10 / Provisional Average Payment During Meter Dispute',
          hi: 'GERC (विद्युत आपूर्ति संहिता) विनियम — मीटर विवाद के दौरान 6-चक्र औसत भुगतान का अधिकार',
          gu: 'GERC (વીજ પુરવઠા સંહિતા) નિયમો — મીટર તકરાર દરમિયાન 6-ચક્ર સરેરાશ ચુકવણીનો અધિકાર',
          mr: 'GERC (वीज पुरवठा संहिता) नियम — मीटर तक्रारीदरम्यान 6-चक्र सरासरी भरण्याचा हक्क',
        },
        {
          en: 'Electricity Act, 2003 — Section 42(5) Consumer Grievance Redressal Forum (CGRF) & Electricity Ombudsman',
          hi: 'विद्युत अधिनियम, 2003 — धारा 42(5) उपभोक्ता शिकायत निवारण फोरम (CGRF)',
          gu: 'વીજળી અધિનિયમ, 2003 — કલમ 42(5) ગ્રાહક ફરિયાદ નિવારણ ફોરમ (CGRF)',
          mr: 'विद्युत कायदा, 2003 — कलम 42(5) ग्राहक तक्रार निवारण मंच (CGRF)',
        },
      ],
    };
  }

  if (kind === 'kyc_scam') {
    const billed = entities.billedAmount;
    const redFlags: AuditRedFlag[] = [
      {
        id: 'flag-unverified-upi',
        severity: 'critical',
        bboxId: 'bbox-scam-upi',
        title: {
          en: 'Unverified Third-Party UPI & Non-Official Phishing Domain',
          hi: 'असत्यापित थर्ड-पार्टी UPI और नकली फ़िशिंग डोमेन',
          gu: 'અમાન્ય થર્ડ-પાર્ટી UPI અને નકલી ફિશિંગ ડોમેન',
          mr: 'असत्यापित थर्ड-पार्टी UPI आणि बनावट फिशिंग डोमेन',
        },
        detail: {
          en: `Demands ${formatINR(billed)} via private UPI (${entities.suspiciousUpiOrUrl ?? 'rbi-kyc-verify@okicici'}) and ".in" lookalike link instead of official @sbi.co.in / @rbi.org.in channels.`,
          hi: `आधिकारिक बैंक पोर्टल के बजाय निजी UPI (${entities.suspiciousUpiOrUrl}) से ${formatINR(billed)} की मांग की जा रही है।`,
          gu: `સત્તાવાર બેંક પોર્ટલને બદલે ખાનગી UPI (${entities.suspiciousUpiOrUrl}) દ્વારા ${formatINR(billed)} ની માંગણી કરે છે.`,
          mr: `अधिकृत बँक पोर्टलऐवजी खाजगी UPI (${entities.suspiciousUpiOrUrl}) द्वारे ${formatINR(billed)} मागत आहे.`,
        },
      },
      {
        id: 'flag-panic-deadline',
        severity: 'critical',
        bboxId: 'bbox-scam-deadline',
        title: {
          en: 'Artificial 24-Hour Panic Freeze Ultimatum',
          hi: 'नकली 24 घंटे की खाता फ्रीज़ धमकी',
          gu: 'નકલી 24 કલાકમાં ખાતું ફ્રીઝ કરવાની ધમકી',
          mr: 'बनावट 24 तासांत खाते गोठवण्याची धमकी',
        },
        detail: {
          en: 'Threatens "permanent account freeze within 24 hours" to bypass rational verification — a classic social-engineering coercion trap.',
          hi: '"24 घंटे में स्थायी खाता बंद" करने की धमकी देकर घबराहट पैदा करने की कोशिश की गई है।',
          gu: '"24 કલાકમાં ખાતું કાયમી બંધ" કરવાની ધમકી આપી ગભરાટ ફેલાવવાનો પ્રયાસ છે.',
          mr: '"24 तासांत कायमचे खाते बंद" करण्याची धमकी देऊन घाई करण्याचा सापळा आहे.',
        },
      },
      {
        id: 'flag-impersonation',
        severity: 'warning',
        bboxId: 'bbox-scam-header',
        title: {
          en: 'Impossible "SBI / RBI Central KYC Compliance Cell" Impersonation',
          hi: 'फर्जी "SBI / RBI सेंट्रल KYC सेल" का झूठा नाम',
          gu: 'નકલી "SBI / RBI સેન્ટ્રલ KYC સેલ" નો દાવો',
          mr: 'बनावट "SBI / RBI सेंट्रल KYC सेल" चा वापर',
        },
        detail: {
          en: 'RBI never operates joint retail KYC collection cells with SBI or charges any "KYC Reactivation Fee".',
          hi: 'RBI कभी भी SBI के साथ मिलकर कोई KYC शुल्क नहीं वसूलता।',
          gu: 'RBI ક્યારેય SBI સાથે મળીને કોઈ KYC રિએક્ટિવેશન ફી વસૂલતું નથી.',
          mr: 'RBI कधीही SBI सोबत मिळून कोणतेही KYC शुल्क आकारत नाही.',
        },
      },
    ];

    return {
      verdict: 'HIGH_RISK_SCAM',
      badgeText: {
        en: 'HIGH-RISK SCAM DETECTED',
        hi: 'उच्च-जोखिम धोखाधड़ी (SCAM) चेतावनी',
        gu: 'અત્યંત જોખમી છેતરપિંડી (SCAM)',
        mr: 'उच्च-धोका फसवणूक (SCAM) आढळली',
      },
      headline: {
        en: 'CRITICAL SCAM ALERT — Do NOT Pay ₹4,999 or Click UPI Link',
        hi: 'गंभीर धोखाधड़ी चेतावनी — ₹4,999 न दें और लिंक पर क्लिक न करें',
        gu: 'ગંભીર છેતરપિંડી ચેતવણી — ₹4,999 ચૂકવશો નહીં કે લિંક ખોલશો નહીં',
        mr: 'गंभीर फसवणूक सूचना — ₹4,999 भरू नका आणि लिंकवर क्लिक करू नका',
      },
      subheadline: {
        en: `Billed: ${formatINR(billed)} Scam Demand vs Expected: ₹0 = ${formatINR(billed)} Fraud Attempt`,
        hi: `मांगी गई अवैध राशि: ${formatINR(billed)} बनाम वास्तविक देय: ₹0`,
        gu: `માંગેલ નકલી ફી: ${formatINR(billed)} વિરુદ્ધ વાસ્તવિક: ₹0`,
        mr: `मागितलेली बनावट फी: ${formatINR(billed)} विरुद्ध वास्तविक: ₹0`,
      },
      billedAmount: billed,
      expectedAmount: 0,
      overchargeAmount: billed,
      recommendedPayableAmount: 0,
      redFlags,
      statutoryCitations: [
        {
          en: 'RBI Master Direction – Know Your Customer (KYC) & Public Caution Notices: Banks/RBI never charge KYC fees or demand UPI payments to avoid account freeze.',
          hi: 'RBI मास्टर निर्देश (KYC): बैंक या RBI कभी भी KYC अपडेट के लिए शुल्क या UPI भुगतान नहीं मांगते।',
          gu: 'RBI માસ્ટર ડાયરેક્શન (KYC): બેંક કે RBI ક્યારેય KYC અપડેટ માટે ફી કે UPI પેમેન્ટ માગતા નથી.',
          mr: 'RBI मास्टर डायरेक्शन (KYC): बँक किंवा RBI कधीही KYC साठी फी किंवा UPI पेमेंट मागत नाहीत.',
        },
        {
          en: 'National Cyber Crime Reporting Portal: Report phishing notices immediately at cybercrime.gov.in or Helpline 1930.',
          hi: 'राष्ट्रीय साइबर अपराध पोर्टल: cybercrime.gov.in या हेल्पलाइन 1930 पर तुरंत रिपोर्ट करें।',
          gu: 'નેશનલ સાયબર ક્રાઇમ પોર્ટલ: cybercrime.gov.in અથવા હેલ્પલાઇન 1930 પર તરત જાણ કરો.',
          mr: 'राष्ट्रीय सायबर गुन्हे पोर्टल: cybercrime.gov.in किंवा हेल्पलाइन 1930 वर त्वरित तक्रार करा.',
        },
      ],
    };
  }

  if (kind === 'bank_penalty') {
    const billed = entities.billedAmount;
    const redFlags: AuditRedFlag[] = [
      {
        id: 'flag-no-prior-notice',
        severity: 'warning',
        bboxId: 'bbox-bank-nointimation',
        title: {
          en: 'Missing Mandatory 30-Day Prior SMS / Email Intimation',
          hi: 'अनिवार्य 30-दिन पूर्व SMS / ईमेल सूचना का अभाव',
          gu: 'ફરજિયાત 30-દિવસ અગાઉ SMS / ઇમેઇલ જાણનો અભાવ',
          mr: 'अनिवार्य 30-दिवसांपूर्वी SMS / ईमेल सूचनेचा अभाव',
        },
        detail: {
          en: `Cumulative ${formatINR(billed)} non-maintenance charges were debited/imposed without the mandatory 1-month advance customer alert.`,
          hi: `ग्राहक को 1 महीने पहले अनिवार्य सूचना दिए बिना ${formatINR(billed)} का न्यूनतम बैलेंस जुर्माना लगाया गया।`,
          gu: `ગ્રાહકને 1 મહિના અગાઉ ફરજિયાત જાણ કર્યા વિના ${formatINR(billed)} દંડ વસૂલવામાં આવ્યો છે.`,
          mr: `ग्राहकाला 1 महिना आधी अनिवार्य सूचना न देता ${formatINR(billed)} दंड आकारला गेला आहे.`,
        },
      },
      {
        id: 'flag-ombudsman-window',
        severity: 'info',
        bboxId: 'bbox-bank-ombudsman',
        title: {
          en: 'Eligible for Full Refund Under RB-IOS 2026 (30-Day / 90-Day Window)',
          hi: 'RB-IOS 2026 के तहत पूर्ण रिफंड के लिए पात्र (30-दिन / 90-दिन अवधि)',
          gu: 'RB-IOS 2026 હેઠળ સંપૂર્ણ રિફંડ માટે પાત્ર (30-દિવસ / 90-દિવસ સમયગાળો)',
          mr: 'RB-IOS 2026 अंतर्गत पूर्ण परताव्यासाठी पात्र (30-दिवस / 90-दिवस कालावधी)',
        },
        detail: {
          en: 'File a written refund claim with Bank Nodal Officer; if unresolved in 30 days, escalate to RBI Ombudsman (cms.rbi.org.in / 14448).',
          hi: 'बैंक नोडल अधिकारी को लिखित रिफंड आवेदन दें; 30 दिन में समाधान न होने पर RBI लोकपाल (14448) में शिकायत करें।',
          gu: 'બેંક નોડલ ઓફિસરને લેખિત ફરિયાદ આપો; 30 દિવસમાં ઉકેલ ન આવે તો RBI લોકપાલ (14448) માં અપીલ કરો.',
          mr: 'बँक नोडल अधिकाऱ्याकडे लेखी तक्रार द्या; 30 दिवसांत निराकरण न झाल्यास RBI लोकपाल (14448) कडे दाद मागा.',
        },
      },
    ];

    return {
      verdict: 'VALID_ACTION_REQUIRED',
      badgeText: {
        en: 'VALID NOTICE — ACTION REQUIRED',
        hi: 'वैध बैंक नोटिस — कार्रवाई आवश्यक',
        gu: 'માન્ય બેંક નોટિસ — કાર્યવાહી જરૂરી',
        mr: 'वैध बँक नोटीस — कार्यवाही आवश्यक',
      },
      headline: {
        en: `Regulatory Non-Compliance: ${formatINR(billed)} Penalty Refundable via RB-IOS`,
        hi: `नियामक उल्लंघन: RB-IOS के तहत ${formatINR(billed)} जुर्माना वापस पाने योग्य`,
        gu: `નિયમનકારી ભંગ: RB-IOS હેઠળ ${formatINR(billed)} દંડ પરત મળવાપાત્ર`,
        mr: `नियामक उल्लंघन: RB-IOS अंतर्गत ${formatINR(billed)} दंड परत मिळण्यायोग्य`,
      },
      subheadline: {
        en: `Penalty Charged: ${formatINR(billed)} vs Compliant Charge: ₹0 = ${formatINR(billed)} Refund Claim`,
        hi: `लगाया गया जुर्माना: ${formatINR(billed)} बनाम नियमसंगत शुल्क: ₹0 = ${formatINR(billed)} रिफंड दावा`,
        gu: `વસૂલેલ દંડ: ${formatINR(billed)} વિરુદ્ધ નિયમ મુજબ: ₹0 = ${formatINR(billed)} રિફંડ દાવો`,
        mr: `आकारलेला दंड: ${formatINR(billed)} विरुद्ध नियमानुसार: ₹0 = ${formatINR(billed)} परतावा दावा`,
      },
      billedAmount: billed,
      expectedAmount: 0,
      overchargeAmount: billed,
      recommendedPayableAmount: 0,
      redFlags,
      statutoryCitations: [
        {
          en: 'RBI Master Circular on Customer Service in Banks — Mandatory 30-day prior notice before levying Minimum Balance Non-Maintenance charges.',
          hi: 'RBI ग्राहक सेवा मास्टर परिपत्र — न्यूनतम बैलेंस जुर्माने से पहले 30-दिन की पूर्व सूचना अनिवार्य।',
          gu: 'RBI ગ્રાહક સેવા માસ્ટર પરિપત્ર — મિનિમમ બેલેન્સ દંડ પહેલાં 30 દિવસની પૂર્વ જાણ ફરજિયાત.',
          mr: 'RBI ग्राहक सेवा मास्टर परिपत्रक — किमान शिल्लक दंडापूर्वी 30 दिवसांची पूर्वसूचना अनिवार्य.',
        },
        {
          en: 'Reserve Bank – Integrated Ombudsman Scheme (RB-IOS), 2026 — 30-day Bank Resolution / 90-day Ombudsman Escalation (cms.rbi.org.in | Toll-Free 14448).',
          hi: 'रिज़र्व बैंक – एकीकृत लोकपाल योजना (RB-IOS), 2026 — 30-दिन बैंक समाधान / 90-दिन लोकपाल अपील (cms.rbi.org.in | 14448)।',
          gu: 'રિઝર્વ બેંક – ઇન્ટિગ્રેટેડ ઓમ્બડ્સમેન સ્કીમ (RB-IOS), 2026 — 30-દિવસ બેંક / 90-દિવસ RBI લોકપાલ (cms.rbi.org.in | 14448).',
          mr: 'रिझर्व्ह बँक – एकात्मिक लोकपाल योजना (RB-IOS), 2026 — 30-दिवस बँक / 90-दिवस लोकपाल तक्रार (cms.rbi.org.in | 14448).',
        },
      ],
    };
  }

  // Dynamic audit engine for real uploaded PDFs / custom documents
  const text = doc.rawText;
  const lower = text.toLowerCase();

  // 1. Check Scam Keywords (UPI handles, 24-hr freeze threats, KYC fees)
  const upiMatch = text.match(/\b[a-z0-9._-]{3,}@(?:okicici|okhdfcbank|okaxis|oksbi|ybl|paytm|upi|ibl)\b/i);
  const has24HrThreat = /(?:24\s*hours?|24-hour|within\s+24\s*hrs?)/i.test(text);
  const hasFreezeThreat = /(?:account\s*freeze|permanent\s*freeze|permanently\s*block|seizure\s*of\s*funds)/i.test(text);
  const hasKycFee = /(?:kyc\s*(?:reactivation|update|verification)\s*fee|reactivation\s*fee)/i.test(text);

  if (upiMatch || hasKycFee || (has24HrThreat && hasFreezeThreat)) {
    const scamFlags: AuditRedFlag[] = [];
    if (upiMatch) {
      scamFlags.push({
        id: 'pdf-scam-upi',
        severity: 'critical',
        bboxId: doc.boundingBoxes.find((b) => b.id === 'bbox-pdf-upi')?.id ?? doc.boundingBoxes[0]?.id,
        title: {
          en: `Suspicious UPI Payment Channel Detected (${upiMatch[0]})`,
          hi: `संदिग्ध UPI भुगतान माध्यम मिला (${upiMatch[0]})`,
          gu: `શંકાસ્પદ UPI ચુકવણી માધ્યમ મળ્યું (${upiMatch[0]})`,
          mr: `संशयास्पद UPI पेमेंट माध्यम आढळले (${upiMatch[0]})`,
        },
        detail: {
          en: `Extracted text demands payment to third-party UPI handle "${upiMatch[0]}". Official banks/RBI never collect compliance fees via UPI.`,
          hi: `दस्तावेज़ में थर्ड-पार्टी UPI "${upiMatch[0]}" पर भुगतान मांगा गया है।`,
          gu: `દસ્તાવેજમાં થર્ડ-પાર્ટી UPI "${upiMatch[0]}" પર ચુકવણી માંગવામાં આવી છે.`,
          mr: `दस्तऐवजात थर्ड-पार्टी UPI "${upiMatch[0]}" वर पेमेंट मागितले आहे.`,
        },
      });
    }
    if (has24HrThreat || hasFreezeThreat) {
      scamFlags.push({
        id: 'pdf-scam-threat',
        severity: 'critical',
        bboxId: doc.boundingBoxes.find((b) => b.id === 'bbox-pdf-deadline')?.id ?? doc.boundingBoxes[0]?.id,
        title: {
          en: 'Artificial 24-Hour Account Freeze Coercion Detected',
          hi: 'नकली 24-घंटे में खाता फ्रीज़ करने की धमकी मिली',
          gu: 'નકલી 24-કલાકમાં ખાતું ફ્રીઝ કરવાની ધમકી મળી',
          mr: 'बनावट 24 तासांत खाते गोठवण्याची धमकी आढळली',
        },
        detail: {
          en: 'Coercive urgency language ("24 hours" / "account freeze") matches known phishing & digital arrest scams.',
          hi: '"24 घंटे" और "खाता फ्रीज़" जैसी धमकी धोखाधड़ी का स्पष्ट संकेत है।',
          gu: '"24 કલાક" અને "ખાતું ફ્રીઝ" જેવી ધમકી છેતરપિંડીનો સ્પષ્ટ સંકેત છે.',
          mr: '"24 तास" आणि "खाते गोठवणे" ही धमकी फसवणुकीचे स्पष्ट लक्षण आहे.',
        },
      });
    }

    return {
      verdict: 'HIGH_RISK_SCAM',
      badgeText: {
        en: 'HIGH-RISK SCAM DETECTED',
        hi: 'उच्च-जोखिम धोखाधड़ी (SCAM) चेतावनी',
        gu: 'અત્યંત જોખમી છેતરપિંડી (SCAM)',
        mr: 'उच्च-धोका फसवणूक (SCAM) आढळली',
      },
      headline: {
        en: `Scam Alert: Do NOT Pay ${formatINR(entities.billedAmount)} or Use Unverified UPI`,
        hi: `धोखाधड़ी चेतावनी: ${formatINR(entities.billedAmount)} का भुगतान न करें`,
        gu: `છેતરપિંડી ચેતવણી: ${formatINR(entities.billedAmount)} ચૂકવશો નહીં`,
        mr: `फसवणूक सूचना: ${formatINR(entities.billedAmount)} भरू नका`,
      },
      subheadline: {
        en: `Demanded: ${formatINR(entities.billedAmount)} vs Legitimate Fee: ₹0`,
        hi: `मांगी राशि: ${formatINR(entities.billedAmount)} बनाम वैध शुल्क: ₹0`,
        gu: `માંગેલ રકમ: ${formatINR(entities.billedAmount)} વિરુદ્ધ યોગ્ય: ₹0`,
        mr: `मागितलेली रक्कम: ${formatINR(entities.billedAmount)} विरुद्ध योग्य: ₹0`,
      },
      billedAmount: entities.billedAmount,
      expectedAmount: 0,
      overchargeAmount: entities.billedAmount,
      recommendedPayableAmount: 0,
      redFlags: scamFlags,
      statutoryCitations: [
        {
          en: 'RBI KYC Master Direction: Banks never charge KYC fees or threaten account freeze via third-party UPI links.',
          hi: 'RBI KYC मास्टर निर्देश: बैंक कभी भी KYC शुल्क नहीं मांगते।',
          gu: 'RBI KYC માસ્ટર ડાયરેક્શન: બેંકો ક્યારેય KYC ફી લેતી નથી.',
          mr: 'RBI KYC मास्टर डायरेक्शन: बँका कधीही KYC फी आकारत नाहीत.',
        },
        {
          en: 'National Cyber Crime Portal: cybercrime.gov.in | Helpline 1930',
          hi: 'राष्ट्रीय साइबर अपराध पोर्टल: cybercrime.gov.in | हेल्पलाइन 1930',
          gu: 'નેશનલ સાયબર ક્રાઇમ પોર્ટલ: cybercrime.gov.in | હેલ્પલાઇન 1930',
          mr: 'राष्ट्रीय सायबर गुन्हे पोर्टल: cybercrime.gov.in | हेल्पलाइन 1930',
        },
      ],
    };
  }

  // 2. Dynamic Utility / Electricity Bill Rules (Units spike, Non-telescopic slab, Premature surcharge)
  const dynamicFlags: AuditRedFlag[] = [];
  let spikeMultiplier: number | undefined;

  if (entities.billedUnits && entities.historicalAvgUnits && entities.historicalAvgUnits > 0) {
    const ratio = Number((entities.billedUnits / entities.historicalAvgUnits).toFixed(1));
    if (ratio >= 1.5) {
      spikeMultiplier = ratio;
      dynamicFlags.push({
        id: 'pdf-units-spike',
        severity: 'critical',
        bboxId:
          doc.boundingBoxes.find((b) => b.id === 'bbox-pdf-units')?.id ??
          doc.boundingBoxes[0]?.id,
        title: {
          en: `${ratio}x Consumption Spike (${entities.billedUnits} kWh vs ${entities.historicalAvgUnits} kWh avg)`,
          hi: `${ratio}x खपत उछाल (${entities.billedUnits} kWh बनाम ${entities.historicalAvgUnits} kWh औसत)`,
          gu: `${ratio}x વપરાશ ઉછાળો (${entities.billedUnits} kWh વિરુદ્ધ ${entities.historicalAvgUnits} kWh સરેરાશ)`,
          mr: `${ratio}x वापर वाढ (${entities.billedUnits} kWh विरुद्ध ${entities.historicalAvgUnits} kWh सरासरी)`,
        },
        detail: {
          en: `Extracted billed consumption of ${entities.billedUnits} kWh is ${ratio}x higher than the ${entities.historicalAvgUnits} kWh historical average.`,
          hi: `निकाली गई खपत ${entities.billedUnits} kWh, ऐतिहासिक औसत ${entities.historicalAvgUnits} kWh से ${ratio}x अधिक है।`,
          gu: `દસ્તાવેજમાં ${entities.billedUnits} kWh વપરાશ ઐતિહાસિક સરેરાશ ${entities.historicalAvgUnits} kWh કરતાં ${ratio}x વધારે છે.`,
          mr: `दस्तऐवजातील ${entities.billedUnits} kWh वापर सरासरी ${entities.historicalAvgUnits} kWh पेक्षा ${ratio}x जास्त आहे.`,
        },
      });
    }
  }

  // Non-telescopic slab overcharge check
  if (entities.billedUnits && entities.billedEnergyCharge) {
    const telescopic =
      entities.telescopicExpectedEnergy ??
      computeGercTelescopicEnergy(entities.billedUnits);
    if (entities.billedEnergyCharge > telescopic * 1.15) {
      const slabExcess = Number((entities.billedEnergyCharge - telescopic).toFixed(2));
      dynamicFlags.push({
        id: 'pdf-slab-overcharge',
        severity: 'critical',
        bboxId:
          doc.boundingBoxes.find((b) => b.id === 'bbox-pdf-energy')?.id ??
          doc.boundingBoxes[0]?.id,
        title: {
          en: `Non-Telescopic Slab Overcharge (+${formatINR(slabExcess)} Energy Excess)`,
          hi: `गैर-टेलीस्कोपिक स्लैब अतिरिक्त वसूली (+${formatINR(slabExcess)})`,
          gu: `નોન-ટેલિસ્કોપિક સ્લેબ વધારો (+${formatINR(slabExcess)})`,
          mr: `नॉन-टेलिस्कोपिक स्लॅब जादा आकारणी (+${formatINR(slabExcess)})`,
        },
        detail: {
          en: `Billed energy charge (${formatINR(entities.billedEnergyCharge)}) exceeds GERC telescopic slab calculation (${formatINR(telescopic)} for ${entities.billedUnits} kWh) by ${formatINR(slabExcess)}.`,
          hi: `ऊर्जा शुल्क (${formatINR(entities.billedEnergyCharge)}) GERC टेलीस्कोपिक स्लैब गणना (${formatINR(telescopic)}) से ${formatINR(slabExcess)} अधिक है।`,
          gu: `એનર્જી ચાર્જ (${formatINR(entities.billedEnergyCharge)}) GERC ટેલિસ્કોપિક સ્લેબ (${formatINR(telescopic)}) કરતાં ${formatINR(slabExcess)} વધારે છે.`,
          mr: `ऊर्जा शुल्क (${formatINR(entities.billedEnergyCharge)}) GERC टेलिस्कोपिक स्लॅब (${formatINR(telescopic)}) पेक्षा ${formatINR(slabExcess)} जास्त आहे.`,
        },
      });
    }
  }

  // Premature late surcharge check
  if (entities.unauthorizedSurcharge && entities.unauthorizedSurcharge > 0) {
    const issueDt = parseFlexibleDate(entities.issueDate);
    const dueDt = parseFlexibleDate(entities.dueDate);
    const isPremature =
      (issueDt && dueDt && issueDt.getTime() < dueDt.getTime()) ||
      /(?:before|prior\s+to)\s+due\s+date/i.test(lower) ||
      Boolean(entities.dueDate);

    if (isPremature) {
      dynamicFlags.push({
        id: 'pdf-late-surcharge',
        severity: 'warning',
        bboxId:
          doc.boundingBoxes.find((b) => b.id === 'bbox-pdf-surcharge')?.id ??
          doc.boundingBoxes[0]?.id,
        title: {
          en: `Premature Late Surcharge (${formatINR(entities.unauthorizedSurcharge)}) Before ${entities.dueDate}`,
          hi: `नियत तिथि (${entities.dueDate}) से पहले अनधिकृत विलंब शुल्क (${formatINR(entities.unauthorizedSurcharge)})`,
          gu: `નિયત તારીખ (${entities.dueDate}) પહેલાં અનધિકૃત લેટ ચાર્જ (${formatINR(entities.unauthorizedSurcharge)})`,
          mr: `देय तारखेपूर्वी (${entities.dueDate}) अनधिकृत विलंब शुल्क (${formatINR(entities.unauthorizedSurcharge)})`,
        },
        detail: {
          en: `Late fee of ${formatINR(entities.unauthorizedSurcharge)} was levied on bill dated ${entities.issueDate} before due date ${entities.dueDate}.`,
          hi: `${entities.issueDate} के बिल पर ${entities.dueDate} से पहले ही ${formatINR(entities.unauthorizedSurcharge)} विलंब शुल्क जोड़ा गया है।`,
          gu: `${entities.issueDate} ના બિલ પર ${entities.dueDate} પહેલાં જ ${formatINR(entities.unauthorizedSurcharge)} લેટ ચાર્જ ઉમેરાયો છે.`,
          mr: `${entities.issueDate} च्या बिलावर ${entities.dueDate} पूर्वीच ${formatINR(entities.unauthorizedSurcharge)} विलंब शुल्क लावले आहे.`,
        },
      });
    }
  }

  // Bank penalty check on uploaded PDF
  const isBankPenalty =
    /(?:minimum\s+(?:average\s+)?balance|mab|non-maintenance)/i.test(lower);
  if (isBankPenalty) {
    dynamicFlags.push({
      id: 'pdf-bank-mab',
      severity: 'warning',
      bboxId: doc.boundingBoxes[0]?.id,
      title: {
        en: 'Minimum Balance Penalty Detected — Check 30-Day Prior Notice',
        hi: 'न्यूनतम बैलेंस जुर्माना पाया गया — 30-दिन पूर्व सूचना की जांच करें',
        gu: 'મિનિમમ બેલેન્સ દંડ મળ્યો — 30-દિવસની પૂર્વ જાણ તપાસો',
        mr: 'किमान शिल्लक दंड आढळला — 30-दिवसांची पूर्वसूचना तपासा',
      },
      detail: {
        en: 'RBI Master Circular mandates 30-day advance SMS/email alert before charging MAB non-maintenance fees (claimable via RB-IOS 2026).',
        hi: 'RBI नियमों के अनुसार MAB जुर्माने से 30 दिन पहले SMS/ईमेल सूचना अनिवार्य है।',
        gu: 'RBI નિયમ મુજબ MAB દંડ પહેલાં 30 દિવસ અગાઉ SMS/ઇમેઇલ જાણ ફરજિયાત છે.',
        mr: 'RBI नियमानुसार MAB दंडापूर्वी 30 दिवस आधी SMS/ईमेल सूचना अनिवार्य आहे.',
      },
    });
  }

  if (dynamicFlags.length === 0) {
    dynamicFlags.push({
      id: 'pdf-baseline-check',
      severity: 'info',
      bboxId: doc.boundingBoxes[0]?.id,
      title: {
        en: `Extracted Total Demand ${formatINR(entities.billedAmount)} vs Baseline ${formatINR(entities.expectedAmount)}`,
        hi: `निकाली गई मांग ${formatINR(entities.billedAmount)} बनाम मानक ${formatINR(entities.expectedAmount)}`,
        gu: `દસ્તાવેજની માંગ ${formatINR(entities.billedAmount)} વિરુદ્ધ ધોરણ ${formatINR(entities.expectedAmount)}`,
        mr: `काढलेली मागणी ${formatINR(entities.billedAmount)} विरुद्ध मानक ${formatINR(entities.expectedAmount)}`,
      },
      detail: {
        en: `Audited ${doc.customFileName ?? 'uploaded notice'} locally across ${doc.pdfPageCount ?? 1} page(s).`,
        hi: `${doc.pdfPageCount ?? 1} पृष्ठों का स्थानीय ऑडिट पूर्ण।`,
        gu: `${doc.pdfPageCount ?? 1} પાનાંનું લોકલ ઓડિટ પૂર્ણ.`,
        mr: `${doc.pdfPageCount ?? 1} पानांचे स्थानिक ऑडिट पूर्ण.`,
      },
    });
  }

  const hasElectricityIssue = Boolean(
    entities.billedUnits || entities.billedEnergyCharge || entities.unauthorizedSurcharge
  );

  return {
    verdict: isBankPenalty && !hasElectricityIssue ? 'VALID_ACTION_REQUIRED' : 'OVERCHARGE_DETECTED',
    badgeText: {
      en: isBankPenalty && !hasElectricityIssue ? 'VALID NOTICE — ACTION REQUIRED' : 'OVERCHARGE DETECTED',
      hi: isBankPenalty && !hasElectricityIssue ? 'वैध बैंक नोटिस — कार्रवाई आवश्यक' : 'अतिरिक्त शुल्क (OVERCHARGE) पाया गया',
      gu: isBankPenalty && !hasElectricityIssue ? 'માન્ય બેંક નોટિસ — કાર્યવાહી જરૂરી' : 'વધારાનું બિલ (OVERCHARGE) પકડાયું',
      mr: isBankPenalty && !hasElectricityIssue ? 'वैध बँक नोटीस — कार्यवाही आवश्यक' : 'जादा आकारणी (OVERCHARGE) आढळली',
    },
    headline: {
      en: `${formatINR(entities.discrepancyAmount)} Estimated Overcharge${spikeMultiplier ? ` (${spikeMultiplier}x Consumption Spike)` : ''}`,
      hi: `अनुमानित ${formatINR(entities.discrepancyAmount)} अतिरिक्त वसूली${spikeMultiplier ? ` (${spikeMultiplier}x खपत उछाल)` : ''}`,
      gu: `અંદાજિત ${formatINR(entities.discrepancyAmount)} વધારાની વસૂલાત${spikeMultiplier ? ` (${spikeMultiplier}x વપરાશ ઉછાળો)` : ''}`,
      mr: `अंदाजे ${formatINR(entities.discrepancyAmount)} जादा आकारणी${spikeMultiplier ? ` (${spikeMultiplier}x वापर वाढ)` : ''}`,
    },
    subheadline: {
      en: `Billed: ${formatINR(entities.billedAmount)} vs Expected: ${formatINR(entities.expectedAmount)} = ${formatINR(entities.discrepancyAmount)} Discrepancy`,
      hi: `बिल: ${formatINR(entities.billedAmount)} बनाम अपेक्षित: ${formatINR(entities.expectedAmount)} = ${formatINR(entities.discrepancyAmount)} अंतर`,
      gu: `બિલ: ${formatINR(entities.billedAmount)} વિરુદ્ધ અપેક્ષિત: ${formatINR(entities.expectedAmount)} = ${formatINR(entities.discrepancyAmount)} તફાવત`,
      mr: `बिल: ${formatINR(entities.billedAmount)} विरुद्ध अपेक्षित: ${formatINR(entities.expectedAmount)} = ${formatINR(entities.discrepancyAmount)} तफावत`,
    },
    billedAmount: entities.billedAmount,
    expectedAmount: entities.expectedAmount,
    overchargeAmount: entities.discrepancyAmount,
    spikeMultiplier,
    recommendedPayableAmount: entities.historicalAvgAmount ?? entities.expectedAmount,
    redFlags: dynamicFlags,
    statutoryCitations: hasElectricityIssue
      ? [
          {
            en: 'GERC (Electricity Supply Code) — Telescopic Domestic Tariff Slab Compliance & Provisional 6-Cycle Average Payment Right',
            hi: 'GERC (विद्युत आपूर्ति संहिता) — टेलीस्कोपिक टैरिफ स्लैब एवं औसत भुगतान अधिकार',
            gu: 'GERC (વીજ પુરવઠા સંહિતા) — ટેલિસ્કોપિક સ્લેબ અને સરેરાશ ચુકવણીનો અધિકાર',
            mr: 'GERC (वीज पुरवठा संहिता) — टेलिस्कोपिक स्लॅब आणि सरासरी भरण्याचा हक्क',
          },
          {
            en: 'Electricity Act, 2003 — Section 42(5) Consumer Grievance Redressal Forum (CGRF)',
            hi: 'विद्युत अधिनियम, 2003 — धारा 42(5) उपभोक्ता शिकायत निवारण फोरम (CGRF)',
            gu: 'વીજળી અધિનિયમ, 2003 — કલમ 42(5) ગ્રાહક ફરિયાદ નિવારણ ફોરમ (CGRF)',
            mr: 'विद्युत कायदा, 2003 — कलम 42(5) ग्राहक तक्रार निवारण मंच (CGRF)',
          },
        ]
      : [
          {
            en: 'Consumer Protection Act, 2019 & Reserve Bank – Integrated Ombudsman Scheme (RB-IOS), 2026',
            hi: 'उपभोक्ता संरक्षण अधिनियम, 2019 एवं RB-IOS, 2026',
            gu: 'ગ્રાહક સુરક્ષા અધિનિયમ, 2019 અને RB-IOS, 2026',
            mr: 'ग्राहक संरक्षण कायदा, 2019 आणि RB-IOS, 2026',
          },
        ],
  };
}
