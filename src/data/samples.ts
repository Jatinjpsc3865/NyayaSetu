import { SampleDocument } from '../types';

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: 'sample-dgvcl-bill',
    kind: 'electricity_bill',
    shortTitle: {
      en: 'Inflated Electricity Bill',
      hi: 'बढ़ा हुआ बिजली बिल',
      gu: 'વધારેલું વીજળી બિલ',
      mr: 'वाढीव वीज बिल',
    },
    categoryBadge: {
      en: 'DGVCL • Utility Overcharge',
      hi: 'DGVCL • अतिरिक्त बिल',
      gu: 'DGVCL • વધારાનું બિલ',
      mr: 'DGVCL • जादा वीज आकारणी',
    },
    subtitle: {
      en: '680 kWh spike (₹6,480) vs 210 kWh avg',
      hi: '680 kWh उछाल (₹6,480) बनाम 210 kWh औसत',
      gu: '680 kWh ઉછાળો (₹6,480) વિરુદ્ધ 210 kWh સરેરાશ',
      mr: '680 kWh वाढ (₹6,480) विरुद्ध 210 kWh सरासरी',
    },
    rawText: `DAKSHIN GUJARAT VIJ COMPANY LIMITED (DGVCL)
ELECTRICITY CONSUMPTION BILL — DOMESTIC TARIFF (LTMD-1)
Bill Reference: DGVCL/SUR/2026/991420 | Issue Date: 03 Dec 2026
Consumer Name: Rameshbhai Patel
Consumer No: 4829104421 | Registered Mobile: +91 98250 41920
Address: 14, Shantinagar Society, Adajan, Surat - 395009
Billing Cycle: Oct-Nov 2026 (60 Days) | Due Date: 18 Dec 2026

METER READING DETAILS:
Meter No: GUJ-883412 | Phase: 1-Ph Domestic
Previous Reading: 14,210 kWh | Current Reading: 14,890 kWh
Billed Units: 680 kWh (Historical 6-Cycle Average: 210 kWh / ~₹1,420)

CHARGE BREAKDOWN:
Energy & Slab Charges (680 kWh) + FPPPA + Fixed Duty: ₹6,130.00
Late Payment Surcharge (Added prior to 18 Dec 2026 due date): ₹350.00
TOTAL AMOUNT PAYABLE: ₹6,480.00
Notice: Non-payment by 18 Dec 2026 may attract supply disconnection under Section 56.`,
    entities: {
      consumerName: 'Rameshbhai Patel',
      consumerId: '4829104421',
      phoneNumber: '+91 98250 41920',
      referenceNumber: 'DGVCL/SUR/2026/991420',
      issuerName: 'Dakshin Gujarat Vij Company Ltd. (DGVCL)',
      billingCycle: 'Oct–Nov 2026',
      issueDate: '03 Dec 2026',
      dueDate: '18 Dec 2026',
      billedAmount: 6480,
      expectedAmount: 1770,
      discrepancyAmount: 4710,
      currencySymbol: '₹',
      prevReading: 14210,
      currReading: 14890,
      billedUnits: 680,
      historicalAvgUnits: 210,
      historicalAvgAmount: 1420,
      unauthorizedSurcharge: 350,
    },
    boundingBoxes: [
      {
        id: 'bbox-dgvcl-header',
        label: 'Issuer & Consumer ID',
        severity: 'verified',
        x: 34,
        y: 168,
        width: 732,
        height: 112,
        sourceLine: 'Line 4–6: Consumer No 4829104421 • Oct–Nov 2026',
        description: 'Official DGVCL domestic tariff header & masked consumer identifiers.',
      },
      {
        id: 'bbox-meter-jump',
        label: '3.2x Meter Reading Jump',
        severity: 'critical',
        x: 34,
        y: 344,
        width: 732,
        height: 124,
        sourceLine: 'Line 10–11: Prev 14,210 → Curr 14,890 (680 kWh vs 210 kWh avg)',
        description: 'Sudden 3.2x consumption jump inconsistent with 6-cycle baseline.',
      },
      {
        id: 'bbox-late-surcharge',
        label: 'Premature Late Surcharge',
        severity: 'warning',
        x: 34,
        y: 590,
        width: 732,
        height: 54,
        sourceLine: 'Line 15: Late Payment Surcharge ₹350 added before 18 Dec 2026',
        description: 'Unauthorized ₹350 penalty levied before the due date.',
      },
      {
        id: 'bbox-total-billed',
        label: 'Inflated Total Demand',
        severity: 'critical',
        x: 34,
        y: 660,
        width: 732,
        height: 92,
        sourceLine: 'Line 16: Total Billed ₹6,480 vs Expected ₹1,770',
        description: 'Total demand includes ₹4,710 estimated overcharge.',
      },
      {
        id: 'bbox-due-date',
        label: 'Due Date & Disconnection Clause',
        severity: 'info',
        x: 34,
        y: 786,
        width: 732,
        height: 92,
        sourceLine: 'Line 17: Due Date 18 Dec 2026 • GERC Avg Payment Shield',
        description: 'Pay 6-cycle average ₹1,420 before 18 Dec 2026 to stop disconnection.',
      },
    ],
    vernacular: {
      whatIsThis: {
        title: {
          en: 'What This Document Is',
          hi: 'यह दस्तावेज़ क्या है',
          gu: 'આ દસ્તાવેજ શું છે',
          mr: 'हा दस्तऐवज काय आहे',
        },
        docType: {
          en: 'Domestic Electricity Bill (LTMD-1 Tariff)',
          hi: 'घरेलू बिजली बिल (LTMD-1 टैरिफ)',
          gu: 'ઘરેલું વીજળી બિલ (LTMD-1 ટેરિફ)',
          mr: 'घरगुती वीज बिल (LTMD-1 दर)',
        },
        issuer: {
          en: 'DGVCL — Dakshin Gujarat Vij Company Ltd.',
          hi: 'DGVCL — दक्षिण गुजरात विज कंपनी लि.',
          gu: 'DGVCL — દક્ષિણ ગુજરાત વીજ કંપની લિ.',
          mr: 'DGVCL — दक्षिण गुजरात वीज कंपनी लि.',
        },
        summary: {
          en: 'Official Oct–Nov 2026 bi-monthly electricity bill for Consumer No. 4829104421 (Rameshbhai Patel). However, the meter reading shows an abnormal 680 kWh jump.',
          hi: 'उपभोक्ता संख्या 4829104421 (रमेशभाई पटेल) का अक्टूबर–नवंबर 2026 का बिजली बिल है, लेकिन मीटर रीडिंग में 680 यूनिट की असामान्य उछाल है।',
          gu: 'ગ્રાહક નં. 4829104421 (રમેશભાઈ પટેલ) નું ઓક્ટો-નવેમ્બર 2026 નું વીજ બિલ છે, પરંતુ મીટર રીડિંગમાં 680 યુનિટનો અસામાન્ય ઉછાળો છે.',
          mr: 'ग्राहक क्र. 4829104421 (रमेशभाई पटेल) यांचे ऑक्टो-नोव्हें 2026 चे वीज बिल आहे, पण मीटर रीडिंगमध्ये 680 युनिटची असामान्य वाढ दिसते.',
        },
        bboxIds: ['bbox-dgvcl-header', 'bbox-meter-jump'],
      },
      amountAndAudit: {
        title: {
          en: 'Amount & Audit Breakdown',
          hi: 'राशि और ऑडिट विवरण',
          gu: 'રકમ અને ઓડિટ વિગત',
          mr: 'रक्कम आणि ऑडिट तपशील',
        },
        billedLabel: {
          en: '₹6,480 Billed',
          hi: '₹6,480 बिल राशि',
          gu: '₹6,480 બિલ રકમ',
          mr: '₹6,480 बिल रक्कम',
        },
        expectedLabel: {
          en: '₹1,770 Expected',
          hi: '₹1,770 अपेक्षित',
          gu: '₹1,770 અપેક્ષિત',
          mr: '₹1,770 अपेक्षित',
        },
        discrepancyLabel: {
          en: '₹4,710 Overcharge',
          hi: '₹4,710 अतिरिक्त वसूली',
          gu: '₹4,710 વધારાનું બિલ',
          mr: '₹4,710 जादा आकारणी',
        },
        summary: {
          en: 'Consumption jumped 3.2x (680 kWh vs 210 kWh 6-cycle avg of ~₹1,420) due to a faulty meter jump (14,210 → 14,890), plus an illegal ₹350 late fee added before the due date.',
          hi: 'खपत पिछले 6 चक्रों के औसत (210 यूनिट / ~₹1,420) से 3.2 गुना बढ़कर 680 यूनिट हो गई और नियत तिथि से पहले ₹350 विलंब शुल्क भी जोड़ दिया गया।',
          gu: 'છેલ્લા 6 ચક્રની સરેરાશ (210 યુનિટ / ~₹1,420) કરતાં વપરાશ 3.2 ગણો (680 યુનિટ) વધ્યો અને નિયત તારીખ પહેલાં ₹350 લેટ ચાર્જ ઉમેરાયો.',
          mr: 'मागील 6 चक्रांच्या सरासरीपेक्षा (210 युनिट / ~₹1,420) वापर 3.2 पट (680 युनिट) वाढला आणि देय तारखेपूर्वी ₹350 विलंब शुल्क लावले.',
        },
        bboxIds: ['bbox-meter-jump', 'bbox-late-surcharge', 'bbox-total-billed'],
      },
      deadlineAndGrace: {
        title: {
          en: 'Hard Deadline & Grace Window',
          hi: 'अंतिम तिथि और सुरक्षा अवधि',
          gu: 'અંતિમ તારીખ અને સુરક્ષા સમયગાળો',
          mr: 'अंतिम मुदत आणि संरक्षण कालावधी',
        },
        hardDeadline: {
          en: '18 Dec 2026 (Bill Due Date)',
          hi: '18 दिसंबर 2026 (अंतिम तिथि)',
          gu: '18 ડિસેમ્બર 2026 (અંતિમ તારીખ)',
          mr: '18 डिसेंबर 2026 (देय तारीख)',
        },
        graceWindow: {
          en: 'Pay ₹1,420 avg before 18 Dec to block disconnection',
          hi: '18 दिसंबर से पहले ₹1,420 औसत जमा कर कनेक्शन सुरक्षित करें',
          gu: '18 ડિસેમ્બર પહેલાં ₹1,420 સરેરાશ ભરી કનેક્શન સુરક્ષિત કરો',
          mr: '18 डिसेंबरपूर्वी ₹1,420 सरासरी भरून वीज खंडित होणे थांबवा',
        },
        summary: {
          en: 'Do NOT pay the full ₹6,480. Under GERC Supply Code rules, paying your undisputed 6-cycle average of ₹1,420 before 18 Dec 2026 legally bars DGVCL from cutting power.',
          hi: 'पूरा ₹6,480 न भरें। GERC नियमों के अनुसार, 18 दिसंबर 2026 से पहले 6-चक्र औसत ₹1,420 जमा करने पर बिजली नहीं काटी जा सकती।',
          gu: 'પૂરા ₹6,480 ભરશો નહીં. GERC નિયમ મુજબ, 18 ડિસેમ્બર 2026 પહેલાં 6-ચક્રની સરેરાશ ₹1,420 ભરવાથી DGVCL વીજળી કાપી શકે નહીં.',
          mr: 'संपूर्ण ₹6,480 भरू नका. GERC नियमानुसार, 18 डिसेंबर 2026 पूर्वी 6-चक्र सरासरी ₹1,420 भरल्यास वीज कापता येत नाही.',
        },
        bboxIds: ['bbox-due-date'],
      },
      exactNextAction: {
        title: {
          en: 'Exact Next Action',
          hi: 'अगला सटीक कदम',
          gu: 'આગળનું ચોક્કસ પગલું',
          mr: 'पुढील नेमकी कार्यवाही',
        },
        summary: {
          en: 'Request meter check & provisional average billing immediately:',
          hi: 'तुरंत मीटर जांच और औसत बिलिंग के लिए आवेदन करें:',
          gu: 'તાત્કાલિક મીટર તપાસ અને સરેરાશ બિલિંગની અરજી કરો:',
          mr: 'त्वरित मीटर तपासणी आणि सरासरी बिलासाठी अर्ज करा:',
        },
        steps: {
          en: [
            'Deposit only ₹1,420 (6-cycle average) "Under Protest" before 18 Dec 2026.',
            'Submit the generated Meter Dispute & ₹350 Surcharge Waiver letter to DGVCL Sub-Division.',
            'Demand a physical meter accuracy test (Check Meter) and revised slab bill.',
          ],
          hi: [
            '18 दिसंबर 2026 से पहले केवल ₹1,420 (6-चक्र औसत) "विरोध के साथ" जमा करें।',
            'DGVCL उप-विभाग में मीटर विवाद और ₹350 शुल्क माफी का पत्र जमा करें।',
            'भौतिक मीटर जांच (चेक मीटर) और संशोधित बिल की मांग करें।',
          ],
          gu: [
            '18 ડિસેમ્બર 2026 પહેલાં માત્ર ₹1,420 (6-ચક્ર સરેરાશ) "વિરોધ સાથે" જમા કરાવો.',
            'DGVCL સબ-ડિવિઝનમાં મીટર તપાસ અને ₹350 સરચાર્જ માફીનો પત્ર આપો.',
            'મીટર ચકાસણી (ચેક મીટર) અને સુધારેલા બિલની માંગણી કરો.',
          ],
          mr: [
            '18 डिसेंबर 2026 पूर्वी फक्त ₹1,420 (6-चक्र सरासरी) "आक्षेपासह" भरा.',
            'DGVCL उपविभागाकडे मीटर तक्रार आणि ₹350 शुल्क माफीचे पत्र सादर करा.',
            'मीटर तपासणी (चेक मीटर) आणि सुधारित बिलाची मागणी करा.',
          ],
        },
        statutoryNote: {
          en: 'GERC Supply Code & Electricity Act 2003 Sec. 42(5) (CGRF Protection)',
          hi: 'GERC सप्लाई कोड एवं विद्युत अधिनियम 2003 धारा 42(5)',
          gu: 'GERC સપ્લાય કોડ અને વીજળી અધિનિયમ 2003 કલમ 42(5)',
          mr: 'GERC सप्लाय कोड व विद्युत कायदा 2003 कलम 42(5)',
        },
        bboxIds: ['bbox-meter-jump', 'bbox-due-date'],
      },
    },
    voiceScript: {
      en: 'NyayaSetu Audit Alert for DGVCL Bill. Your billed amount is 6,480 rupees for 680 units, which is 3.2 times higher than your normal 210 unit average of 1,420 rupees. An unauthorized 350 rupee late fee was also added before the 18 December due date. Do not pay the full amount. Pay only your 6-cycle average of 1,420 rupees before 18 December to legally stop disconnection, and submit the formal meter dispute letter.',
      hi: 'न्यायसेतु ऑडिट चेतावनी। आपका डीजीवीसीएल बिजली बिल 680 यूनिट के लिए 6,480 रुपये आया है, जो आपके सामान्य 210 यूनिट के औसत 1,420 रुपये से तीन गुना अधिक है। 18 दिसंबर की अंतिम तिथि से पहले 350 रुपये का अवैध विलंब शुल्क भी जोड़ा गया है। पूरा बिल न भरें। कनेक्शन कटने से रोकने के लिए 18 दिसंबर से पहले केवल 1,420 रुपये औसत राशि जमा करें और औपचारिक विवाद पत्र दें।',
      gu: 'ન્યાયસેતુ ઓડિટ ચેતવણી. તમારું ડીજીવીસીએલ વીજ બિલ 680 યુનિટ માટે 6,480 રૂપિયા આવ્યું છે, જે તમારી સામાન્ય 210 યુનિટની 1,420 રૂપિયાની સરેરાશ કરતાં ત્રણ ગણું વધારે છે. 18 ડિસેમ્બર પહેલાં 350 રૂપિયાનો ખોટો લેટ ચાર્જ પણ ઉમેરાયો છે. પૂરું બિલ ભરશો નહીં. કનેક્શન બચાવવા 18 ડિસેમ્બર પહેલાં માત્ર 1,420 રૂપિયા ભરો અને તકરાર પત્ર જમા કરાવો.',
      mr: 'न्यायसेतू ऑडिट सूचना. तुमचे डीजीव्हीसीएल वीज बिल 680 युनिटसाठी 6,480 रुपये आले आहे, जे तुमच्या नेहमीच्या 210 युनिट सरासरी 1,420 रुपयांपेक्षा तीन पट जास्त आहे. 18 डिसेंबरच्या अंतिम तारखेपूर्वी 350 रुपये अनधिकृत विलंब शुल्कही लावले आहे. पूर्ण बिल भरू नका. कनेक्शन वाचवण्यासाठी फक्त 1,420 रुपये भरा आणि औपचारिक तक्रार पत्र द्या.',
    },
    letterTemplates: {
      en: {
        recipient:
          'The Deputy Engineer / Consumer Grievance Cell,\nDakshin Gujarat Vij Company Ltd. (DGVCL),\nAdajan Sub-Division, Surat - 395009',
        subject:
          'Dispute of Abnormal 680 kWh Meter Jump & Premature ₹350 Late Surcharge — Consumer No. {{CONSUMER_1}} (Bill Ref: {{REF_NO}})',
        body: `Respected Sir/Madam,

I am a domestic electricity consumer under LTMD-1 tariff with Consumer No. {{CONSUMER_1}} (Registered Mobile: {{PHONE_1}}).

I wish to formally dispute my Oct–Nov 2026 electricity bill (Ref: {{REF_NO}}, issued on 03 Dec 2026, due date 18 Dec 2026) demanding ₹6,480.00 on the following factual and statutory grounds:

1. Abnormal 3.2x Consumption Spike: My historical 6-cycle billing average is 210 kWh (~₹1,420). However, the current bill reflects an unexplained meter reading jump from 14,210 kWh to 14,890 kWh (680 kWh), resulting in an estimated overcharge of ₹4,710.00 against expected baseline charges of ₹1,770.00.
2. Unauthorized Premature Late Surcharge: A Late Payment Surcharge of ₹350.00 has been added even though the official due date is 18 Dec 2026.

Under the GERC (Electricity Supply Code and Related Matters) Regulations, I am tendering my undisputed 6-cycle average payment of ₹1,420.00 under protest before the due date to prevent disconnection, pending meter inspection.

Kindly arrange for a Check Meter / physical meter accuracy test, waive the premature ₹350.00 surcharge, and issue a revised bill. If unresolved, I reserve the right to escalate this matter to the Consumer Grievance Redressal Forum (CGRF) under Section 42(5) of the Electricity Act, 2003.

Yours faithfully,
{{CONSUMER_NAME}}
Consumer No: {{CONSUMER_1}}
Mobile: {{PHONE_1}}`,
      },
      regional: {
        languageCode: 'gu',
        languageName: 'ગુજરાતી (Gujarati)',
        template: {
          recipient:
            'પ્રતિ, નાયબ ઇજનેરશ્રી / ગ્રાહક ફરિયાદ નિવારણ વિભાગ,\nદક્ષિણ ગુજરાત વીજ કંપની લિ. (DGVCL),\nઅડાજણ સબ-ડિવિઝન, સુરત - 395009',
          subject:
            'ગ્રાહક નં. {{CONSUMER_1}} ના ઓક્ટો-નવેમ્બર 2026 ના અસામાન્ય ₹6,480 ના બિલ તથા ₹350 લેટ સરચાર્જ અંગે વાંધા અરજી (બિલ નં: {{REF_NO}})',
          body: `મહોદયશ્રી,

હું {{CONSUMER_NAME}}, DGVCL નો LTMD-1 ઘરેલું વીજ ગ્રાહક છું (ગ્રાહક નંબર: {{CONSUMER_1}}, મોબાઇલ: {{PHONE_1}}).

મારું ઓક્ટોબર–નવેમ્બર 2026 નું વીજ બિલ (સંદર્ભ: {{REF_NO}}, તારીખ: 03 Dec 2026, અંતિમ તારીખ: 18 Dec 2026) કુલ ₹6,480.00 નું આવ્યું છે, જેની સામે નીચે મુજબનો કાયદેસરનો વાંધો રજૂ કરું છું:

1. મીટર રીડિંગમાં 3.2 ગણો અસામાન્ય ઉછાળો: મારો છેલ્લા 6 બિલ ચક્રનો સરેરાશ વપરાશ 210 યુનિટ (~₹1,420) છે. તેના બદલે હાલના બિલમાં મીટર રીડિંગ 14,210 થી સીધું 14,890 (680 યુનિટ) દર્શાવ્યું છે, જેમાં અંદાજિત ₹4,710.00 નું વધારાનું બિલ ગણાયું છે.
2. અંતિમ તારીખ પહેલાં ₹350 લેટ ચાર્જ: બિલ ભરવાની અંતિમ તારીખ 18 Dec 2026 હોવા છતાં અગાઉથી ₹350.00 લેટ પેમેન્ટ સરચાર્જ ઉમેરી દેવામાં આવ્યો છે.

GERC વીજ પુરવઠા સંહિતા મુજબ, મીટર તપાસ પૂર્ણ ન થાય ત્યાં સુધી વીજ જોડાણ ન કપાય તે માટે હું અંતિમ તારીખ પહેલાં મારી 6-ચક્રની સરેરાશ રકમ ₹1,420.00 વાંધા સાથે ભરવા તૈયાર છું.

આથી વિનંતી છે કે સ્થળ પર ચેક-મીટર દ્વારા મીટરની ચકાસણી કરી, ખોટો ₹350.00 સરચાર્જ રદ કરી સુધારેલું બિલ આપવા કૃપા કરશો. ઉકેલ ન આવ્યે વીજળી અધિનિયમ 2003 ની કલમ 42(5) હેઠળ CGRF માં ફરિયાદ કરવાની ફરજ પડશે.

આપનો વિશ્વાસુ,
{{CONSUMER_NAME}}
ગ્રાહક નં.: {{CONSUMER_1}}
મોબાઇલ: {{PHONE_1}}`,
        },
      },
    },
  },
  {
    id: 'sample-kyc-scam',
    kind: 'kyc_scam',
    shortTitle: {
      en: 'Fake KYC-Freeze Scam',
      hi: 'फर्जी KYC-फ्रीज़ घोटाला',
      gu: 'નકલી KYC-ફ્રીઝ છેતરપિંડી',
      mr: 'बनावट KYC-फ्रीझ फसवणूक',
    },
    categoryBadge: {
      en: 'CRITICAL SCAM • Phishing Alert',
      hi: 'गंभीर घोटाला • फ़िशिंग चेतावनी',
      gu: 'ગંભીર છેતરપિંડી • ફિશિંગ એલર્ટ',
      mr: 'गंभीर फसवणूक • फिशिंग इशारा',
    },
    subtitle: {
      en: 'Demands ₹4,999 UPI fee in 24 hrs',
      hi: '24 घंटे में ₹4,999 UPI शुल्क की मांग',
      gu: '24 કલાકમાં ₹4,999 UPI ફીની માંગ',
      mr: '24 तासांत ₹4,999 UPI शुल्काची मागणी',
    },
    rawText: `URGENT REGULATORY NOTICE — FINAL WARNING
JOINT SBI / RBI CENTRAL KYC COMPLIANCE CELL
Ref No: RBI-SBI/KYC/2026/FREEZE-772 | Date: 05 Dec 2026
Account Holder: Rajesh Kumar Sharma
Account No: 30948271654 | Linked PAN: ABCDE1234F

NOTICE OF IMMINENT PERMANENT ACCOUNT FREEZE:
Your savings account 30948271654 has been flagged for incomplete Central KYC re-verification.
To prevent PERMANENT ACCOUNT FREEZE AND SEIZURE OF FUNDS within 24 HOURS, you must remit a mandatory refundable "KYC Reactivation Fee" of ₹4,999.00 immediately.

INSTANT VERIFICATION PAYMENT CHANNEL:
UPI ID: rbi-kyc-verify@okicici
Portal Link: http://sbi-kyc-update-alert.in/pay
Failure to pay ₹4,999 within 24 hours will result in permanent blocking without branch appeal.`,
    entities: {
      consumerName: 'Rajesh Kumar Sharma',
      accountNumber: '30948271654',
      panNumber: 'ABCDE1234F',
      referenceNumber: 'RBI-SBI/KYC/2026/FREEZE-772',
      issuerName: 'Unverified Sender ("SBI / RBI Central KYC Compliance Cell")',
      issueDate: '05 Dec 2026',
      dueDate: 'Within 24 Hours (06 Dec 2026)',
      billedAmount: 4999,
      expectedAmount: 0,
      discrepancyAmount: 4999,
      currencySymbol: '₹',
      suspiciousUpiOrUrl: 'rbi-kyc-verify@okicici',
      demandWindowHours: 24,
    },
    boundingBoxes: [
      {
        id: 'bbox-scam-header',
        label: 'Fake Joint RBI/SBI Branding',
        severity: 'critical',
        x: 34,
        y: 62,
        width: 732,
        height: 112,
        sourceLine: 'Line 1–2: "JOINT SBI / RBI CENTRAL KYC COMPLIANCE CELL"',
        description: 'No such joint SBI-RBI KYC fee cell exists.',
      },
      {
        id: 'bbox-scam-pii',
        label: 'Targeted Account & PAN Bait',
        severity: 'info',
        x: 34,
        y: 230,
        width: 732,
        height: 84,
        sourceLine: 'Line 4–5: Account 30948271654 • PAN ABCDE1234F',
        description: 'Scammers often use leaked PII to look authentic.',
      },
      {
        id: 'bbox-scam-deadline',
        label: '24-Hour Artificial Panic Trap',
        severity: 'critical',
        x: 34,
        y: 392,
        width: 732,
        height: 146,
        sourceLine: 'Line 8–9: "PERMANENT ACCOUNT FREEZE within 24 HOURS" + ₹4,999 fee',
        description: 'Coercive 24-hour threat demanding illegal KYC fee.',
      },
      {
        id: 'bbox-scam-upi',
        label: 'Unverified UPI & Phishing Link',
        severity: 'critical',
        x: 34,
        y: 604,
        width: 732,
        height: 158,
        sourceLine: 'Line 12–13: UPI rbi-kyc-verify@okicici • http://sbi-kyc-update-alert.in/pay',
        description: 'Private UPI handle and non-official .in lookalike URL.',
      },
    ],
    vernacular: {
      whatIsThis: {
        title: {
          en: 'What This Document Is',
          hi: 'यह दस्तावेज़ क्या है',
          gu: 'આ દસ્તાવેજ શું છે',
          mr: 'हा दस्तऐवज काय आहे',
        },
        docType: {
          en: 'Fraudulent / Phishing KYC Freeze Notice',
          hi: 'फर्जी / धोखाधड़ी वाला KYC फ्रीज़ नोटिस',
          gu: 'બનાવટી / ફિશિંગ KYC ફ્રીઝ નોટિસ',
          mr: 'बनावट / फिशिंग KYC फ्रीझ नोटीस',
        },
        issuer: {
          en: 'Impersonating "SBI / RBI Central KYC Cell" (FAKE)',
          hi: 'फर्जी "SBI / RBI सेंट्रल KYC सेल" के नाम से भेजा गया',
          gu: 'નકલી "SBI / RBI સેન્ટ્રલ KYC સેલ" ના નામે મોકલેલ',
          mr: 'बनावट "SBI / RBI सेंट्रल KYC सेल" च्या नावाने पाठवलेले',
        },
        summary: {
          en: 'This is a 100% FAKE scam letter using Account No. 30948271654 and PAN ABCDE1234F to frighten you into sending ₹4,999 to a scammer’s personal UPI handle.',
          hi: 'यह 100% फर्जी धोखाधड़ी पत्र है जो खाता 30948271654 और पैन ABCDE1234F का डर दिखाकर आपसे ₹4,999 ठगने की कोशिश कर रहा है।',
          gu: 'આ 100% નકલી છેતરપિંડીનો પત્ર છે જે ખાતા નં. 30948271654 અને PAN ABCDE1234F નો ડર બતાવી ₹4,999 પડાવવા માગે છે.',
          mr: 'हे 100% बनावट फसवणुकीचे पत्र आहे जे खाते क्र. 30948271654 आणि PAN ABCDE1234F चा धाक दाखवून ₹4,999 उकळण्याचा प्रयत्न करते.',
        },
        bboxIds: ['bbox-scam-header', 'bbox-scam-pii'],
      },
      amountAndAudit: {
        title: {
          en: 'Amount & Audit Breakdown',
          hi: 'राशि और ऑडिट विवरण',
          gu: 'રકમ અને ઓડિટ વિગત',
          mr: 'रक्कम आणि ऑडिट तपशील',
        },
        billedLabel: {
          en: '₹4,999 Scam Demand',
          hi: '₹4,999 ठगी की मांग',
          gu: '₹4,999 છેતરપિંડીની માંગ',
          mr: '₹4,999 फसवणूक मागणी',
        },
        expectedLabel: {
          en: '₹0 Legitimate Fee',
          hi: '₹0 वैध शुल्क',
          gu: '₹0 કાયદેસર ફી',
          mr: '₹0 कायदेशीर शुल्क',
        },
        discrepancyLabel: {
          en: '100% Fraud Attempt',
          hi: '100% धोखाधड़ी प्रयास',
          gu: '100% છેતરપિંડીનો પ્રયાस',
          mr: '100% फसवणुकीचा प्रयत्न',
        },
        summary: {
          en: 'RBI guidelines strictly confirm that banks NEVER charge any "KYC Reactivation Fee" and NEVER ask customers to pay via third-party UPI IDs or HTTP links.',
          hi: 'RBI के नियमों के अनुसार कोई भी बैंक KYC के लिए ₹1 भी नहीं मांगता और न ही किसी UPI लिंक पर भुगतान करने को कहता है।',
          gu: 'RBI ની માર્ગદર્શિકા મુજબ બેંકો ક્યારેય KYC માટે ફી વસૂલતી નથી કે થર્ડ-પાર્ટી UPI લિંક પર પૈસા માંગતી નથી.',
          mr: 'RBI नियमांनुसार बँका कधीही KYC साठी शुल्क आकारत नाहीत किंवा थर्ड-पार्टी UPI लिंकवर पैसे मागत नाहीत.',
        },
        bboxIds: ['bbox-scam-upi', 'bbox-scam-deadline'],
      },
      deadlineAndGrace: {
        title: {
          en: 'Hard Deadline & Panic Trap',
          hi: 'नकली समय-सीमा और घबराहट का जाल',
          gu: 'નકલી સમયમર્યાદા અને ગભરાટનું છટકું',
          mr: 'बनावट मुदत आणि घाईचा सापळा',
        },
        hardDeadline: {
          en: 'FAKE 24-Hour Threat (Ignore Immediately)',
          hi: 'नकली 24-घंटे की धमकी (तुरंत अनदेखा करें)',
          gu: 'નકલી 24-કલાકની ધમકી (તરત અવગણો)',
          mr: 'बनावट 24-तासांची धमकी (त्वरित दुर्लक्ष करा)',
        },
        graceWindow: {
          en: 'Your actual bank account cannot be frozen via UPI links',
          hi: 'UPI लिंक से आपका असली बैंक खाता बंद नहीं हो सकता',
          gu: 'UPI લિંકથી તમારું અસલી બેંક ખાતું બંધ થઈ શકે નહીં',
          mr: 'UPI लिंकवरून तुमचे खरे बँक खाते बंद होऊ शकत नाही',
        },
        summary: {
          en: 'Artificial 24-hour panic deadlines are a textbook cyber-scam tactic. Visit your official SBI branch or check YONO / official portal directly if you ever want to confirm KYC status.',
          hi: '24 घंटे में खाता बंद होने की धमकी साइबर ठगों की चाल है। वास्तविक KYC स्थिति जानने के लिए केवल अपनी बैंक शाखा या आधिकारिक ऐप पर जाएं।',
          gu: '24 કલાકમાં ખાતું ફ્રીઝ થવાની ધમકી સાયબર ઠગોની ચાલ છે. સાચી KYC સ્થિતિ જાણવા માત્ર સત્તાવાર બેંક શાખાનો સંપર્ક કરો.',
          mr: '24 तासांत खाते बंद होण्याची धमकी ही सायबर गुन्हेगारांची युक्ती आहे. खात्री करण्यासाठी थेट अधिकृत बँक शाखेत जा.',
        },
        bboxIds: ['bbox-scam-deadline'],
      },
      exactNextAction: {
        title: {
          en: 'Exact Next Action',
          hi: 'अगला सटीक कदम',
          gu: 'આગળનું ચોક્કસ પગલું',
          mr: 'पुढील नेमकी कार्यवाही',
        },
        summary: {
          en: 'Protect your money and report this phishing attempt:',
          hi: 'अपना पैसा सुरक्षित रखें और साइबर सेल में रिपोर्ट करें:',
          gu: 'તમારા પૈસા સુરક્ષિત રાખો અને સાયબર ક્રાઇમમાં રિપોર્ટ કરો:',
          mr: 'तुमचे पैसे सुरक्षित ठेवा आणि सायबर क्राइमकडे तक्रार करा:',
        },
        steps: {
          en: [
            'Do NOT pay ₹4,999, do NOT scan/click rbi-kyc-verify@okicici or http://sbi-kyc-update-alert.in/pay.',
            'Report this notice to National Cyber Crime Helpline 1930 or cybercrime.gov.in.',
            'Forward the generated Fraud Report to your official SBI Home Branch & Cyber Cell.',
          ],
          hi: [
            '₹4,999 का भुगतान न करें और न ही किसी लिंक या UPI आईडी पर क्लिक करें।',
            'राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 या cybercrime.gov.in पर तुरंत शिकायत दर्ज करें।',
            'बनाई गई धोखाधड़ी रिपोर्ट अपनी आधिकारिक SBI शाखा और साइबर सेल को भेजें।',
          ],
          gu: [
            '₹4,999 ચૂકવશો નહીં અને rbi-kyc-verify@okicici કે http:// લિંક ખોલશો નહીં.',
            'નેશનલ સાયબર ક્રાઇમ હેલ્પલાઇન 1930 અથવા cybercrime.gov.in પર તરત ફરિયાદ કરો.',
            'તૈયાર કરેલ છેતરપિંડી અહેવાલ તમારી સત્તાવાર SBI શાખા અને સાયબર સેલને મોકલો.',
          ],
          mr: [
            '₹4,999 भरू नका आणि कोणत्याही बनावट UPI किंवा लिंकवर क्लिक करू नका.',
            'राष्ट्रीय सायबर गुन्हे हेल्पलाइन 1930 किंवा cybercrime.gov.in वर तक्रार नोंदवा.',
            'तयार केलेला फसवणूक अहवाल तुमच्या अधिकृत SBI शाखेत आणि सायबर सेलकडे द्या.',
          ],
        },
        statutoryNote: {
          en: 'RBI KYC Master Direction + Cyber Crime Helpline 1930 (cybercrime.gov.in)',
          hi: 'RBI KYC मास्टर निर्देश + साइबर अपराध हेल्पलाइन 1930',
          gu: 'RBI KYC માસ્ટર ડાયરેક્શન + સાયબર ક્રાઇમ હેલ્પલાઇન 1930',
          mr: 'RBI KYC मास्टर डायरेक्शन + सायबर क्राइम हेल्पलाइन 1930',
        },
        bboxIds: ['bbox-scam-upi'],
      },
    },
    voiceScript: {
      en: 'Critical Scam Alert from NyayaSetu. This notice claiming to be from SBI and RBI Central KYC Compliance Cell is completely fake. Do not pay 4,999 rupees and do not click the unverified UPI link. RBI guidelines confirm banks never charge KYC reactivation fees or freeze accounts via third-party UPI links. Ignore the fake 24-hour deadline and report this immediately on cybercrime dot gov dot in or dial 1930.',
      hi: 'न्यायसेतु की गंभीर धोखाधड़ी चेतावनी। SBI और RBI सेंट्रल KYC सेल के नाम से आया यह नोटिस पूरी तरह फर्जी है। कृपया 4,999 रुपये का भुगतान न करें और न ही दिए गए UPI लिंक पर क्लिक करें। RBI के अनुसार कोई भी बैंक KYC के लिए पैसे नहीं मांगता। 24 घंटे की फर्जी धमकी को अनदेखा करें और तुरंत 1930 पर रिपोर्ट करें।',
      gu: 'ન્યાયસેતુ તરફથી ગંભીર છેતરપિંડીની ચેતવણી. SBI અને RBI સેન્ટ્રલ KYC સેલના નામે આવેલી આ નોટિસ સંપૂર્ણપણે નકલી છે. 4,999 રૂપિયા ચૂકવશો નહીં અને UPI લિંક પર ક્લિક કરશો નહીં. RBI ના નિયમ મુજબ બેંકો ક્યારેય KYC ફી લેતી નથી. આ 24 કલાકની નકલી ધમકીને અવગણો અને 1930 પર ફરિયાદ કરો.',
      mr: 'न्यायसेतू कडून गंभीर फसवणूक इशारा. SBI आणि RBI सेंट्रल KYC सेलच्या नावाने आलेली ही नोटीस पूर्णपणे बनावट आहे. कृपया 4,999 रुपये भरू नका आणि अनोळखी UPI लिंकवर क्लिक करू नका. RBI नियमांनुसार बँका कधीही KYC फी मागत नाहीत. 24 तासांच्या खोट्या धमकीकडे दुर्लक्ष करा आणि 1930 वर तक्रार करा.',
    },
    letterTemplates: {
      en: {
        recipient:
          'The Officer-in-Charge, Cyber Crime Police Station / National Cyber Crime Portal (1930)\n& Copy to: Branch Manager, State Bank of India (Home Branch)',
        subject:
          'Complaint Against Phishing & Impersonation Scam Demanding ₹4,999 KYC Fee — Ref: {{REF_NO}} (Account: {{ACCT_1}})',
        body: `Respected Sir/Madam,

I, {{CONSUMER_NAME}}, holding Savings Account No. {{ACCT_1}} (PAN: {{PAN_1}}), wish to formally report an attempted financial phishing scam impersonating "SBI / RBI Central KYC Compliance Cell" under Reference No. {{REF_NO}} dated 05 Dec 2026.

Details of the Fraudulent Notice:
1. Fake Authority: Purports to be a joint "SBI / RBI Central KYC Compliance Cell", which does not exist under RBI regulations.
2. Coercive Panic Threat: Threatens permanent account freeze within 24 hours unless a ₹4,999.00 "KYC Reactivation Fee" is remitted immediately.
3. Fraudulent Payment Channels: Directs payment to private UPI ID "rbi-kyc-verify@okicici" and phishing URL "http://sbi-kyc-update-alert.in/pay".

In compliance with RBI public advisories confirming that banks never demand fees or freeze accounts via third-party UPI links, I have NOT made any payment. However, as the scammer possesses my account number and PAN details, I request:
- Blocking and forensic investigation of the UPI handle "rbi-kyc-verify@okicici" and domain "sbi-kyc-update-alert.in".
- Confirmation from my home branch that my account {{ACCT_1}} remains safe and no unauthorized KYC modification requests have been initiated.

Yours faithfully,
{{CONSUMER_NAME}}
Account No: {{ACCT_1}}
PAN: {{PAN_1}}`,
      },
      regional: {
        languageCode: 'hi',
        languageName: 'हिन्दी (Hindi)',
        template: {
          recipient:
            'सेवा में, प्रभारी अधिकारी, साइबर क्राइम पुलिस स्टेशन / राष्ट्रीय साइबर पोर्टल (1930)\nप्रतिलिपि: शाखा प्रबंधक, भारतीय स्टेट बैंक (होम ब्रांच)',
          subject:
            'फर्जी "SBI / RBI KYC सेल" द्वारा ₹4,999 ठगी के प्रयास की शिकायत — संदर्भ: {{REF_NO}} (खाता: {{ACCT_1}})',
          body: `महोदय/महोदया,

मैं {{CONSUMER_NAME}}, बचत खाता संख्या {{ACCT_1}} (पैन: {{PAN_1}}) का खाताधारक हूँ। मैं दिनांक 05 Dec 2026 को "SBI / RBI Central KYC Compliance Cell" के फर्जी नाम से आए धोखाधड़ी नोटिस (संदर्भ: {{REF_NO}}) की औपचारिक शिकायत दर्ज करा रहा हूँ।

धोखाधड़ी के मुख्य बिंदु:
1. फर्जी पहचान: नोटिस में SBI और RBI का झूठा संयुक्त नाम इस्तेमाल किया गया है।
2. 24 घंटे की धमकी: 24 घंटे के भीतर खाता स्थायी रूप से फ्रीज़ करने का डर दिखाकर ₹4,999.00 की अवैध "KYC Reactivation Fee" मांगी गई है।
3. संदिग्ध UPI एवं लिंक: भुगतान के लिए निजी UPI आईडी "rbi-kyc-verify@okicici" और नकली वेबसाइट "http://sbi-kyc-update-alert.in/pay" दी गई है।

RBI दिशानिर्देशों के अनुसार कोई भी बैंक KYC के लिए शुल्क या UPI भुगतान नहीं मांगता, इसलिए मैंने कोई भुगतान नहीं किया है। चूंकि जालसाज़ के पास मेरा खाता नंबर और पैन विवरण है, अतः अनुरोध है कि उपरोक्त UPI आईडी एवं डोमेन को तुरंत ब्लॉक किया जाए तथा मेरे खाते {{ACCT_1}} की सुरक्षा सुनिश्चित की जाए।

भवदीय,
{{CONSUMER_NAME}}
खाता संख्या: {{ACCT_1}}
पैन नंबर: {{PAN_1}}`,
        },
      },
    },
  },
  {
    id: 'sample-bank-penalty',
    kind: 'bank_penalty',
    shortTitle: {
      en: 'Bank Hidden Penalty Notice',
      hi: 'बैंक का गुप्त जुर्माना नोटिस',
      gu: 'બેંકની છૂપી પેનલ્ટી નોટિસ',
      mr: 'बँकेची छुप्या दंडाची नोटीस',
    },
    categoryBadge: {
      en: 'RB-IOS 2026 • Fee Dispute',
      hi: 'RB-IOS 2026 • शुल्क विवाद',
      gu: 'RB-IOS 2026 • ફી વિવાદ',
      mr: 'RB-IOS 2026 • शुल्क तक्रार',
    },
    subtitle: {
      en: '₹1,180 MAB penalty without 30-day notice',
      hi: 'बिना 30-दिन सूचना के ₹1,180 MAB जुर्माना',
      gu: '30-દિવસની જાણ વિના ₹1,180 MAB દંડ',
      mr: '30-दिवसांच्या सूचनेशिवाय ₹1,180 MAB दंड',
    },
    rawText: `HDFC BANK LIMITED — RETAIL BANKING OPERATIONS
NOTICE OF ACCOUNT SERVICE CHARGES & AUTO-DEBIT INTIMATION
Reference: HDFC/CHG/2026/8841 | Date: 01 Dec 2026
Customer Name: Meera Deshmukh | Registered Mobile: +91 98201 77412
Account No: 501002948172 (Regular Savings Account)

SUMMARY OF CUMULATIVE PENALTY LEVIED:
Monthly Average Balance (MAB) Non-Maintenance Penalty (Q3): ₹1,000.00
Applicable GST @ 18%: ₹180.00
Total Auto-Debited / Recoverable Penalty: ₹1,180.00

REMARKS & INTIMATION LOG:
Cumulative charges applied directly via system batch run on 28 Nov 2026 without prior 30-day SMS or Email shortfall intimation due to alert-gateway sync delay.
Grievance Redressal: Contact Bank Nodal Officer within 30 days. Escalations governed by Reserve Bank - Integrated Ombudsman Scheme (RB-IOS), 2026 (cms.rbi.org.in / Toll-Free 14448) within 90 days.`,
    entities: {
      consumerName: 'Meera Deshmukh',
      accountNumber: '501002948172',
      phoneNumber: '+91 98201 77412',
      referenceNumber: 'HDFC/CHG/2026/8841',
      issuerName: 'HDFC Bank Ltd. (Retail Banking Operations)',
      issueDate: '01 Dec 2026',
      dueDate: '31 Dec 2026 (30-Day Bank Complaint Window)',
      billedAmount: 1180,
      expectedAmount: 0,
      discrepancyAmount: 1180,
      currencySymbol: '₹',
      penaltyFee: 1180,
    },
    boundingBoxes: [
      {
        id: 'bbox-bank-header',
        label: 'Official Bank Reference & Account',
        severity: 'verified',
        x: 34,
        y: 162,
        width: 732,
        height: 110,
        sourceLine: 'Line 3–5: Ref HDFC/CHG/2026/8841 • Account 501002948172',
        description: 'Genuine HDFC Bank notice reference and masked account number.',
      },
      {
        id: 'bbox-bank-penalty',
        label: 'Cumulative ₹1,180 MAB Penalty',
        severity: 'warning',
        x: 34,
        y: 344,
        width: 732,
        height: 146,
        sourceLine: 'Line 8–10: ₹1,000 MAB Penalty + ₹180 GST = ₹1,180 Auto-Debit',
        description: 'Cumulative minimum balance penalty plus 18% GST.',
      },
      {
        id: 'bbox-bank-nointimation',
        label: 'Missing 30-Day Prior Intimation',
        severity: 'critical',
        x: 34,
        y: 540,
        width: 732,
        height: 120,
        sourceLine: 'Line 13: Applied "without prior 30-day SMS or Email shortfall intimation"',
        description: 'Violates mandatory RBI prior-notice rule before levying MAB fees.',
      },
      {
        id: 'bbox-bank-ombudsman',
        label: 'RB-IOS 2026 Escalation Window',
        severity: 'info',
        x: 34,
        y: 710,
        width: 732,
        height: 120,
        sourceLine: 'Line 14: 30-Day Bank Complaint / 90-Day RBI Ombudsman (cms.rbi.org.in / 14448)',
        description: 'Statutory escalation timeline under Reserve Bank – Integrated Ombudsman Scheme.',
      },
    ],
    vernacular: {
      whatIsThis: {
        title: {
          en: 'What This Document Is',
          hi: 'यह दस्तावेज़ क्या है',
          gu: 'આ દસ્તાવેજ શું છે',
          mr: 'हा दस्तऐवज काय आहे',
        },
        docType: {
          en: 'Genuine Bank Penalty & Auto-Debit Notice',
          hi: 'बैंक का वास्तविक जुर्माना एवं ऑटो-डेबिट नोटिस',
          gu: 'બેંકની અસલી પેનલ્ટી અને ઓટો-ડેબિટ નોટિસ',
          mr: 'बँकेची खरी दंड आणि ऑटो-डेबिट नोटीस',
        },
        issuer: {
          en: 'HDFC Bank Ltd. (Ref: HDFC/CHG/2026/8841)',
          hi: 'HDFC बैंक लि. (संदर्भ: HDFC/CHG/2026/8841)',
          gu: 'HDFC બેંક લિ. (સંદર્ભ: HDFC/CHG/2026/8841)',
          mr: 'HDFC बँक लि. (संदर्भ: HDFC/CHG/2026/8841)',
        },
        summary: {
          en: 'This is a genuine notice from HDFC Bank for Account 501002948172 imposing ₹1,180 in Minimum Average Balance (MAB) penalties — but it admits skipping mandatory prior notice.',
          hi: 'यह खाता 501002948172 के लिए HDFC बैंक का वास्तविक नोटिस है जिसमें ₹1,180 न्यूनतम बैलेंस जुर्माना लगाया गया है — लेकिन इसमें 30-दिन पूर्व सूचना नहीं दी गई।',
          gu: 'આ ખાતા નં. 501002948172 માટે HDFC બેંકની અસલી નોટિસ છે જેમાં ₹1,180 મિનિમમ બેલેન્સ દંડ લગાવાયો છે — પરંતુ અગાઉથી 30 દિવસની જાણ કરાઈ નથી.',
          mr: 'ही खाते क्र. 501002948172 साठी HDFC बँकेची खरी नोटीस असून ₹1,180 किमान शिल्लक दंड लावला आहे — पण पूर्वसूचना न दिल्याचे यात मान्य केले आहे.',
        },
        bboxIds: ['bbox-bank-header', 'bbox-bank-penalty'],
      },
      amountAndAudit: {
        title: {
          en: 'Amount & Audit Breakdown',
          hi: 'राशि और ऑडिट विवरण',
          gu: 'રકમ અને ઓડિટ વિગત',
          mr: 'रक्कम आणि ऑडिट तपशील',
        },
        billedLabel: {
          en: '₹1,180 Charged',
          hi: '₹1,180 वसूला गया',
          gu: '₹1,180 વસૂલ્યા',
          mr: '₹1,180 आकारले',
        },
        expectedLabel: {
          en: '₹0 Compliant Fee',
          hi: '₹0 नियमसंगत शुल्क',
          gu: '₹0 નિયમ મુજબ ફી',
          mr: '₹0 नियमानुसार शुल्क',
        },
        discrepancyLabel: {
          en: '₹1,180 Refundable',
          hi: '₹1,180 रिफंड योग्य',
          gu: '₹1,180 પરત મળવાપાત્ર',
          mr: '₹1,180 परत मिळण्यायोग्य',
        },
        summary: {
          en: '₹1,000 penalty + ₹180 GST (₹1,180) was imposed WITHOUT the mandatory 30-day prior SMS/email shortfall alert required by RBI rules — making it non-compliant and refundable.',
          hi: 'RBI नियमों के तहत अनिवार्य 30-दिन पूर्व SMS/ईमेल सूचना दिए बिना ₹1,000 जुर्माना + ₹180 GST (₹1,180) काटा गया, जो नियम विरुद्ध और रिफंड योग्य है।',
          gu: 'RBI ના નિયમ મુજબ ફરજિયાત 30-દિવસ અગાઉ SMS/ઇમેઇલ જાણ કર્યા વિના ₹1,000 દંડ + ₹180 GST (₹1,180) વસૂલાયા છે, જે પરત મળવાપાત્ર છે.',
          mr: 'RBI नियमांनुसार 30 दिवसांपूर्वी SMS/ईमेल सूचना न देता ₹1,000 दंड + ₹180 GST (₹1,180) आकारले गेले, जे नियमबाह्य आणि परत मिळण्यायोग्य आहे.',
        },
        bboxIds: ['bbox-bank-penalty', 'bbox-bank-nointimation'],
      },
      deadlineAndGrace: {
        title: {
          en: 'Hard Deadline & Escalation Window',
          hi: 'अंतिम समय-सीमा और लोकपाल अवधि',
          gu: 'અંતિમ તારીખ અને લોકપાલ સમયગાળો',
          mr: 'अंतिम मुदत आणि लोकपाल कालावधी',
        },
        hardDeadline: {
          en: '30 Days (Bank Complaint) → 31 Dec 2026',
          hi: '30 दिन (बैंक शिकायत) → 31 दिसंबर 2026',
          gu: '30 દિવસ (બેંક ફરિયાદ) → 31 ડિસેમ્બર 2026',
          mr: '30 दिवस (बँक तक्रार) → 31 डिसेंबर 2026',
        },
        graceWindow: {
          en: '90-Day RBI Ombudsman Window (cms.rbi.org.in / 14448)',
          hi: '90-दिन RBI लोकपाल अपील (cms.rbi.org.in / 14448)',
          gu: '90-દિવસ RBI લોકપાલ અપીલ (cms.rbi.org.in / 14448)',
          mr: '90-दिवस RBI लोकपाल तक्रार (cms.rbi.org.in / 14448)',
        },
        summary: {
          en: 'First submit a written refund request to HDFC Bank. If the bank does not refund within 30 days, escalate free of cost to the RBI Ombudsman (cms.rbi.org.in or 14448) within 90 days.',
          hi: 'पहले HDFC बैंक को लिखित रिफंड शिकायत दें। 30 दिनों में समाधान न होने पर 90 दिनों के भीतर RBI लोकपाल (cms.rbi.org.in या 14448) में निःशुल्क शिकायत करें।',
          gu: 'પ્રથમ HDFC બેંકને લેખિત ફરિયાદ કરો. 30 દિવસમાં રિફંડ ન મળે તો 90 દિવસમાં RBI લોકપાલ (cms.rbi.org.in અથવા 14448) પર મફત અપીલ કરો.',
          mr: 'प्रथम HDFC बँकेकडे लेखी तक्रार नोंदवा. 30 दिवसांत परतावा न मिळाल्यास 90 दिवसांच्या आत RBI लोकपाल (cms.rbi.org.in किंवा 14448) कडे मोफत तक्रार करा.',
        },
        bboxIds: ['bbox-bank-ombudsman'],
      },
      exactNextAction: {
        title: {
          en: 'Exact Next Action',
          hi: 'अगला सटीक कदम',
          gu: 'આગળનું ચોક્કસ પગલું',
          mr: 'पुढील नेमकी कार्यवाही',
        },
        summary: {
          en: 'Claim a full ₹1,180 reversal citing RB-IOS, 2026:',
          hi: 'RB-IOS, 2026 का हवाला देते हुए ₹1,180 की पूर्ण वापसी का दावा करें:',
          gu: 'RB-IOS, 2026 નો હવાલો આપી ₹1,180 પરત મેળવવા દાવો કરો:',
          mr: 'RB-IOS, 2026 चा संदर्भ देऊन ₹1,180 पूर्ण परताव्याचा दावा करा:',
        },
        steps: {
          en: [
            'Send the generated RB-IOS Fee Reversal letter to HDFC Bank Grievance Redressal / Nodal Officer.',
            'Keep the Complaint Ticket / Acknowledgment number for the mandatory 30-day bank waiting period.',
            'If unpaid after 30 days, file online on cms.rbi.org.in (or call 14448) claiming ₹1,180 refund.',
          ],
          hi: [
            'HDFC बैंक शिकायत निवारण / नोडल अधिकारी को RB-IOS शुल्क वापसी पत्र भेजें।',
            'अनिवार्य 30-दिन की अवधि के लिए शिकायत टिकट नंबर सुरक्षित रखें।',
            '30 दिन में रिफंड न मिलने पर cms.rbi.org.in या 14448 पर ₹1,180 वापसी की शिकायत करें।',
          ],
          gu: [
            'HDFC બેંકના નોડલ ઓફિસરને RB-IOS ફી રિફંડ પત્ર મોકલો અને ફરિયાદ નંબર મેળવો.',
            'બેંકના 30-દિવસના જવાબની અવધિ સુધી રસીદ સાચવી રાખો.',
            '30 દિવસમાં પૈસા પરત ન મળે તો cms.rbi.org.in અથવા 14448 પર RBI લોકપાલમાં ફરિયાદ કરો.',
          ],
          mr: [
            'HDFC बँकेच्या नोडल अधिकाऱ्याकडे RB-IOS शुल्क परतावा पत्र पाठवा आणि तक्रार क्रमांक घ्या.',
            '30 दिवसांच्या बँक मुदतीसाठी पावती जतन करा.',
            '30 दिवसांत परतावा न मिळाल्यास cms.rbi.org.in किंवा 14448 वर तक्रार दाखल करा.',
          ],
        },
        statutoryNote: {
          en: 'Reserve Bank – Integrated Ombudsman Scheme (RB-IOS), 2026 • cms.rbi.org.in / 14448',
          hi: 'रिज़र्व बैंक – एकीकृत लोकपाल योजना (RB-IOS), 2026 • cms.rbi.org.in / 14448',
          gu: 'રિઝર્વ બેંક – ઇન્ટિગ્રેટેડ ઓમ્બડ્સમેન સ્કીમ (RB-IOS), 2026 • cms.rbi.org.in / 14448',
          mr: 'रिझर्व्ह बँक – एकात्मिक लोकपाल योजना (RB-IOS), 2026 • cms.rbi.org.in / 14448',
        },
        bboxIds: ['bbox-bank-nointimation', 'bbox-bank-ombudsman'],
      },
    },
    voiceScript: {
      en: 'NyayaSetu Regulatory Audit for your HDFC Bank penalty notice. This is a genuine bank letter, but the 1,180 rupee minimum balance penalty violates RBI rules because the bank failed to send a mandatory 30-day prior SMS or email alert. Submit the generated dispute letter to the Bank Nodal Officer immediately. If the bank does not refund within 30 days, escalate to the RBI Ombudsman at cms dot rbi dot org dot in or call 14448 within 90 days.',
      hi: 'न्यायसेतु ऑडिट रिपोर्ट। यह HDFC बैंक का वास्तविक नोटिस है, लेकिन बिना 30-दिन पूर्व SMS या ईमेल सूचना के लगाया गया 1,180 रुपये का न्यूनतम बैलेंस जुर्माना RBI नियमों का उल्लंघन है। तुरंत बैंक नोडल अधिकारी को विवाद पत्र भेजें। यदि 30 दिनों में रिफंड नहीं मिलता है, तो 90 दिनों के भीतर RBI लोकपाल पोर्टल या 14448 पर शिकायत करें।',
      gu: 'ન્યાયસેતુ ઓડિટ રિપોર્ટ. આ HDFC બેંકની સાચી નોટિસ છે, પરંતુ ફરજિયાત 30-દિવસ અગાઉ SMS કે ઇમેઇલ જાણ કર્યા વિના વસૂલાયેલો 1,180 રૂપિયાનો દંડ RBI ના નિયમોની વિરુદ્ધ છે. તરત જ બેંક નોડલ ઓફિસરને ફરિયાદ પત્ર મોકલો. જો 30 દિવસમાં રિફંડ ન મળે, તો 90 દિવસમાં RBI લોકપાલ હેલ્પલાઇન 14448 પર ફરિયાદ કરો.',
      mr: 'न्यायसेतू ऑडिट अहवाल. ही HDFC बँकेची खरी नोटीस आहे, परंतु 30 दिवसांपूर्वी SMS किंवा ईमेल सूचना न देता लावलेला 1,180 रुपयांचा किमान शिल्लक दंड RBI नियमांचे उल्लंघन आहे. बँक नोडल अधिकाऱ्याकडे त्वरित तक्रार पत्र पाठवा. 30 दिवसांत परतावा न मिळाल्यास 90 दिवसांत RBI लोकपाल हेल्पलाइन 14448 वर तक्रार करा.',
    },
    letterTemplates: {
      en: {
        recipient:
          'The Principal Nodal Officer / Grievance Redressal Officer,\nHDFC Bank Limited,\nRetail Banking Customer Care, Mumbai',
        subject:
          'Request for Full Reversal of ₹1,180 MAB Non-Maintenance Penalty (No Prior 30-Day Intimation) — Ref: {{REF_NO}} | Account: {{ACCT_1}}',
        body: `Respected Sir/Madam,

I am writing as the holder of Savings Account No. {{ACCT_1}} (Registered Mobile: {{PHONE_1}}) regarding your notice dated 01 Dec 2026 (Ref: {{REF_NO}}) levying cumulative Monthly Average Balance (MAB) non-maintenance charges of ₹1,180.00 (₹1,000.00 penalty + ₹180.00 GST).

I formally request a 100% reversal and refund of ₹1,180.00 on the following regulatory grounds:

1. Violation of Mandatory 30-Day Prior Notice: Under the RBI Master Circular on Customer Service in Banks, banks are strictly required to notify customers via SMS/email/letter at least one month (30 days) in advance before imposing minimum balance shortfall penalties. Your own notice confirms that charges were batch-debited on 28 Nov 2026 without prior 30-day intimation.
2. Right to Redressal under RB-IOS, 2026: As per the Reserve Bank – Integrated Ombudsman Scheme (RB-IOS), 2026, levying non-intimated penal charges constitutes a deficiency in banking service.

Kindly reverse the entire ₹1,180.00 into Account {{ACCT_1}} and provide a written complaint reference number. Please note that if this grievance is not resolved within 30 days, I will escalate the claim within the 90-day statutory window to the RBI Ombudsman via cms.rbi.org.in (Toll-Free: 14448).

Yours faithfully,
{{CONSUMER_NAME}}
Account No: {{ACCT_1}}
Mobile: {{PHONE_1}}`,
      },
      regional: {
        languageCode: 'hi',
        languageName: 'हिन्दी (Hindi)',
        template: {
          recipient:
            'सेवा में, प्रधान नोडल अधिकारी / शिकायत निवारण अधिकारी,\nHDFC बैंक लिमिटेड,\nरिटेल बैंकिंग कस्टमर केयर, मुंबई',
          subject:
            'बिना 30-दिन पूर्व सूचना के लगाए गए ₹1,180 न्यूनतम बैलेंस जुर्माने की वापसी हेतु आवेदन — संदर्भ: {{REF_NO}} | खाता: {{ACCT_1}}',
          body: `महोदय/महोदया,

मैं {{CONSUMER_NAME}}, बचत खाता संख्या {{ACCT_1}} (मोबाइल: {{PHONE_1}}) का धारक हूँ। मुझे दिनांक 01 Dec 2026 का नोटिस (संदर्भ: {{REF_NO}}) प्राप्त हुआ है जिसमें ₹1,180.00 (₹1,000.00 जुर्माना + ₹180.00 GST) का न्यूनतम बैलेंस (MAB) शुल्क लगाया गया है।

मैं निम्नलिखित नियामक आधार पर ₹1,180.00 की पूर्ण वापसी (Refund) की मांग करता/करती हूँ:

1. अनिवार्य 30-दिन पूर्व सूचना का उल्लंघन: भारतीय रिज़र्व बैंक (RBI) के ग्राहक सेवा मास्टर परिपत्र के अनुसार न्यूनतम बैलेंस कम होने पर जुर्माना लगाने से 30 दिन पहले SMS/ईमेल द्वारा सूचित करना अनिवार्य है। आपके नोटिस में स्वयं स्वीकार किया गया है कि 28 Nov 2026 को बिना पूर्व सूचना के यह शुल्क काटा गया।
2. RB-IOS, 2026 के तहत अधिकार: रिज़र्व बैंक – एकीकृत लोकपाल योजना (RB-IOS), 2026 के अंतर्गत बिना पूर्व सूचना के दंडात्मक शुल्क वसूलना बैंकिंग सेवा में कमी माना जाता है।

कृपया मेरे खाते {{ACCT_1}} में ₹1,180.00 की पूरी राशि वापस करें और शिकायत संख्या प्रदान करें। यदि 30 दिनों के भीतर समाधान नहीं होता है, तो मैं 90 दिनों की वैधानिक अवधि के भीतर RBI लोकपाल (cms.rbi.org.in / टोल-फ्री 14448) में शिकायत दर्ज कराऊँगा/कराऊँगी।

भवदीय,
{{CONSUMER_NAME}}
खाता संख्या: {{ACCT_1}}
मोबाइल: {{PHONE_1}}`,
        },
      },
    },
  },
];
