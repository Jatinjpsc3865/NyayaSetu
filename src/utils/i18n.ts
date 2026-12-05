import { LanguageCode } from '../types';

export const LANGUAGES: {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  speechLang: string;
}[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', speechLang: 'en-IN' },
  { code: 'hi', shortLabel: 'हि', nativeName: 'हिन्दी', speechLang: 'hi-IN' },
  { code: 'gu', shortLabel: 'ગુ', nativeName: 'ગુજરાતી', speechLang: 'gu-IN' },
  { code: 'mr', shortLabel: 'म', nativeName: 'मराठी', speechLang: 'mr-IN' },
];

export const UI_LABELS: Record<
  LanguageCode,
  {
    tagline: string;
    pillPii: string;
    pillGrounding: string;
    pillOffline: string;
    loadSampleHeading: string;
    uploadTitle: string;
    uploadSubtitle: string;
    privacyShieldActive: string;
    redactionsCount: string;
    inspectPayloadBtn: string;
    hidePayloadBtn: string;
    localOriginalTitle: string;
    scrubbedCloudTitle: string;
    sourceLineVerified: string;
    documentFacsimileTitle: string;
    hoverHint: string;
    billedLabel: string;
    expectedLabel: string;
    discrepancyLabel: string;
    listenBtn: string;
    pauseBtn: string;
    stopBtn: string;
    speakingStatus: string;
    generateLetterBtn: string;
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
    tagline: 'Privacy-First Vernacular Bill & Notice Forensics',
    pillPii: '100% Client-Side PII Masking',
    pillGrounding: 'Zero-Hallucination Source Grounding',
    pillOffline: 'Offline Ready',
    loadSampleHeading: 'Load Sample Notice',
    uploadTitle: 'Upload Custom Bill / Notice',
    uploadSubtitle: 'Drop PDF, PNG, JPG, or TXT (Local OCR)',
    privacyShieldActive: 'Privacy Shield Active',
    redactionsCount: 'identifiers masked locally',
    inspectPayloadBtn: 'Inspect Scrubbed Cloud Payload vs. Local Original',
    hidePayloadBtn: 'Hide Payload Inspector',
    localOriginalTitle: 'Local Original (Stays in Browser)',
    scrubbedCloudTitle: 'Scrubbed Cloud Payload (Zero PII)',
    sourceLineVerified: 'Source Line Verified',
    documentFacsimileTitle: 'Document Facsimile & Forensic Grounding',
    hoverHint: 'Hover or click any insight card to highlight exact source box',
    billedLabel: 'Demanded / Billed',
    expectedLabel: 'Expected / Fair',
    discrepancyLabel: 'Discrepancy / Risk',
    listenBtn: 'Listen in Regional Language',
    pauseBtn: 'Pause Audio',
    stopBtn: 'Stop',
    speakingStatus: 'Reading vernacular summary aloud...',
    generateLetterBtn: 'Generate Formal Dispute Letter',
    statutoryBasis: 'Statutory Basis',
    hardDeadlineLabel: 'Hard Deadline',
    graceWindowLabel: 'Grace / Escalation Window',
    redFlagsHeading: 'Forensic & Regulatory Audit Findings',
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
    pillPii: '100% ब्राउज़र में PII मास्किंग',
    pillGrounding: 'सटीक स्रोत लाइन सत्यापन',
    pillOffline: 'ऑफ़लाइन तैयार',
    loadSampleHeading: 'नमूना नोटिस लोड करें',
    uploadTitle: 'कस्टम बिल / नोटिस अपलोड करें',
    uploadSubtitle: 'PDF, PNG, JPG या TXT यहाँ छोड़ें (लोकल OCR)',
    privacyShieldActive: 'प्राइवेसी शील्ड सक्रिय',
    redactionsCount: 'व्यक्तिगत पहचान स्थानीय रूप से छिपाई गईं',
    inspectPayloadBtn: 'स्क्रब्ड क्लाउड पेलोड बनाम मूल दस्तावेज़ देखें',
    hidePayloadBtn: 'पेलोड इंस्पेक्टर बंद करें',
    localOriginalTitle: 'स्थानीय मूल दस्तावेज़ (सिर्फ़ ब्राउज़र में)',
    scrubbedCloudTitle: 'स्क्रब्ड क्लाउड पेलोड (शून्य व्यक्तिगत डेटा)',
    sourceLineVerified: 'स्रोत पंक्ति सत्यापित',
    documentFacsimileTitle: 'दस्तावेज़ प्रतिलिपि और फ़ोरेंसिक सत्यापन',
    hoverHint: 'स्रोत बॉक्स हाइलाइट करने के लिए किसी भी कार्ड पर होवर या क्लिक करें',
    billedLabel: 'मांगी गई राशि / बिल',
    expectedLabel: 'अपेक्षित / उचित राशि',
    discrepancyLabel: 'अंतर / जोखिम',
    listenBtn: 'क्षेत्रीय भाषा में सुनें',
    pauseBtn: 'रोकें',
    stopBtn: 'बंद करें',
    speakingStatus: 'सारांश पढ़कर सुनाया जा रहा है...',
    generateLetterBtn: 'औपचारिक विवाद / शिकायत पत्र बनाएं',
    statutoryBasis: 'कानूनी आधार',
    hardDeadlineLabel: 'अंतिम तिथि',
    graceWindowLabel: 'रियायत / अपील अवधि',
    redFlagsHeading: 'फ़ोरेंसिक और नियामक ऑडिट निष्कर्ष',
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
    pillPii: '100% બ્રાઉઝરમાં PII માસ્કિંગ',
    pillGrounding: 'શૂન્ય-ભ્રમ સ્રોત ચકાસણી',
    pillOffline: 'ઓફલાઇન તૈયાર',
    loadSampleHeading: 'નમૂના નોટિસ લોડ કરો',
    uploadTitle: 'કસ્ટમ બિલ / નોટિસ અપલોડ કરો',
    uploadSubtitle: 'PDF, PNG, JPG અથવા TXT મૂકો (લોકલ OCR)',
    privacyShieldActive: 'પ્રાઇવસી શીલ્ડ સક્રિય',
    redactionsCount: 'ઓળખની વિગતો સ્થાનિક સ્તરે છુપાવાઈ',
    inspectPayloadBtn: 'સ્ક્રબ્ડ ક્લાઉડ પેલોડ વિરુદ્ધ મૂળ નકલ જુઓ',
    hidePayloadBtn: 'પેલોડ ઇન્સ્પેક્ટર બંધ કરો',
    localOriginalTitle: 'સ્થાનિક મૂળ દસ્તાવેજ (માત્ર બ્રાઉઝરમાં)',
    scrubbedCloudTitle: 'સ્ક્રબ્ડ ક્લાઉડ પેલોડ (શૂન્ય PII)',
    sourceLineVerified: 'સ્રોત લાઇન ચકાસાયેલ',
    documentFacsimileTitle: 'દસ્તાવેજ પ્રતિકૃતિ અને ફોરેન્સિક ચકાસણી',
    hoverHint: 'સ્રોત બોક્સ હાઇલાઇટ કરવા કોઈપણ કાર્ડ પર હોવર અથવા ક્લિક કરો',
    billedLabel: 'માગેલ રકમ / બિલ',
    expectedLabel: 'અપેક્ષિત / યોગ્ય રકમ',
    discrepancyLabel: 'તફાવત / જોખમ',
    listenBtn: 'પ્રાદેશિક ભાષામાં સાંભળો',
    pauseBtn: 'થોભાવો',
    stopBtn: 'બંધ કરો',
    speakingStatus: 'પ્રાદેશિક ભાષામાં સારાંશ વંચાઈ રહ્યો છે...',
    generateLetterBtn: 'સત્તાવાર તકરાર / ફરિયાદ પત્ર બનાવો',
    statutoryBasis: 'કાયદાકીય આધાર',
    hardDeadlineLabel: 'અંતિમ તારીખ',
    graceWindowLabel: 'રાહત / અપીલ સમયગાળો',
    redFlagsHeading: 'ફોરેન્સિક અને નિયમનકારી ઓડિટ તારણો',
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
    pillPii: '100% ब्राउझरमध्ये PII मास्किंग',
    pillGrounding: 'अचूक मूळ ओळ पडताळणी',
    pillOffline: 'ऑफलाइन तयार',
    loadSampleHeading: 'नमुना नोटीस लोड करा',
    uploadTitle: 'कस्टम बिल / नोटीस अपलोड करा',
    uploadSubtitle: 'PDF, PNG, JPG किंवा TXT ड्रॉप करा (लोकल OCR)',
    privacyShieldActive: 'प्रायव्हसी शील्ड सक्रिय',
    redactionsCount: 'ओळख तपशील स्थानिक पातळीवर लपवले',
    inspectPayloadBtn: 'स्क्रब्ड क्लाउड पेलोड विरुद्ध मूळ प्रत पहा',
    hidePayloadBtn: 'पेलोड तपासणी बंद करा',
    localOriginalTitle: 'स्थानिक मूळ दस्तऐवज (फक्त ब्राउझरमध्ये)',
    scrubbedCloudTitle: 'स्क्रब्ड क्लाउड पेलोड (शून्य वैयक्तिक डेटा)',
    sourceLineVerified: 'मूळ ओळ पडताळली',
    documentFacsimileTitle: 'दस्तऐवज प्रतिकृती आणि फॉरेन्सिक पडताळणी',
    hoverHint: 'मूळ चौकट हायलाइट करण्यासाठी कोणत्याही कार्डवर होव्हर किंवा क्लिक करा',
    billedLabel: 'मागितलेली रक्कम / बिल',
    expectedLabel: 'अपेक्षित / योग्य रक्कम',
    discrepancyLabel: 'तफावत / धोका',
    listenBtn: 'प्रादेशिक भाषेत ऐका',
    pauseBtn: 'थांबवा',
    stopBtn: 'बंद करा',
    speakingStatus: 'प्रादेशिक भाषेत सारांश वाचून दाखवत आहे...',
    generateLetterBtn: 'औपचारिक तक्रार / विवाद पत्र तयार करा',
    statutoryBasis: 'कायदेशीर आधार',
    hardDeadlineLabel: 'अंतिम मुदत',
    graceWindowLabel: 'सवलत / अपील कालावधी',
    redFlagsHeading: 'फॉरेन्सिक आणि नियामक ऑडिट निष्कर्ष',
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
