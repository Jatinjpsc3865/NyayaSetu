import { LanguageCode } from '../types';

export const LANGUAGES: {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  speechLang: string;
}[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', speechLang: 'en-IN' },
  { code: 'hi', shortLabel: 'हिं', nativeName: 'हिन्दी', speechLang: 'hi-IN' },
  { code: 'gu', shortLabel: 'ગુ', nativeName: 'ગુજરાતી', speechLang: 'gu-IN' },
  { code: 'mr', shortLabel: 'मरा', nativeName: 'मराठी', speechLang: 'mr-IN' },
];

export const UI_LABELS: Record<
  LanguageCode,
  {
    tagline: string;
    privacyFirstChip: string;
    privacyPopoverTitle: string;
    pillPii: string;
    pillGrounding: string;
    pillOffline: string;
    offlineReadyTooltip: string;
    stepUpload: string;
    stepDecode: string;
    stepAct: string;
    uploadMainTitle: string;
    uploadSubtitle: string;
    orTrySample: string;
    changeNotice: string;
    clearNotice: string;
    emptyStateTitle: string;
    emptyStateSubtitle: string;
    loadSampleHeading: string;
    uploadTitle: string;
    privacyShieldActive: string;
    redactionsCount: string;
    inspectLink: string;
    inspectPayloadBtn: string;
    hidePayloadBtn: string;
    localOriginalTitle: string;
    scrubbedCloudTitle: string;
    sourceLineVerified: string;
    documentFacsimileTitle: string;
    viewOriginalNoticeMobile: string;
    viewInDocument: string;
    originalMode: string;
    maskedMode: string;
    fitWidth: string;
    hoverHint: string;
    billedLabel: string;
    expectedLabel: string;
    discrepancyLabel: string;
    listenBtn: string;
    pauseBtn: string;
    stopBtn: string;
    speakingStatus: string;
    generateLetterBtn: string;
    tabSummary: string;
    tabAmounts: string;
    tabDeadline: string;
    tabNextSteps: string;
    tabLegalBasis: string;
    dueLabel: string;
    daysLeftLabel: string;
    statutoryBasis: string;
    hardDeadlineLabel: string;
    graceWindowLabel: string;
    redFlagsHeading: string;
    citationsHeading: string;
    modalTitle: string;
    modalSubtitle: string;
    copyLetterBtn: string;
    copiedLabel: string;
    printLetterBtn: string;
    closeBtn: string;
    rehydratedBanner: string;
  }
> = {
  en: {
    tagline: 'Privacy-First Vernacular Bill & Notice Decoder',
    privacyFirstChip: 'Privacy-first',
    privacyPopoverTitle: 'Zero-Leak Privacy Architecture',
    pillPii: '100% Client-Side PII Masking',
    pillGrounding: 'Zero-Hallucination Source Grounding',
    pillOffline: 'Offline Ready',
    offlineReadyTooltip: 'Offline ready — runs 100% locally in your browser',
    stepUpload: 'Upload',
    stepDecode: 'Decode',
    stepAct: 'Act',
    uploadMainTitle: 'Upload a bill or notice',
    uploadSubtitle: 'Drag & drop PDF, PNG, JPG, or TXT — analyzed locally with zero data upload',
    orTrySample: 'Or try a sample',
    changeNotice: 'Change',
    clearNotice: 'Clear',
    emptyStateTitle: 'No notice loaded yet',
    emptyStateSubtitle: 'Upload a document above or pick one of the 3 sample notices to decode it.',
    loadSampleHeading: 'Load Sample Notice',
    uploadTitle: 'Upload Custom Bill / Notice',
    privacyShieldActive: 'Privacy Shield Active',
    redactionsCount: 'identifiers masked locally',
    inspectLink: 'Inspect',
    inspectPayloadBtn: 'Inspect',
    hidePayloadBtn: 'Close',
    localOriginalTitle: 'Local Original (Stays in Browser)',
    scrubbedCloudTitle: 'Scrubbed Cloud Payload (Zero PII)',
    sourceLineVerified: 'Source Line Verified',
    documentFacsimileTitle: 'Original Document',
    viewOriginalNoticeMobile: 'View original notice',
    viewInDocument: 'View in document',
    originalMode: 'Original',
    maskedMode: 'Masked',
    fitWidth: 'Fit width',
    hoverHint: 'Click any finding or box to inspect grounded lines',
    billedLabel: 'Charged',
    expectedLabel: 'Fair',
    discrepancyLabel: 'Discrepancy',
    listenBtn: 'Listen in English',
    pauseBtn: 'Pause audio',
    stopBtn: 'Stop',
    speakingStatus: 'Reading summary aloud…',
    generateLetterBtn: 'Generate dispute letter',
    tabSummary: 'Summary',
    tabAmounts: 'Amounts',
    tabDeadline: 'Deadline',
    tabNextSteps: 'Next steps',
    tabLegalBasis: 'Legal basis',
    dueLabel: 'Due',
    daysLeftLabel: 'days left',
    statutoryBasis: 'Statutory Basis',
    hardDeadlineLabel: 'Hard Deadline',
    graceWindowLabel: 'Grace / Escalation Window',
    redFlagsHeading: 'Forensic Findings',
    citationsHeading: 'Applicable Statutory Citations',
    modalTitle: 'Formal Dispute & Grievance Letter',
    modalSubtitle: 'Masked PII re-hydrated locally inside your browser — ready to print or send.',
    copyLetterBtn: 'Copy Letter',
    copiedLabel: 'Copied!',
    printLetterBtn: 'Print / Save as PDF',
    closeBtn: 'Close',
    rehydratedBanner: 'Local PII Re-hydration Complete (Never Sent to Any Server)',
  },
  hi: {
    tagline: 'गोपनीयता-प्रथम देशी भाषा बिल और नोटिस फ़ोरेंसिक्स',
    privacyFirstChip: 'प्राइवेसी-प्रथम',
    privacyPopoverTitle: 'जीरो-लीक गोपनीयता सुरक्षा',
    pillPii: '100% ब्राउज़र में PII मास्किंग',
    pillGrounding: 'सटीक स्रोत लाइन सत्यापन',
    pillOffline: 'ऑफ़लाइन तैयार',
    offlineReadyTooltip: 'ऑफ़लाइन तैयार — आपके ब्राउज़र में 100% स्थानीय रूप से चलता है',
    stepUpload: 'अपलोड',
    stepDecode: 'जांच',
    stepAct: 'कार्रवाई',
    uploadMainTitle: 'बिल या नोटिस अपलोड करें',
    uploadSubtitle: 'PDF, PNG, JPG या TXT यहाँ छोड़ें — बिना सर्वर भेजे स्थानीय विश्लेषण',
    orTrySample: 'या एक नमूना चुनें',
    changeNotice: 'बदलें',
    clearNotice: 'हटाएं',
    emptyStateTitle: 'कोई नोटिस लोड नहीं है',
    emptyStateSubtitle: 'ऊपर अपना दस्तावेज़ अपलोड करें या नीचे से एक नमूना चुनें।',
    loadSampleHeading: 'नमूना नोटिस लोड करें',
    uploadTitle: 'कस्टम बिल / नोटिस अपलोड करें',
    privacyShieldActive: 'प्राइवेसी शील्ड सक्रिय',
    redactionsCount: 'पहचान स्थानीय रूप से छिपाई गईं',
    inspectLink: 'जांचें',
    inspectPayloadBtn: 'जांचें',
    hidePayloadBtn: 'बंद करें',
    localOriginalTitle: 'स्थानीय मूल दस्तावेज़ (सिर्फ़ ब्राउज़र में)',
    scrubbedCloudTitle: 'स्क्रब्ड क्लाउड पेलोड (शून्य व्यक्तिगत डेटा)',
    sourceLineVerified: 'स्रोत पंक्ति सत्यापित',
    documentFacsimileTitle: 'मूल दस्तावेज़',
    viewOriginalNoticeMobile: 'मूल नोटिस देखें',
    viewInDocument: 'दस्तावेज़ में देखें',
    originalMode: 'मूल',
    maskedMode: 'मास्क्ड',
    fitWidth: 'फ़िट चौड़ाई',
    hoverHint: 'स्रोत पंक्ति देखने के लिए किसी भी बिंदु पर क्लिक करें',
    billedLabel: 'मांगी राशि',
    expectedLabel: 'उचित राशि',
    discrepancyLabel: 'अंतर / वापसी',
    listenBtn: 'हिन्दी में सुनें',
    pauseBtn: 'रोकें',
    stopBtn: 'बंद करें',
    speakingStatus: 'सारांश पढ़कर सुनाया जा रहा है…',
    generateLetterBtn: 'विवाद पत्र बनाएं',
    tabSummary: 'सारांश',
    tabAmounts: 'राशि',
    tabDeadline: 'अंतिम तिथि',
    tabNextSteps: 'अगले कदम',
    tabLegalBasis: 'कानूनी आधार',
    dueLabel: 'अंतिम तिथि',
    daysLeftLabel: 'दिन शेष',
    statutoryBasis: 'कानूनी आधार',
    hardDeadlineLabel: 'अंतिम तिथि',
    graceWindowLabel: 'रियायत / अपील अवधि',
    redFlagsHeading: 'फ़ोरेंसिक निष्कर्ष',
    citationsHeading: 'लागू कानूनी प्रावधान',
    modalTitle: 'औपचारिक विवाद एवं शिकायत पत्र',
    modalSubtitle: 'छिपाई गई जानकारी आपके ब्राउज़र में ही वापस जोड़ी गई — प्रिंट या भेजने के लिए तैयार।',
    copyLetterBtn: 'पत्र कॉपी करें',
    copiedLabel: 'कॉपी हो गया!',
    printLetterBtn: 'प्रिंट / PDF सहेजें',
    closeBtn: 'बंद करें',
    rehydratedBanner: 'स्थानीय PII पुनः संयोजन पूर्ण (कोई डेटा सर्वर पर नहीं भेजा गया)',
  },
  gu: {
    tagline: 'ગોપનીયતા-પ્રથમ સ્થાનિક ભાષા બિલ અને નોટિસ ફોરેન્સિક્સ',
    privacyFirstChip: 'પ્રાઇવસી-પ્રથમ',
    privacyPopoverTitle: 'ઝીરો-લીક ગોપનીયતા સુરક્ષા',
    pillPii: '100% બ્રાઉઝરમાં PII માસ્કિંગ',
    pillGrounding: 'શૂન્ય-ભ્રમ સ્રોત ચકાસણી',
    pillOffline: 'ઓફલાઇન તૈયાર',
    offlineReadyTooltip: 'ઓફલાઇન તૈયાર — તમારા બ્રાઉઝરમાં 100% સ્થાનિક રીતે ચાલે છે',
    stepUpload: 'અપલોડ',
    stepDecode: 'તપાસ',
    stepAct: 'પગલું',
    uploadMainTitle: 'બિલ અથવા નોટિસ અપલોડ કરો',
    uploadSubtitle: 'PDF, PNG, JPG અથવા TXT મૂકો — કોઈ ડેટા બહાર મોકલ્યા વિના લોકલ તપાસ',
    orTrySample: 'અથવા નમૂનો અજમાવો',
    changeNotice: 'બદલો',
    clearNotice: 'દૂર કરો',
    emptyStateTitle: 'કોઈ નોટિસ લોડ થઈ નથી',
    emptyStateSubtitle: 'ઉપર દસ્તાવેજ અપલોડ કરો અથવા નીચેથી નમૂનાની નોટિસ પસંદ કરો.',
    loadSampleHeading: 'નમૂના નોટિસ લોડ કરો',
    uploadTitle: 'કસ્ટમ બિલ / નોટિસ અપલોડ કરો',
    privacyShieldActive: 'પ્રાઇવસી શીલ્ડ સક્રિય',
    redactionsCount: 'ઓળખની વિગતો સ્થાનિક સ્તરે છુપાવાઈ',
    inspectLink: 'તપાસો',
    inspectPayloadBtn: 'તપાસો',
    hidePayloadBtn: 'બંધ કરો',
    localOriginalTitle: 'સ્થાનિક મૂળ દસ્તાવેજ (માત્ર બ્રાઉઝરમાં)',
    scrubbedCloudTitle: 'સ્ક્રબ્ડ ક્લાઉડ પેલોડ (શૂન્ય PII)',
    sourceLineVerified: 'સ્રોત લાઇન ચકાસાયેલ',
    documentFacsimileTitle: 'મૂળ દસ્તાવેજ',
    viewOriginalNoticeMobile: 'મૂળ નોટિસ જુઓ',
    viewInDocument: 'દસ્તાવેજમાં જુઓ',
    originalMode: 'મૂળ',
    maskedMode: 'માસ્ક્ડ',
    fitWidth: 'ફિટ પહોળાઈ',
    hoverHint: 'સ્રોત લાઇન જોવા કોઈપણ મુદ્દા પર ક્લિક કરો',
    billedLabel: 'વસૂલેલ',
    expectedLabel: 'યોગ્ય',
    discrepancyLabel: 'તફાવત',
    listenBtn: 'ગુજરાતીમાં સાંભળો',
    pauseBtn: 'થોભાવો',
    stopBtn: 'બંધ કરો',
    speakingStatus: 'સારાંશ વંચાઈ રહ્યો છે…',
    generateLetterBtn: 'તકરાર પત્ર બનાવો',
    tabSummary: 'સારાંશ',
    tabAmounts: 'રકમ',
    tabDeadline: 'અંતિમ તારીખ',
    tabNextSteps: 'આગળનાં પગલાં',
    tabLegalBasis: 'કાયદાકીય આધાર',
    dueLabel: 'નિયત તારીખ',
    daysLeftLabel: 'દિવસ બાકી',
    statutoryBasis: 'કાયદાકીય આધાર',
    hardDeadlineLabel: 'અંતિમ તારીખ',
    graceWindowLabel: 'રાહત / અપીલ સમયગાળો',
    redFlagsHeading: 'ફોરેન્સિક તારણો',
    citationsHeading: 'લાગુ કાયદાકીય જોગવાઈઓ',
    modalTitle: 'સત્તાવાર તકરાર અને ફરિયાદ પત્ર',
    modalSubtitle: 'છુપાવેલ વિગતો તમારા બ્રાઉઝરમાં જ પુનઃ ઉમેરાઈ છે — પ્રિન્ટ કે મોકલવા માટે તૈયાર.',
    copyLetterBtn: 'પત્ર કોપી કરો',
    copiedLabel: 'કોપી થઈ ગયું!',
    printLetterBtn: 'પ્રિન્ટ / PDF સેવ કરો',
    closeBtn: 'બંધ કરો',
    rehydratedBanner: 'સ્થાનિક PII પુનઃસંયોજન પૂર્ણ (કોઈ ડેટા સર્વર પર મોકલાયો નથી)',
  },
  mr: {
    tagline: 'गोपनीयता-प्रथम प्रादेशिक बिल आणि नोटीस फॉरेन्सिक्स',
    privacyFirstChip: 'प्रायव्हसी-प्रथम',
    privacyPopoverTitle: 'झिरो-लीक गोपनीयता सुरक्षा',
    pillPii: '100% ब्राउझरमध्ये PII मास्किंग',
    pillGrounding: 'अचूक मूळ ओळ पडताळणी',
    pillOffline: 'ऑफलाइन तयार',
    offlineReadyTooltip: 'ऑफलाइन तयार — तुमच्या ब्राउझरमध्ये 100% स्थानिक पातळीवर चालते',
    stepUpload: 'अपलोड',
    stepDecode: 'तपासणी',
    stepAct: 'कृती',
    uploadMainTitle: 'बिल किंवा नोटीस अपलोड करा',
    uploadSubtitle: 'PDF, PNG, JPG किंवा TXT ड्रॉप करा — सर्व डेटा ब्राउझरमध्येच राहतो',
    orTrySample: 'किंवा नमुना पहा',
    changeNotice: 'बदला',
    clearNotice: 'काढा',
    emptyStateTitle: 'कोणतीही नोटीस लोड केलेली नाही',
    emptyStateSubtitle: 'वर दस्तऐवज अपलोड करा किंवा खालीलपैकी एक नमुना निवडा.',
    loadSampleHeading: 'नमुना नोटीस लोड करा',
    uploadTitle: 'कस्टम बिल / नोटीस अपलोड करा',
    privacyShieldActive: 'प्रायव्हसी शील्ड सक्रिय',
    redactionsCount: 'ओळख तपशील स्थानिक पातळीवर लपवले',
    inspectLink: 'तपासा',
    inspectPayloadBtn: 'तपासा',
    hidePayloadBtn: 'बंद करा',
    localOriginalTitle: 'स्थानिक मूळ दस्तऐवज (फक्त ब्राउझरमध्ये)',
    scrubbedCloudTitle: 'स्क्रब्ड क्लाउड पेलोड (शून्य वैयक्तिक डेटा)',
    sourceLineVerified: 'मूळ ओळ पडताळली',
    documentFacsimileTitle: 'मूळ दस्तऐवज',
    viewOriginalNoticeMobile: 'मूळ नोटीस पहा',
    viewInDocument: 'दस्तऐवजात पहा',
    originalMode: 'मूळ',
    maskedMode: 'मास्क्ड',
    fitWidth: 'रुंदी बसवा',
    hoverHint: 'मूळ ओळ पाहण्यासाठी कोणत्याही मुद्द्यावर क्लिक करा',
    billedLabel: 'आकारलेले',
    expectedLabel: 'योग्य',
    discrepancyLabel: 'तफावत',
    listenBtn: 'मराठीत ऐका',
    pauseBtn: 'थांबवा',
    stopBtn: 'बंद करा',
    speakingStatus: 'सारांश वाचून दाखवत आहे…',
    generateLetterBtn: 'तक्रार पत्र तयार करा',
    tabSummary: 'सारांश',
    tabAmounts: 'रक्कम',
    tabDeadline: 'अंतिम मुदत',
    tabNextSteps: 'पुढील पावले',
    tabLegalBasis: 'कायदेशीर आधार',
    dueLabel: 'अंतिम तारीख',
    daysLeftLabel: 'दिवस शिल्लक',
    statutoryBasis: 'कायदेशीर आधार',
    hardDeadlineLabel: 'अंतिम मुदत',
    graceWindowLabel: 'सवलत / अपील कालावधी',
    redFlagsHeading: 'फॉरेन्सिक निष्कर्ष',
    citationsHeading: 'लागू कायदेशीर तरतुदी',
    modalTitle: 'औपचारिक विवाद आणि तक्रार पत्र',
    modalSubtitle: 'लपवलेली माहिती तुमच्या ब्राउझरमध्येच पुन्हा जोडली गेली आहे — प्रिंट किंवा पाठवण्यासाठी तयार.',
    copyLetterBtn: 'पत्र कॉपी करा',
    copiedLabel: 'कॉपी झाले!',
    printLetterBtn: 'प्रिंट / PDF जतन करा',
    closeBtn: 'बंद करा',
    rehydratedBanner: 'स्थानिक PII पुनर्जोडणी पूर्ण (कोणताही डेटा सर्व्हरवर पाठवला नाही)',
  },
};
