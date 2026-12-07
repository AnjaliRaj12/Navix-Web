"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

export type Language = "English" | "Hindi" | "Tamil" | "Telugu" | "Bengali" | "Marathi" | "Gujarati" | "Kannada"

type Translations = {
  // Sidebar
  dashboard: string
  routePlanner: string
  liveNavigation: string
  savedRoutes: string
  savedPlaces: string
  aiAssistant: string
  analytics: string
  profile: string
  settings: string
  logout: string
  // Settings page
  settingsTitle: string
  settingsSubtitle: string
  account: string
  email: string
  changePassword: string
  preferences: string
  language: string
  distanceUnits: string
  privacy: string
  locationSharing: string
  locationSharingDesc: string
  dataCollection: string
  dataCollectionDesc: string
  notifications: string
  emailNotifications: string
  emailNotificationsDesc: string
  pushNotifications: string
  pushNotificationsDesc: string
  about: string
  version: string
  termsOfService: string
  privacyPolicy: string
  saveSettings: string
  // Dialog buttons
  cancel: string
  apply: string
  gotIt: string
  // Email dialog
  changeEmail: string
  currentEmail: string
  newEmail: string
  updateEmail: string
  // Password dialog
  changePasswordTitle: string
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
  changePasswordBtn: string
  // Distance
  distanceUnitsTitle: string
}

const translationsMap: Record<Language, Translations> = {
  English: {
    dashboard: "Dashboard",
    routePlanner: "Route Planner",
    liveNavigation: "Live Navigation",
    savedRoutes: "Saved Routes",
    savedPlaces: "Saved Places",
    aiAssistant: "Travel Assistant",
    analytics: "Analytics",
    profile: "Profile",
    settings: "Settings",
    logout: "Logout",
    settingsTitle: "Settings",
    settingsSubtitle: "Customize your Navix experience",
    account: "Account",
    email: "Email",
    changePassword: "Change Password",
    preferences: "Preferences",
    language: "Language",
    distanceUnits: "Distance Units",
    privacy: "Privacy",
    locationSharing: "Location Sharing",
    locationSharingDesc: "Share location for better recommendations",
    dataCollection: "Data Collection",
    dataCollectionDesc: "Help improve Navix with anonymous data",
    notifications: "Notifications",
    emailNotifications: "Email Notifications",
    emailNotificationsDesc: "Receive trip summaries and updates",
    pushNotifications: "Push Notifications",
    pushNotificationsDesc: "Real-time alerts and reminders",
    about: "About",
    version: "Version",
    termsOfService: "Terms of Service",
    privacyPolicy: "Privacy Policy",
    saveSettings: "Save Settings",
    cancel: "Cancel",
    apply: "Apply",
    gotIt: "Got it",
    changeEmail: "Change Email",
    currentEmail: "Current Email",
    newEmail: "New Email",
    updateEmail: "Update Email",
    changePasswordTitle: "Change Password",
    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmNewPassword: "Confirm New Password",
    changePasswordBtn: "Change Password",
    distanceUnitsTitle: "Distance Units",
  },
  Hindi: {
    dashboard: "डैशबोर्ड",
    routePlanner: "रूट प्लानर",
    liveNavigation: "लाइव नेविगेशन",
    savedRoutes: "सहेजे गए रूट",
    savedPlaces: "सहेजी गई जगहें",
    aiAssistant: "यात्रा सहायक",
    analytics: "विश्लेषण",
    profile: "प्रोफ़ाइल",
    settings: "सेटिंग्स",
    logout: "लॉग आउट",
    settingsTitle: "सेटिंग्स",
    settingsSubtitle: "अपना Navix अनुभव कस्टमाइज़ करें",
    account: "खाता",
    email: "ईमेल",
    changePassword: "पासवर्ड बदलें",
    preferences: "प्राथमिकताएँ",
    language: "भाषा",
    distanceUnits: "दूरी इकाई",
    privacy: "गोपनीयता",
    locationSharing: "स्थान साझाकरण",
    locationSharingDesc: "बेहतर सुझावों के लिए स्थान साझा करें",
    dataCollection: "डेटा संग्रह",
    dataCollectionDesc: "अनाम डेटा से Navix को बेहतर बनाने में मदद करें",
    notifications: "सूचनाएं",
    emailNotifications: "ईमेल सूचनाएं",
    emailNotificationsDesc: "यात्रा सारांश और अपडेट प्राप्त करें",
    pushNotifications: "पुश सूचनाएं",
    pushNotificationsDesc: "रियल-टाइम अलर्ट और रिमाइंडर",
    about: "के बारे में",
    version: "संस्करण",
    termsOfService: "सेवा की शर्तें",
    privacyPolicy: "गोपनीयता नीति",
    saveSettings: "सेटिंग्स सहेजें",
    cancel: "रद्द करें",
    apply: "लागू करें",
    gotIt: "समझ गया",
    changeEmail: "ईमेल बदलें",
    currentEmail: "वर्तमान ईमेल",
    newEmail: "नया ईमेल",
    updateEmail: "ईमेल अपडेट करें",
    changePasswordTitle: "पासवर्ड बदलें",
    currentPassword: "वर्तमान पासवर्ड",
    newPassword: "नया पासवर्ड",
    confirmNewPassword: "नया पासवर्ड पुष्टि करें",
    changePasswordBtn: "पासवर्ड बदलें",
    distanceUnitsTitle: "दूरी इकाई",
  },
  Tamil: {
    dashboard: "டாஷ்போர்டு",
    routePlanner: "வழி திட்டமிடல்",
    liveNavigation: "நேரடி வழிசெலுத்தல்",
    savedRoutes: "சேமித்த வழிகள்",
    savedPlaces: "சேமித்த இடங்கள்",
    aiAssistant: "பயண உதவியாளர்",
    analytics: "பகுப்பாய்வு",
    profile: "சுயவிவரம்",
    settings: "அமைப்புகள்",
    logout: "வெளியேறு",
    settingsTitle: "அமைப்புகள்",
    settingsSubtitle: "உங்கள் Navix அனுபவத்தை தனிப்பயனாக்குங்கள்",
    account: "கணக்கு",
    email: "மின்னஞ்சல்",
    changePassword: "கடவுச்சொல் மாற்று",
    preferences: "விருப்பத்தேர்வுகள்",
    language: "மொழி",
    distanceUnits: "தூர அலகு",
    privacy: "தனியுரிமை",
    locationSharing: "இருப்பிட பகிர்வு",
    locationSharingDesc: "சிறந்த பரிந்துரைகளுக்கு இருப்பிடம் பகிரவும்",
    dataCollection: "தரவு சேகரிப்பு",
    dataCollectionDesc: "அநாமதேய தரவுடன் Navix-ஐ மேம்படுத்த உதவுங்கள்",
    notifications: "அறிவிப்புகள்",
    emailNotifications: "மின்னஞ்சல் அறிவிப்புகள்",
    emailNotificationsDesc: "பயண சுருக்கங்கள் மற்றும் புதுப்பிப்புகளைப் பெறுங்கள்",
    pushNotifications: "புஷ் அறிவிப்புகள்",
    pushNotificationsDesc: "நிகழ்நேர எச்சரிக்கைகள் மற்றும் நினைவூட்டல்கள்",
    about: "பற்றி",
    version: "பதிப்பு",
    termsOfService: "சேவை விதிமுறைகள்",
    privacyPolicy: "தனியுரிமைக் கொள்கை",
    saveSettings: "அமைப்புகளை சேமி",
    cancel: "ரத்து செய்",
    apply: "பயன்படுத்து",
    gotIt: "புரிந்தது",
    changeEmail: "மின்னஞ்சல் மாற்று",
    currentEmail: "தற்போதைய மின்னஞ்சல்",
    newEmail: "புதிய மின்னஞ்சல்",
    updateEmail: "மின்னஞ்சல் புதுப்பி",
    changePasswordTitle: "கடவுச்சொல் மாற்று",
    currentPassword: "தற்போதைய கடவுச்சொல்",
    newPassword: "புதிய கடவுச்சொல்",
    confirmNewPassword: "புதிய கடவுச்சொல் உறுதிப்படுத்து",
    changePasswordBtn: "கடவுச்சொல் மாற்று",
    distanceUnitsTitle: "தூர அலகு",
  },
  Telugu: {
    dashboard: "డాష్‌బోర్డ్",
    routePlanner: "మార్గం ప్లానర్",
    liveNavigation: "లైవ్ నావిగేషన్",
    savedRoutes: "సేవ్ చేసిన మార్గాలు",
    savedPlaces: "సేవ్ చేసిన స్థలాలు",
    aiAssistant: "ప్రయాణ సహాయకుడు",
    analytics: "విశ్లేషణ",
    profile: "ప్రొఫైల్",
    settings: "సెట్టింగులు",
    logout: "లాగ్ అవుట్",
    settingsTitle: "సెట్టింగులు",
    settingsSubtitle: "మీ Navix అనుభవాన్ని అనుకూలీకరించండి",
    account: "ఖాతా",
    email: "ఇమెయిల్",
    changePassword: "పాస్‌వర్డ్ మార్చండి",
    preferences: "ప్రాధాన్యతలు",
    language: "భాష",
    distanceUnits: "దూర యూనిట్లు",
    privacy: "గోప్యత",
    locationSharing: "స్థాన భాగస్వామ్యం",
    locationSharingDesc: "మెరుగైన సూచనలకు స్థానాన్ని భాగస్వామ్యం చేయండి",
    dataCollection: "డేటా సేకరణ",
    dataCollectionDesc: "అనామక డేటాతో Navix మెరుగుపరచడానికి సహాయపడండి",
    notifications: "నోటిఫికేషన్లు",
    emailNotifications: "ఇమెయిల్ నోటిఫికేషన్లు",
    emailNotificationsDesc: "యాత్ర సారాంశాలు మరియు నవీకరణలు అందుకోండి",
    pushNotifications: "పుష్ నోటిఫికేషన్లు",
    pushNotificationsDesc: "రియల్-టైమ్ హెచ్చరికలు మరియు రిమైండర్లు",
    about: "గురించి",
    version: "వెర్షన్",
    termsOfService: "సేవా నిబంధనలు",
    privacyPolicy: "గోప్యతా విధానం",
    saveSettings: "సెట్టింగులు సేవ్ చేయండి",
    cancel: "రద్దు చేయండి",
    apply: "వర్తించు",
    gotIt: "అర్థమైంది",
    changeEmail: "ఇమెయిల్ మార్చండి",
    currentEmail: "ప్రస్తుత ఇమెయిల్",
    newEmail: "కొత్త ఇమెయిల్",
    updateEmail: "ఇమెయిల్ నవీకరించు",
    changePasswordTitle: "పాస్‌వర్డ్ మార్చండి",
    currentPassword: "ప్రస్తుత పాస్‌వర్డ్",
    newPassword: "కొత్త పాస్‌వర్డ్",
    confirmNewPassword: "కొత్త పాస్‌వర్డ్ నిర్ధారించండి",
    changePasswordBtn: "పాస్‌వర్డ్ మార్చండి",
    distanceUnitsTitle: "దూర యూనిట్లు",
  },
  Bengali: {
    dashboard: "ড্যাশবোর্ড",
    routePlanner: "রুট পরিকল্পনাকারী",
    liveNavigation: "লাইভ নেভিগেশন",
    savedRoutes: "সংরক্ষিত রুট",
    savedPlaces: "সংরক্ষিত স্থান",
    aiAssistant: "ভ্রমণ সহকারী",
    analytics: "বিশ্লেষণ",
    profile: "প্রোফাইল",
    settings: "সেটিংস",
    logout: "লগ আউট",
    settingsTitle: "সেটিংস",
    settingsSubtitle: "আপনার Navix অভিজ্ঞতা কাস্টমাইজ করুন",
    account: "অ্যাকাউন্ট",
    email: "ইমেইল",
    changePassword: "পাসওয়ার্ড পরিবর্তন",
    preferences: "পছন্দসমূহ",
    language: "ভাষা",
    distanceUnits: "দূরত্বের একক",
    privacy: "গোপনীয়তা",
    locationSharing: "অবস্থান শেয়ারিং",
    locationSharingDesc: "ভালো সুপারিশের জন্য অবস্থান শেয়ার করুন",
    dataCollection: "ডেটা সংগ্রহ",
    dataCollectionDesc: "বেনামী ডেটা দিয়ে Navix উন্নত করতে সাহায্য করুন",
    notifications: "বিজ্ঞপ্তি",
    emailNotifications: "ইমেইল বিজ্ঞপ্তি",
    emailNotificationsDesc: "ট্রিপ সারসংক্ষেপ এবং আপডেট পান",
    pushNotifications: "পুশ বিজ্ঞপ্তি",
    pushNotificationsDesc: "রিয়েল-টাইম সতর্কতা এবং রিমাইন্ডার",
    about: "সম্পর্কে",
    version: "সংস্করণ",
    termsOfService: "সেবার শর্তাবলী",
    privacyPolicy: "গোপনীয়তা নীতি",
    saveSettings: "সেটিংস সংরক্ষণ করুন",
    cancel: "বাতিল",
    apply: "প্রয়োগ করুন",
    gotIt: "বুঝেছি",
    changeEmail: "ইমেইল পরিবর্তন",
    currentEmail: "বর্তমান ইমেইল",
    newEmail: "নতুন ইমেইল",
    updateEmail: "ইমেইল আপডেট করুন",
    changePasswordTitle: "পাসওয়ার্ড পরিবর্তন",
    currentPassword: "বর্তমান পাসওয়ার্ড",
    newPassword: "নতুন পাসওয়ার্ড",
    confirmNewPassword: "নতুন পাসওয়ার্ড নিশ্চিত করুন",
    changePasswordBtn: "পাসওয়ার্ড পরিবর্তন করুন",
    distanceUnitsTitle: "দূরত্বের একক",
  },
  Marathi: {
    dashboard: "डॅशबोर्ड",
    routePlanner: "मार्ग नियोजक",
    liveNavigation: "थेट नेव्हिगेशन",
    savedRoutes: "जतन केलेले मार्ग",
    savedPlaces: "जतन केलेली ठिकाणे",
    aiAssistant: "प्रवास सहाय्यक",
    analytics: "विश्लेषण",
    profile: "प्रोफाइल",
    settings: "सेटिंग्ज",
    logout: "लॉग आउट",
    settingsTitle: "सेटिंग्ज",
    settingsSubtitle: "तुमचा Navix अनुभव सानुकूलित करा",
    account: "खाते",
    email: "ईमेल",
    changePassword: "पासवर्ड बदला",
    preferences: "प्राधान्ये",
    language: "भाषा",
    distanceUnits: "अंतर एकक",
    privacy: "गोपनीयता",
    locationSharing: "स्थान सामायिकरण",
    locationSharingDesc: "चांगल्या शिफारशींसाठी स्थान सामायिक करा",
    dataCollection: "डेटा संकलन",
    dataCollectionDesc: "अनामित डेटासह Navix सुधारण्यास मदत करा",
    notifications: "सूचना",
    emailNotifications: "ईमेल सूचना",
    emailNotificationsDesc: "प्रवास सारांश आणि अद्यतने मिळवा",
    pushNotifications: "पुश सूचना",
    pushNotificationsDesc: "रिअल-टाइम सतर्कता आणि स्मरणपत्रे",
    about: "बद्दल",
    version: "आवृत्ती",
    termsOfService: "सेवा अटी",
    privacyPolicy: "गोपनीयता धोरण",
    saveSettings: "सेटिंग्ज जतन करा",
    cancel: "रद्द करा",
    apply: "लागू करा",
    gotIt: "समजले",
    changeEmail: "ईमेल बदला",
    currentEmail: "सध्याचा ईमेल",
    newEmail: "नवीन ईमेल",
    updateEmail: "ईमेल अद्यतनित करा",
    changePasswordTitle: "पासवर्ड बदला",
    currentPassword: "सध्याचा पासवर्ड",
    newPassword: "नवीन पासवर्ड",
    confirmNewPassword: "नवीन पासवर्ड पुष्टी करा",
    changePasswordBtn: "पासवर्ड बदला",
    distanceUnitsTitle: "अंतर एकक",
  },
  Gujarati: {
    dashboard: "ડેશબોર્ડ",
    routePlanner: "રૂટ પ્લાનર",
    liveNavigation: "લાઇવ નેવિગેશન",
    savedRoutes: "સાચવેલ રૂટ",
    savedPlaces: "સાચવેલ સ્થળો",
    aiAssistant: "પ્રવાસ સહાયક",
    analytics: "વિશ્લેષણ",
    profile: "પ્રોફાઇલ",
    settings: "સેટિંગ્સ",
    logout: "લોગ આઉટ",
    settingsTitle: "સેટિંગ્સ",
    settingsSubtitle: "તમારો Navix અનુભવ કસ્ટમાઇઝ કરો",
    account: "ખાતું",
    email: "ઈમેઇલ",
    changePassword: "પાસવર્ડ બદલો",
    preferences: "પ્રાધાન્યતાઓ",
    language: "ભાષા",
    distanceUnits: "અંતર એકમ",
    privacy: "ગોપનીયતા",
    locationSharing: "સ્થાન શેરિંગ",
    locationSharingDesc: "વધુ સારી ભલામણો માટે સ્થાન શેર કરો",
    dataCollection: "ડેટા સંગ્રહ",
    dataCollectionDesc: "અનામી ડેટા સાથે Navix સુધારવામાં મદદ કરો",
    notifications: "સૂચનાઓ",
    emailNotifications: "ઈમેઇલ સૂચનાઓ",
    emailNotificationsDesc: "પ્રવાસ સારાંશ અને અપડેટ્સ મેળવો",
    pushNotifications: "પુશ સૂચનાઓ",
    pushNotificationsDesc: "રીઅલ-ટાઇમ ચેતવણીઓ અને રીમાઇન્ડર",
    about: "વિશે",
    version: "સંસ્કરણ",
    termsOfService: "સેવાની શરતો",
    privacyPolicy: "ગોપનીયતા નીતિ",
    saveSettings: "સેટિંગ્સ સાચવો",
    cancel: "રદ કરો",
    apply: "લાગુ કરો",
    gotIt: "સમજ્યું",
    changeEmail: "ઈમેઇલ બદલો",
    currentEmail: "વર્તમાન ઈમેઇલ",
    newEmail: "નવો ઈમેઇલ",
    updateEmail: "ઈમેઇલ અપડેટ કરો",
    changePasswordTitle: "પાસવર્ડ બદલો",
    currentPassword: "વર્તમાન પાસવર્ડ",
    newPassword: "નવો પાસવર્ડ",
    confirmNewPassword: "નવો પાસવર્ડ પુષ્ટિ કરો",
    changePasswordBtn: "પાસવર્ડ બદલો",
    distanceUnitsTitle: "અંતર એકમ",
  },
  Kannada: {
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    routePlanner: "ಮಾರ್ಗ ಯೋಜಕ",
    liveNavigation: "ಲೈವ್ ನ್ಯಾವಿಗೇಷನ್",
    savedRoutes: "ಉಳಿಸಿದ ಮಾರ್ಗಗಳು",
    savedPlaces: "ಉಳಿಸಿದ ಸ್ಥಳಗಳು",
    aiAssistant: "ಪ್ರಯಾಣ ಸಹಾಯಕ",
    analytics: "ವಿಶ್ಲೇಷಣೆ",
    profile: "ಪ್ರೊಫೈಲ್",
    settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    logout: "ಲಾಗ್ ಔಟ್",
    settingsTitle: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    settingsSubtitle: "ನಿಮ್ಮ Navix ಅನುಭವವನ್ನು ಕಸ್ಟಮೈಸ್ ಮಾಡಿ",
    account: "ಖಾತೆ",
    email: "ಇಮೇಲ್",
    changePassword: "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ",
    preferences: "ಆದ್ಯತೆಗಳು",
    language: "ಭಾಷೆ",
    distanceUnits: "ದೂರದ ಘಟಕಗಳು",
    privacy: "ಗೌಪ್ಯತೆ",
    locationSharing: "ಸ್ಥಳ ಹಂಚಿಕೆ",
    locationSharingDesc: "ಉತ್ತಮ ಶಿಫಾರಸುಗಳಿಗಾಗಿ ಸ್ಥಳ ಹಂಚಿಕೊಳ್ಳಿ",
    dataCollection: "ಡೇಟಾ ಸಂಗ್ರಹಣೆ",
    dataCollectionDesc: "ಅನಾಮಧೇಯ ಡೇಟಾದೊಂದಿಗೆ Navix ಸುಧಾರಿಸಲು ಸಹಾಯ ಮಾಡಿ",
    notifications: "ಅಧಿಸೂಚನೆಗಳು",
    emailNotifications: "ಇಮೇಲ್ ಅಧಿಸೂಚನೆಗಳು",
    emailNotificationsDesc: "ಪ್ರಯಾಣ ಸಾರಾಂಶಗಳು ಮತ್ತು ನವೀಕರಣಗಳನ್ನು ಸ್ವೀಕರಿಸಿ",
    pushNotifications: "ಪುಶ್ ಅಧಿಸೂಚನೆಗಳು",
    pushNotificationsDesc: "ರಿಯಲ್-ಟೈಮ್ ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ರಿಮೈಂಡರ್‌ಗಳು",
    about: "ಬಗ್ಗೆ",
    version: "ಆವೃತ್ತಿ",
    termsOfService: "ಸೇವೆಯ ನಿಯಮಗಳು",
    privacyPolicy: "ಗೌಪ್ಯತಾ ನೀತಿ",
    saveSettings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ",
    cancel: "ರದ್ದು ಮಾಡಿ",
    apply: "ಅನ್ವಯಿಸಿ",
    gotIt: "ಅರ್ಥವಾಯಿತು",
    changeEmail: "ಇಮೇಲ್ ಬದಲಿಸಿ",
    currentEmail: "ಪ್ರಸ್ತುತ ಇಮೇಲ್",
    newEmail: "ಹೊಸ ಇಮೇಲ್",
    updateEmail: "ಇಮೇಲ್ ನವೀಕರಿಸಿ",
    changePasswordTitle: "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ",
    currentPassword: "ಪ್ರಸ್ತುತ ಪಾಸ್‌ವರ್ಡ್",
    newPassword: "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್",
    confirmNewPassword: "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
    changePasswordBtn: "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ",
    distanceUnitsTitle: "ದೂರದ ಘಟಕಗಳು",
  },
}

type LanguageContextType = {
  language: Language
  setLanguage: (lang: Language) => void
  t: Translations
}

const LanguageContext = createContext<LanguageContextType>({
  language: "English",
  setLanguage: () => {},
  t: translationsMap["English"],
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("English")

  useEffect(() => {
    const saved = localStorage.getItem("navix-language") as Language | null
    if (saved && translationsMap[saved]) {
      setLanguageState(saved)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("navix-language", lang)
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translationsMap[language] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
