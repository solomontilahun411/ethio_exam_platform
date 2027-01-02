import type { GradeLevel } from '../shared/examLogic';

export type Language = 'en' | 'am';

export interface TranslationDict {
  nav: {
    home: string;
    subjects: string;
    exams: string;
    dashboard: string;
    about: string;
    signIn: string;
    account: string;
    switchToLabel: string;
    openMenu: string;
    closeMenu: string;
  };
  footer: {
    tagline: string;
    platform: string;
    mockExams: string;
    aboutUs: string;
    examGrades: string;
    grade6Label: string;
    grade8Label: string;
    grade12Label: string;
    studentAccount: string;
    createAccount: string;
    progressDashboard: string;
    rights: string;
    madeFor: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroBody: string;
    ctaPrimaryGuest: string;
    ctaPrimaryUser: (grade: GradeLevel) => string;
    ctaSecondary: string;
    kpiTracks: string;
    kpiExams: string;
    kpiQuestions: string;
    kpiSubjects: string;
    chooseTrackTitle: string;
    chooseTrackBody: string;
    viewCatalog: string;
    openGradeExams: (grade: GradeLevel) => string;
    exploreSubjectsTitle: string;
    exploreSubjectsBody: string;
    seeAllSubjects: string;
    browseExams: string;
    examSingular: string;
    examPlural: string;
    howTitle: string;
    howBody: string;
    how1Title: string;
    how1Body: string;
    how2Title: string;
    how2Body: string;
    how3Title: string;
    how3Body: string;
    closingTitle: string;
    closingBody: string;
    closingGuest: string;
    closingUser: string;
    tracks: Record<GradeLevel, { title: string; subtitle: string; summary: string }>;
  };
  subjects: {
    eyebrow: string;
    title: string;
    body: string;
    questionsLabel: string;
    gradesLabel: string;
    practiceBtn: (name: string) => string;
  };
  subjectNames: Record<string, string>;
  subjectDescriptions: Record<string, string>;
  exams: {
    eyebrow: string;
    title: string;
    body: string;
    resumeTitle: (title: string) => string;
    resumeBtn: string;
    allGrades: string;
    allSubjects: string;
    allYears: string;
    yearSuffix: string;
    searchPlaceholder: string;
    loading: string;
    emptyTitle: string;
    emptyBody: string;
    resetFilters: string;
    minutesUnit: string;
    questionsUnit: string;
    readyToStart: string;
    accountRequired: string;
    startExam: string;
    starting: string;
    signInToStart: string;
  };
  auth: {
    eyebrow: string;
    welcomeBack: string;
    createTitle: string;
    subtitleReturn: string;
    subtitleDefault: string;
    tabSignIn: string;
    tabRegister: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signingIn: string;
    newHere: string;
    createLink: string;
    fullName: string;
    fullNamePlaceholder: string;
    username: string;
    gradeLabel: string;
    email: string;
    phone: string;
    optional: string;
    confirmPassword: string;
    minChars: string;
    repeatPassword: string;
    creatingAccount: string;
    missingLoginError: string;
  };
  runner: {
    loading: string;
    unavailableTitle: string;
    backToExams: string;
    answeredSuffix: string;
    timeLow: string;
    submitExam: string;
    questionOf: (current: number, total: number) => string;
    saving: string;
    saved: string;
    flagged: string;
    flagForReview: string;
    previous: string;
    nextQuestion: string;
    reviewAndSubmit: string;
    navigatorTitle: string;
    answeredWord: string;
    unansweredWord: string;
    flaggedWord: string;
    currentWord: string;
    saveReturnLater: string;
    dialogTitle: string;
    dialogConfirm: string;
    dialogContinue: string;
    submitting: string;
  };
  result: {
    loading: string;
    unavailableTitle: string;
    goDashboard: string;
    backDashboard: string;
    submitted: string;
    expiredAuto: string;
    standingLabel: string;
    standingStrong: string;
    standingDeveloping: string;
    standingNeedsReview: string;
    retakeExam: string;
    starting: string;
    moreGradeExams: (grade: GradeLevel) => string;
    finalScore: string;
    correct: string;
    unanswered: string;
    timeUsed: string;
    reviewTitle: string;
    filterAll: string;
    filterCorrect: string;
    filterIncorrect: string;
    filterUnanswered: string;
    noFilterMatch: string;
    questionLabel: (order: number) => string;
    yourAnswer: string;
    noAnswerSelected: string;
    correctAnswer: string;
    explanation: string;
    statusCorrect: string;
    statusIncorrect: string;
    statusUnanswered: string;
    printPdf: string;
    pdfReportTitle: string;
    pdfReportSubtitle: string;
    pdfStudentLabel: string;
    pdfGuestStudent: string;
    pdfDateLabel: string;
    pdfIncorrectLabel: string;
    pdfFooterNote: string;
    offlineBadge: string;
  };
  dashboard: {
    guestEyebrow: string;
    guestTitle: string;
    guestBody: string;
    progressOverview: string;
    startGradeExam: (grade: GradeLevel) => string;
    loading: string;
    completedExams: string;
    averageScore: string;
    bestScore: string;
    questionsPracticed: string;
    emptyTitle: string;
    emptyBody: (grade: GradeLevel) => string;
    browseGradeExams: (grade: GradeLevel) => string;
    masteryTitle: string;
    masteryBody: string;
    masteryEmpty: string;
    attemptSingular: string;
    attemptPlural: string;
    bestLabel: string;
    focusTitle: string;
    focusBody: (subjects: string) => string;
    recentTitle: string;
    recentBody: string;
    colExam: string;
    colGrade: string;
    colStatus: string;
    colScore: string;
    colAction: string;
    statusSubmitted: string;
    statusInProgress: string;
    statusExpired: string;
    resume: string;
    review: string;
  };
  profile: {
    adminRole: string;
    studentRole: string;
    title: string;
    signOut: string;
    personalDetails: string;
    targetGrade: string;
    saveChanges: string;
    saving: string;
    updatedMsg: string;
    instructorTitle: string;
    instructorClaimDesc: string;
    instructorUnlockDesc: string;
    setPasscodePlaceholder: string;
    enterPasscodePlaceholder: string;
    setPasscodeBtn: string;
    unlockBtn: string;
    verifying: string;
    publishTitle: string;
    publishDesc: string;
    examTitleLabel: string;
    subjectLabel: string;
    gradeLabel: string;
    minutesLabel: string;
    shortDescLabel: string;
    addQuestionBtn: string;
    publishBtn: string;
    publishing: string;
    publishedMsg: string;
    remove: string;
    questionWord: string;
  };
  about: {
    eyebrow: string;
    title: string;
    body: string;
    g6Title: string;
    g6Body: string;
    g8Title: string;
    g8Body: string;
    g12Title: string;
    g12Body: string;
    ctaTitle: string;
    ctaBody: string;
    ctaBtn: string;
  };
  admin: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToProfile: string;
    openPanelBtn: string;
    tabManage: string;
    tabCreate: string;
    tabImport: string;
    tabAnalytics: string;
    searchExams: string;
    colExam: string;
    colSubject: string;
    colYear: string;
    colQuestions: string;
    colAttempts: string;
    colAvgScore: string;
    colPassRate: string;
    colActions: string;
    editBtn: string;
    deleteBtn: string;
    confirmDeleteTitle: string;
    confirmDeleteBody: (title: string) => string;
    cancelBtn: string;
    confirmDeleteBtn: string;
    deletingBtn: string;
    deletedMsg: string;
    editExamTitle: string;
    saveExamBtn: string;
    savingExamBtn: string;
    savedExamMsg: string;
    yearFieldLabel: string;
    importTitle: string;
    importDesc: string;
    importTargetLabel: string;
    importTargetExisting: string;
    importTargetNew: string;
    selectExamLabel: string;
    uploadFileLabel: string;
    uploadHint: string;
    pasteLabel: string;
    pastePlaceholder: string;
    parsePasteBtn: string;
    downloadCsvTemplate: string;
    downloadJsonTemplate: string;
    downloadXlsxTemplate: string;
    previewTitle: (count: number) => string;
    errorsTitle: (count: number) => string;
    rowLabel: string;
    choiceCountLabel: string;
    correctAnswerLabel: string;
    importSubmitBtn: (count: number) => string;
    importingBtn: string;
    importSuccessExisting: (count: number, title: string) => string;
    importSuccessNew: (count: number, title: string) => string;
    kpiStudents: string;
    kpiSubmissions: string;
    kpiAvgScore: string;
    kpiPassRate: string;
    examPerfTitle: string;
    studentPerfTitle: string;
    recentSubTitle: string;
    colStudent: string;
    colGrade: string;
    colBestScore: string;
    colWeakSubjects: string;
    colLastActivity: string;
    colScore: string;
    colStatus: string;
    noStudentsYet: string;
    noSubmissionsYet: string;
    noneLabel: string;
    loadingAdmin: string;
  };
  pwa: {
    installBtn: string;
    installTitle: string;
    installDesc: string;
    installIosBtn: string;
    iosModalTitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    guideBtn: string;
    guideModalTitle: string;
    guideAndroid: string;
    guideIos: string;
    guideDesktop: string;
    closeBtn: string;
    offlineBanner: string;
    saveOfflineBtn: string;
    savingOffline: string;
    savedOfflineBadge: string;
    practiceOfflineBtn: string;
    removeOfflineBtn: string;
    offlineSectionTitle: string;
    offlineSectionBody: string;
    offlineCount: (n: number) => string;
    offlineSaveError: string;
    offlineHistoryTitle: string;
    offlineHistoryEmpty: string;
    openOfflineResult: string;
    offlineRunnerBanner: string;
  };
  study: {
    eyebrow: string;
    pageTitleWrong: string;
    pageTitleBookmarks: string;
    pageSubtitleWrong: string;
    pageSubtitleBookmarks: string;
    tabWrong: string;
    tabBookmarks: string;
    backToDashboard: string;
    loading: string;
    emptyWrongTitle: string;
    emptyWrongBody: string;
    emptyBookmarksTitle: string;
    emptyBookmarksBody: string;
    browseExamsBtn: string;
    streakCardTitle: string;
    streakDays: (count: number) => string;
    longestStreak: (count: number) => string;
    studiedToday: string;
    notStudiedToday: string;
    dailyGoalTitle: string;
    dailyGoalProgress: (done: number, target: number) => string;
    dailyGoalMet: string;
    dailyGoalLabel: string;
    goalPerDay: (n: number) => string;
    retryWrongTitle: string;
    retryWrongBody: (count: number) => string;
    retryWrongBtn: string;
    bookmarksTitle: string;
    bookmarksBody: (count: number) => string;
    bookmarksBtn: string;
    bookmarkBtn: string;
    bookmarkedBtn: string;
    checkAnswerBtn: string;
    tryAgainBtn: string;
    correctFeedback: string;
    incorrectFeedback: string;
    previousAttemptWrong: string;
    explanationLabel: string;
    removeBookmarkBtn: string;
    practiceCounter: (current: number, total: number) => string;
    diagramZoomHint: string;
    closeDiagram: string;
    adminDiagramLabel: string;
    adminDiagramPlaceholder: string;
    adminMathPreview: string;
    adminMathHint: string;
    guestTitle: string;
    guestBody: string;
    signInBtn: string;
    summaryCorrect: (correct: number, checked: number) => string;
  };
  customQuiz: {
    eyebrow: string;
    title: string;
    subtitle: string;
    openBtn: string;
    gradeLabel: string;
    subjectsLabel: string;
    selectAll: string;
    clearAll: string;
    allSubjectsHint: string;
    yearsLabel: string;
    allYearsHint: string;
    countLabel: string;
    modeLabel: string;
    modePracticeTitle: string;
    modePracticeDesc: string;
    modeTimedTitle: string;
    modeTimedDesc: string;
    availableCount: (n: number) => string;
    noMatchError: string;
    startBtn: string;
    buildingBtn: string;
    signInNotice: string;
    practiceHeader: string;
    timedHeader: string;
    newQuizBtn: string;
    submitTimedBtn: string;
    activitySavedMsg: (n: number) => string;
    finishPracticeBtn: string;
    mixedSubjectsLabel: string;
    customReportTitle: (grade: GradeLevel) => string;
    questionsUnit: string;
    minutesEst: (m: number) => string;
  };
  analytics: {
    sectionTitle: string;
    sectionSubtitle: string;
    trendTitle: string;
    trendSubtitle: string;
    trendNeedMore: string;
    deltaUp: (d: number) => string;
    deltaDown: (d: number) => string;
    deltaFlat: string;
    yearTitle: string;
    yearSubtitle: string;
    yearEmpty: string;
    yearBest: (score: string) => string;
    yearAttempts: (n: number) => string;
    weakSpotBadge: string;
    practiceWeakBtn: string;
    practiceSubjectBtn: string;
    weakGapLabel: (gap: string) => string;
  };
  formulas: {
    openBtn: string;
    cardTitle: string;
    cardBody: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    tabSheet: string;
    tabFlashcards: string;
    allSubjects: string;
    allGrades: string;
    searchPlaceholder: string;
    bookmarkedOnly: string;
    printSheetBtn: string;
    emptyTitle: string;
    emptyBody: string;
    resetFiltersBtn: string;
    masteryLabel: (known: number, total: number) => string;
    reviewCountLabel: (n: number) => string;
    tapToReveal: string;
    tapToHide: string;
    frontLabel: string;
    backLabel: string;
    variablesLabel: string;
    examTipLabel: string;
    prevBtn: string;
    nextBtn: string;
    shuffleBtn: string;
    reviewAgainBtn: string;
    knowItBtn: string;
    knownBadge: string;
    reviewBadge: string;
    cardCounter: (idx: number, total: number) => string;
    keyboardHint: string;
    guestSyncNote: string;
    bookmarkBtn: string;
    bookmarkedBtn: string;
  };
  gradeWord: (grade: GradeLevel) => string;
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    nav: {
      home: 'Home',
      subjects: 'Subjects',
      exams: 'Exams',
      dashboard: 'Dashboard',
      about: 'About',
      signIn: 'Sign In',
      account: 'Account',
      switchToLabel: 'አማርኛ',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    footer: {
      tagline:
        'Structured preparation for Ethiopian Grade 6, Grade 8, and Grade 12 national examinations with timed practice and clear explanations.',
      platform: 'Platform',
      mockExams: 'Mock Exams',
      aboutUs: 'About Us',
      examGrades: 'Exam Grades',
      grade6Label: 'Grade 6 Primary Leaving',
      grade8Label: 'Grade 8 Regional Exam',
      grade12Label: 'Grade 12 University Entrance',
      studentAccount: 'Student Account',
      createAccount: 'Create Account',
      progressDashboard: 'Progress Dashboard',
      rights: 'All rights reserved.',
      madeFor: 'Built for Ethiopian students preparing for national excellence.',
    },
    home: {
      eyebrow: 'Ethiopian National Examination Preparation',
      heroTitle: 'Prepare with clarity for Grade 6, 8, and 12 exams.',
      heroBody:
        'Practice full timed mock papers, save every answer automatically, review step-by-step explanations immediately after submission, and track which subjects need your attention most.',
      ctaPrimaryGuest: 'Create Free Account',
      ctaPrimaryUser: (g) => `Explore Grade ${g} Exams`,
      ctaSecondary: 'Browse All Mock Exams',
      kpiTracks: 'National grade tracks',
      kpiExams: 'Timed mock exams',
      kpiQuestions: 'Explained questions',
      kpiSubjects: 'Core academic subjects',
      chooseTrackTitle: 'Choose your examination track',
      chooseTrackBody:
        'Select your grade level to open tailored mock exams aligned with Ethiopian national blueprints.',
      viewCatalog: 'View complete catalog',
      openGradeExams: (g) => `Open Grade ${g} exams`,
      exploreSubjectsTitle: 'Explore core subjects',
      exploreSubjectsBody:
        'Drill down by subject to strengthen weak topics before exam day.',
      seeAllSubjects: 'See all subjects',
      browseExams: 'Browse exams',
      examSingular: 'exam',
      examPlural: 'exams',
      howTitle: 'Built around real exam discipline',
      howBody:
        'Every workflow keeps students focused on steady practice and honest feedback.',
      how1Title: 'Timed practice & autosave',
      how1Body:
        'Sit each paper with an authoritative countdown clock, question palette, review flags, and automatic answer saving as you move between questions.',
      how2Title: 'Instant grading & explanations',
      how2Body:
        'Submit once to see your exact score, unanswered count, and a step-by-step explanation comparing your choice against the correct answer.',
      how3Title: 'Subject mastery tracking',
      how3Body:
        'Your dashboard aggregates every submitted attempt into average accuracy per subject so you know where to focus next.',
      closingTitle: 'Start your exam preparation today.',
      closingBody:
        'Create a student account to track timed mock exams across Grade 6, Grade 8, and Grade 12.',
      closingGuest: 'Create Student Account',
      closingUser: 'Open My Dashboard',
      tracks: {
        6: {
          title: 'Grade 6',
          subtitle: 'Primary Leaving Preparation',
          summary:
            'Strengthen core skills in Mathematics, English, and General Science with guided question explanations.',
        },
        8: {
          title: 'Grade 8',
          subtitle: 'Regional Examination Preparation',
          summary:
            'Practice Mathematics, General Science, English, and Social Studies under realistic regional timing.',
        },
        12: {
          title: 'Grade 12',
          subtitle: 'University Entrance Preparation',
          summary:
            'Master ESSLCE-style mock exams across Mathematics, Physics, Chemistry, Biology, and English.',
        },
      },
    },
    subjects: {
      eyebrow: 'Curriculum Directory',
      title: 'Subjects covered on EthioExam',
      body: 'Browse every active subject across Grade 6, Grade 8, and Grade 12 national examinations. Select a subject to filter matching mock papers.',
      questionsLabel: 'questions',
      gradesLabel: 'Grades:',
      practiceBtn: (name) => `Practice ${name}`,
    },
    subjectNames: {
      Mathematics: 'Mathematics',
      Physics: 'Physics',
      Chemistry: 'Chemistry',
      Biology: 'Biology',
      English: 'English',
      'General Science': 'General Science',
      'Social Studies': 'Social Studies',
      History: 'History',
      Geography: 'Geography',
      Economics: 'Economics',
      Civics: 'Civics',
      'Aptitude (SAT)': 'Aptitude (SAT)',
    },
    subjectDescriptions: {
      Mathematics:
        'Algebra, geometry, trigonometry, calculus, and quantitative problem solving across Ethiopian national syllabi.',
      Physics:
        'Mechanics, electricity, magnetism, waves, and modern physics aligned with the Grade 12 ESSLCE blueprint.',
      Chemistry:
        'Atomic structure, chemical bonding, equilibrium, electrochemistry, and organic chemistry fundamentals.',
      Biology:
        'Cell biology, genetics, evolution, human physiology, and Ethiopian biodiversity and ecology.',
      English:
        'Reading comprehension, grammar accuracy, vocabulary in context, and communicative writing skills.',
      'General Science':
        'Integrated life, physical, and earth sciences designed for Grade 6 primary and Grade 8 regional examinations.',
      'Social Studies':
        'Ethiopian geography, East African history, civic responsibility, and sustainable resource stewardship.',
      History:
        'Ancient Ethiopian civilizations, medieval kingdoms, modern state formation, African liberation, and world history.',
      Geography:
        'Physical landforms, Ethiopian climate and drainage basins, population dynamics, map reading, and natural resources.',
      Economics:
        'Microeconomics, market equilibrium, GDP and inflation, monetary policy, and Ethiopian economic development.',
      Civics:
        'Constitutional principles, democracy, rule of law, human rights, federal governance, and active citizenship.',
      'Aptitude (SAT)':
        'Verbal analogies, logical reasoning, quantitative comparisons, data interpretation, and analytical problem solving.',
    },
    exams: {
      eyebrow: 'Mock Examination Catalog',
      title: 'Practice exams by grade, subject, and year',
      body: 'Every paper uses a countdown timer, autosaves your answers, and unlocks detailed explanations after submission.',
      resumeTitle: (t) => `You have an exam in progress: ${t}`,
      resumeBtn: 'Resume Attempt',
      allGrades: 'All Grades',
      allSubjects: 'All Subjects',
      allYears: 'All Years',
      yearSuffix: 'E.C.',
      searchPlaceholder: 'Search title, subject, or year...',
      loading: 'Loading mock exams...',
      emptyTitle: 'No matching exams found',
      emptyBody: 'Try clearing your search query or choosing a different grade, subject, or year.',
      resetFilters: 'Reset Filters',
      minutesUnit: 'min',
      questionsUnit: 'questions',
      readyToStart: 'Ready to start',
      accountRequired: 'Free student account required',
      startExam: 'Start Exam',
      starting: 'Starting...',
      signInToStart: 'Sign In to Start',
    },
    auth: {
      eyebrow: 'Student Access',
      welcomeBack: 'Welcome back',
      createTitle: 'Create your account',
      subtitleReturn:
        'Sign in or register to start your timed practice paper and save your score.',
      subtitleDefault:
        'Track your Grade 6, Grade 8, and Grade 12 mock exam attempts across every subject.',
      tabSignIn: 'Sign In',
      tabRegister: 'Create Account',
      identifierLabel: 'Username or Email',
      identifierPlaceholder: 'abebe_t or abebe@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      signingIn: 'Signing In...',
      newHere: 'New to EthioExam?',
      createLink: 'Create a student account',
      fullName: 'Full Name',
      fullNamePlaceholder: 'Abebe Tadesse',
      username: 'Username',
      gradeLabel: 'Examination Grade',
      email: 'Email Address',
      phone: 'Phone Number',
      optional: '(Optional)',
      confirmPassword: 'Confirm Password',
      minChars: 'Min. 8 characters',
      repeatPassword: 'Repeat password',
      creatingAccount: 'Creating Account...',
      missingLoginError: 'Please enter both your username or email and password.',
    },
    runner: {
      loading: 'Preparing your timed exam paper...',
      unavailableTitle: 'Exam unavailable',
      backToExams: 'Back to Exams',
      answeredSuffix: 'answered',
      timeLow: 'Time low',
      submitExam: 'Submit Exam',
      questionOf: (c, t) => `Question ${c} of ${t}`,
      saving: 'Saving...',
      saved: 'Saved',
      flagged: 'Flagged',
      flagForReview: 'Flag for review',
      previous: 'Previous',
      nextQuestion: 'Next Question',
      reviewAndSubmit: 'Review & Submit',
      navigatorTitle: 'Question Navigator',
      answeredWord: 'Answered',
      unansweredWord: 'Unanswered',
      flaggedWord: 'Flagged',
      currentWord: 'Current',
      saveReturnLater: 'Save & Return Later',
      dialogTitle: 'Submit this examination?',
      dialogConfirm: 'Confirm & Submit',
      dialogContinue: 'Continue Exam',
      submitting: 'Submitting...',
    },
    result: {
      loading: 'Grading and loading answer explanations...',
      unavailableTitle: 'Result unavailable',
      goDashboard: 'Go to Dashboard',
      backDashboard: 'Back to Dashboard',
      submitted: 'Submitted',
      expiredAuto: 'Time expired (auto-submitted)',
      standingLabel: 'Performance standing:',
      standingStrong: 'Strong',
      standingDeveloping: 'Developing',
      standingNeedsReview: 'Needs Review',
      retakeExam: 'Retake Exam',
      starting: 'Starting...',
      moreGradeExams: (g) => `More Grade ${g} Exams`,
      finalScore: 'Final Score',
      correct: 'Correct',
      unanswered: 'Unanswered',
      timeUsed: 'Time Used',
      reviewTitle: 'Question Review & Explanations',
      filterAll: 'All',
      filterCorrect: 'Correct',
      filterIncorrect: 'Incorrect',
      filterUnanswered: 'Unanswered',
      noFilterMatch: 'No questions match this filter.',
      questionLabel: (o) => `Question ${o}`,
      yourAnswer: 'Your answer',
      noAnswerSelected: 'No answer selected',
      correctAnswer: 'Correct answer',
      explanation: 'Explanation',
      statusCorrect: 'Correct',
      statusIncorrect: 'Incorrect',
      statusUnanswered: 'Unanswered',
      printPdf: 'Download / Print PDF',
      pdfReportTitle: 'Official Practice Exam Result Report',
      pdfReportSubtitle: 'Complete score summary with answer key and explanations',
      pdfStudentLabel: 'Student',
      pdfGuestStudent: 'Offline Learner',
      pdfDateLabel: 'Completed',
      pdfIncorrectLabel: 'Incorrect',
      pdfFooterNote: 'Generated by EthioExam — Use your browser Print dialog and select "Save as PDF".',
      offlineBadge: 'Offline Practice Result',
    },
    dashboard: {
      guestEyebrow: 'Student Progress',
      guestTitle: 'Track every mock exam in one place.',
      guestBody:
        'Sign in or create a free student account to save timed exam attempts, monitor subject mastery, and review past explanations anytime.',
      progressOverview: 'Progress Overview',
      startGradeExam: (g) => `Start Grade ${g} Exam`,
      loading: 'Loading your progress metrics...',
      completedExams: 'Completed Exams',
      averageScore: 'Average Score',
      bestScore: 'Best Score',
      questionsPracticed: 'Questions Practiced',
      emptyTitle: 'No exam attempts yet',
      emptyBody: (g) =>
        `Take your first Grade ${g} practice paper to unlock subject mastery scores and full answer review history.`,
      browseGradeExams: (g) => `Browse Grade ${g} Exams`,
      masteryTitle: 'Subject Mastery',
      masteryBody: 'Average accuracy across submitted papers.',
      masteryEmpty: 'Submit an in-progress exam to see your subject breakdown.',
      attemptSingular: 'attempt',
      attemptPlural: 'attempts',
      bestLabel: 'Best',
      focusTitle: 'Recommended focus',
      focusBody: (s) =>
        `Spend extra revision time on ${s} to bring averages above 70%.`,
      recentTitle: 'Recent Attempts',
      recentBody:
        'Open any submitted paper to review explanations or resume active sessions.',
      colExam: 'Exam',
      colGrade: 'Grade',
      colStatus: 'Status',
      colScore: 'Score',
      colAction: 'Action',
      statusSubmitted: 'Submitted',
      statusInProgress: 'In progress',
      statusExpired: 'Expired',
      resume: 'Resume',
      review: 'Review',
    },
    profile: {
      adminRole: 'Instructor / Admin',
      studentRole: 'Student',
      title: 'Account Settings',
      signOut: 'Sign Out',
      personalDetails: 'Personal Details',
      targetGrade: 'Target Grade',
      saveChanges: 'Save Changes',
      saving: 'Saving...',
      updatedMsg: 'Profile updated.',
      instructorTitle: 'Instructor Exam Publishing',
      instructorClaimDesc:
        'First-run setup: choose an instructor passcode (minimum 8 characters) to enable creating and publishing new mock exams.',
      instructorUnlockDesc:
        'Enter the instructor passcode to publish new exams to the student catalog.',
      setPasscodePlaceholder: 'Set instructor passcode',
      enterPasscodePlaceholder: 'Enter instructor passcode',
      setPasscodeBtn: 'Set Passcode',
      unlockBtn: 'Unlock Tools',
      verifying: 'Verifying...',
      publishTitle: 'Publish New Mock Exam',
      publishDesc:
        'Add a timed practice paper and answer key explanations straight to the catalog.',
      examTitleLabel: 'Exam Title',
      subjectLabel: 'Subject',
      gradeLabel: 'Grade',
      minutesLabel: 'Minutes',
      shortDescLabel: 'Short Description',
      addQuestionBtn: 'Add Another Question',
      publishBtn: 'Publish Mock Exam',
      publishing: 'Publishing...',
      publishedMsg: 'New mock exam published to the catalog.',
      remove: 'Remove',
      questionWord: 'Question',
    },
    about: {
      eyebrow: 'About EthioExam',
      title: 'Focused preparation built for Ethiopian students.',
      body: 'EthioExam brings Grade 6 primary leaving exams, Grade 8 regional assessments, and Grade 12 university entrance mock papers into one calm, dependable study workspace.',
      g6Title: 'Grade 6 Primary Track',
      g6Body:
        'Clear arithmetic, grammar, and foundational science exercises designed to build confidence for students sitting their first national milestone.',
      g8Title: 'Grade 8 Regional Track',
      g8Body:
        'Timed regional mock exams across Mathematics, General Science, English, and Social Studies covering Ethiopian geography and history.',
      g12Title: 'Grade 12 Entrance Track',
      g12Body:
        'University entrance preparation papers with authoritative server-verified timers, answer keys kept hidden until submission, and full explanations.',
      ctaTitle: 'Ready to sit a practice paper?',
      ctaBody:
        'Browse the mock exam catalog and start tracking your progress across subjects.',
      ctaBtn: 'Browse Mock Exams',
    },
    admin: {
      eyebrow: 'Instructor Administration',
      title: 'Exam & Performance Panel',
      subtitle:
        'Edit or delete exams and questions, bulk import papers from Excel/CSV/JSON, and review student performance.',
      backToProfile: 'Account Settings',
      openPanelBtn: 'Open Full Admin Panel',
      tabManage: 'Manage Exams',
      tabCreate: 'Create Exam',
      tabImport: 'Bulk Import',
      tabAnalytics: 'Student Performance',
      searchExams: 'Search exams by title, subject, or year...',
      colExam: 'Exam',
      colSubject: 'Subject',
      colYear: 'Year',
      colQuestions: 'Questions',
      colAttempts: 'Attempts',
      colAvgScore: 'Avg Score',
      colPassRate: 'Pass Rate',
      colActions: 'Actions',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      confirmDeleteTitle: 'Delete this exam?',
      confirmDeleteBody: (title) =>
        `Deleting "${title}" will permanently remove all its questions and associated attempts.`,
      cancelBtn: 'Cancel',
      confirmDeleteBtn: 'Confirm Delete',
      deletingBtn: 'Deleting...',
      deletedMsg: 'Exam deleted from the catalog.',
      editExamTitle: 'Edit Exam & Questions',
      saveExamBtn: 'Save Changes',
      savingExamBtn: 'Saving...',
      savedExamMsg: 'Exam and questions updated successfully.',
      yearFieldLabel: 'Year (E.C.)',
      importTitle: 'Bulk Import Questions (Excel / CSV / JSON)',
      importDesc:
        'Upload an .xlsx, .xls, .csv, or .json file—or paste rows below—to preview and validate questions before importing.',
      importTargetLabel: 'Destination',
      importTargetExisting: 'Add to existing exam',
      importTargetNew: 'Create new exam',
      selectExamLabel: 'Target Exam',
      uploadFileLabel: 'Choose File (.xlsx, .csv, .json)',
      uploadHint:
        'Columns: question, optionA, optionB, optionC, optionD, correct (A–D), explanation, imageUrl (optional)',
      pasteLabel: 'Or paste CSV / JSON content',
      pastePlaceholder:
        'question,optionA,optionB,optionC,optionD,correct,explanation\n"What is 2 + 2?",2,3,4,5,C,"Basic addition."',
      parsePasteBtn: 'Validate & Preview',
      downloadCsvTemplate: 'Sample CSV',
      downloadJsonTemplate: 'Sample JSON',
      downloadXlsxTemplate: 'Sample Excel',
      previewTitle: (count) => `Ready to import (${count})`,
      errorsTitle: (count) => `Rows skipped due to errors (${count})`,
      rowLabel: 'Row',
      choiceCountLabel: 'Choices',
      correctAnswerLabel: 'Correct',
      importSubmitBtn: (count) => `Import ${count} Questions`,
      importingBtn: 'Importing...',
      importSuccessExisting: (count, title) => `Added ${count} questions to "${title}".`,
      importSuccessNew: (count, title) => `Created "${title}" with ${count} questions.`,
      kpiStudents: 'Registered Students',
      kpiSubmissions: 'Submitted Attempts',
      kpiAvgScore: 'Platform Average',
      kpiPassRate: 'Pass Rate (≥50%)',
      examPerfTitle: 'Performance by Exam',
      studentPerfTitle: 'Student Performance',
      recentSubTitle: 'Recent Submissions',
      colStudent: 'Student',
      colGrade: 'Grade',
      colBestScore: 'Best',
      colWeakSubjects: 'Needs Focus',
      colLastActivity: 'Last Active',
      colScore: 'Score',
      colStatus: 'Status',
      noStudentsYet: 'No registered student accounts yet.',
      noSubmissionsYet: 'No submitted attempts recorded yet.',
      noneLabel: 'None',
      loadingAdmin: 'Loading instructor panel data...',
    },
    pwa: {
      installBtn: 'Install App',
      installTitle: 'Install EthioExam on your phone',
      installDesc: 'Add EthioExam to your home screen for quick launch and offline practice without internet.',
      installIosBtn: 'Add to Home',
      iosModalTitle: 'Install on iPhone / iPad',
      iosStep1: 'Tap the Share button in Safari toolbar.',
      iosStep2: 'Scroll down and tap "Add to Home Screen".',
      iosStep3: 'Tap "Add" to launch EthioExam like a native app.',
      guideBtn: 'Install App',
      guideModalTitle: 'Install EthioExam on Your Device',
      guideAndroid: 'Android (Chrome): Open the browser menu (⋮) and tap "Install app" or "Add to Home screen".',
      guideIos: 'iPhone / iPad (Safari): Tap Share and select "Add to Home Screen".',
      guideDesktop: 'Desktop (Chrome / Edge): Click the install icon in the address bar or browser menu.',
      closeBtn: 'Close',
      offlineBanner: 'Offline Mode — Saved exams remain available for practice.',
      saveOfflineBtn: 'Save Offline',
      savingOffline: 'Saving...',
      savedOfflineBadge: 'Saved Offline',
      practiceOfflineBtn: 'Practice Offline',
      removeOfflineBtn: 'Remove',
      offlineSectionTitle: 'Offline Study Library',
      offlineSectionBody: 'These exams are saved on your device and work with zero internet connection.',
      offlineCount: (n) => `${n} saved`,
      offlineSaveError: 'Could not save this exam for offline use. Please check your connection.',
      offlineHistoryTitle: 'Saved Offline Results',
      offlineHistoryEmpty: 'Complete an offline practice paper to review and export it as PDF anytime.',
      openOfflineResult: 'Review & PDF',
      offlineRunnerBanner: 'Offline Practice Mode — Graded locally on your device.',
    },
    study: {
      eyebrow: 'Focused Revision',
      pageTitleWrong: 'Retry Wrong Questions',
      pageTitleBookmarks: 'Bookmarked Questions',
      pageSubtitleWrong:
        'Questions you missed on your most recent finalized attempts. Master them here with instant feedback and explanations.',
      pageSubtitleBookmarks:
        'Your saved questions for quick revision before exam day, complete with formulas and diagrams.',
      tabWrong: 'Wrong Answers',
      tabBookmarks: 'Bookmarks',
      backToDashboard: 'Back to Dashboard',
      loading: 'Loading your revision queue...',
      emptyWrongTitle: 'No missed questions to retry',
      emptyWrongBody:
        'Every question from your latest completed exams is answered correctly, or you have not finished an exam yet.',
      emptyBookmarksTitle: 'No bookmarked questions yet',
      emptyBookmarksBody:
        'Tap "Bookmark" during any exam or result review to save tricky questions right here.',
      browseExamsBtn: 'Browse Exams',
      streakCardTitle: 'Study Streak & Daily Goal',
      streakDays: (n) => `${n} day${n === 1 ? '' : 's'}`,
      longestStreak: (n) => `Longest: ${n} day${n === 1 ? '' : 's'}`,
      studiedToday: 'Active today',
      notStudiedToday: 'Practice today to keep your streak',
      dailyGoalTitle: 'Daily Question Goal',
      dailyGoalProgress: (done, target) => `${done} / ${target} questions today`,
      dailyGoalMet: 'Daily goal reached',
      dailyGoalLabel: 'Target:',
      goalPerDay: (n) => `${n} / day`,
      retryWrongTitle: 'Retry Wrong Questions',
      retryWrongBody: (n) =>
        n > 0
          ? `${n} question${n === 1 ? '' : 's'} waiting for review from your latest attempts.`
          : 'Great job — zero missed questions waiting in your queue.',
      retryWrongBtn: 'Start Retry',
      bookmarksTitle: 'Bookmarked Questions',
      bookmarksBody: (n) =>
        n > 0
          ? `${n} saved question${n === 1 ? '' : 's'} ready for quick study.`
          : 'Save tricky questions during exams or review to revisit them anytime.',
      bookmarksBtn: 'Open Bookmarks',
      bookmarkBtn: 'Bookmark',
      bookmarkedBtn: 'Bookmarked',
      checkAnswerBtn: 'Check Answer',
      tryAgainBtn: 'Try Again',
      correctFeedback: 'Correct! Well done.',
      incorrectFeedback: 'Not quite — review the explanation below.',
      previousAttemptWrong: 'Previously missed answer',
      explanationLabel: 'Explanation',
      removeBookmarkBtn: 'Remove Bookmark',
      practiceCounter: (c, t) => `${c} of ${t}`,
      diagramZoomHint: 'Click to enlarge diagram',
      closeDiagram: 'Close diagram',
      adminDiagramLabel: 'Diagram / Image URL (Optional)',
      adminDiagramPlaceholder: '/diagrams/parallel-resistors.svg or https://...',
      adminMathPreview: 'Formula Preview',
      adminMathHint: 'Supports LaTeX formulas using $...$ (inline) or $$...$$ (block).',
      guestTitle: 'Sign in to access revision tools',
      guestBody:
        'Create a student account to retry wrong answers, save bookmarked questions, and track your daily study streak.',
      signInBtn: 'Sign In',
      summaryCorrect: (correct, checked) => `${correct} of ${checked} checked right`,
    },
    customQuiz: {
      eyebrow: 'Custom Practice Builder',
      title: 'Build your own practice quiz',
      subtitle:
        'Combine any grade, subjects, and exam years (2014–2017 E.C.) into a focused practice drill or timed mini-mock.',
      openBtn: 'Build Custom Quiz',
      gradeLabel: 'Examination Grade',
      subjectsLabel: 'Subjects',
      selectAll: 'Select all',
      clearAll: 'Clear',
      allSubjectsHint: 'Leave unselected to include all subjects for this grade.',
      yearsLabel: 'Exam Years (E.C.)',
      allYearsHint: 'Leave unselected to include all available years.',
      countLabel: 'Number of Questions',
      modeLabel: 'Practice Mode',
      modePracticeTitle: 'Instant Feedback Drill',
      modePracticeDesc: 'Check each answer right away with step-by-step LaTeX explanations.',
      modeTimedTitle: 'Timed Mini-Mock',
      modeTimedDesc: 'Countdown clock, navigator palette, and printable PDF result report.',
      availableCount: (n) => `${n} matching question${n === 1 ? '' : 's'} available`,
      noMatchError: 'No questions match these filters. Try selecting more subjects or years.',
      startBtn: 'Start Custom Quiz',
      buildingBtn: 'Building Quiz...',
      signInNotice: 'Sign in with a free student account to generate custom quizzes and save streak progress.',
      practiceHeader: 'Custom Practice Drill',
      timedHeader: 'Custom Timed Mini-Mock',
      newQuizBtn: 'Build Another Quiz',
      submitTimedBtn: 'Finish & Grade',
      activitySavedMsg: (n) => `Recorded ${n} practiced question${n === 1 ? '' : 's'} toward your streak & daily goal.`,
      finishPracticeBtn: 'Save Progress to Streak',
      mixedSubjectsLabel: 'Mixed Subjects',
      customReportTitle: (g) => `Grade ${g} Custom Practice Mini-Mock`,
      questionsUnit: 'questions',
      minutesEst: (m) => `~${m} min timer`,
    },
    analytics: {
      sectionTitle: 'Progress & Exam Analytics',
      sectionSubtitle: 'Track your score trajectory and accuracy across Ethiopian national exam years.',
      trendTitle: 'Recent Score Trend',
      trendSubtitle: 'Submitted and expired mock exams in chronological order',
      trendNeedMore: 'Complete at least 2 timed mock exams to see your score trend line.',
      deltaUp: (d) => `+${d.toFixed(1)}% since first shown`,
      deltaDown: (d) => `${d.toFixed(1)}% since first shown`,
      deltaFlat: 'Steady score since first shown',
      yearTitle: 'Accuracy by Exam Year',
      yearSubtitle: 'Average mock score grouped by E.C. paper year',
      yearEmpty: 'No finalized exam papers yet.',
      yearBest: (score) => `Best ${score}%`,
      yearAttempts: (n) => `${n} attempt${n === 1 ? '' : 's'}`,
      weakSpotBadge: 'Focus Area',
      practiceWeakBtn: 'Drill Weak Spot',
      practiceSubjectBtn: 'Practice',
      weakGapLabel: (gap) => `${gap}% below 70% target`,
    },
    formulas: {
      openBtn: 'Formula Sheet & Flashcards',
      cardTitle: 'Formula Sheet & Flashcards',
      cardBody: 'Revise 24 core Math, Physics & Chemistry LaTeX formulas with flip cards.',
      eyebrow: 'STEM Revision Hub',
      title: 'Formula Sheet & Flashcards',
      subtitle:
        'Search core Grade 8 and Grade 12 Mathematics, Physics, and Chemistry equations, print a clean study sheet, or drill actively with flip cards.',
      tabSheet: 'Formula Sheet',
      tabFlashcards: 'Flashcards',
      allSubjects: 'All Subjects',
      allGrades: 'All Grades',
      searchPlaceholder: 'Search formulas or topics...',
      bookmarkedOnly: 'Bookmarked only',
      printSheetBtn: 'Print Sheet',
      emptyTitle: 'No matching formulas found',
      emptyBody: 'Try clearing your search text or selecting a different subject or grade.',
      resetFiltersBtn: 'Reset Filters',
      masteryLabel: (known, total) => `${known} of ${total} mastered`,
      reviewCountLabel: (n) => `${n} to review`,
      tapToReveal: 'Click or press Space to reveal formula',
      tapToHide: 'Click or press Space to show prompt',
      frontLabel: 'Recall Prompt',
      backLabel: 'Formula & Key Notes',
      variablesLabel: 'Variables & Notes',
      examTipLabel: 'Exam Tip',
      prevBtn: 'Previous',
      nextBtn: 'Next',
      shuffleBtn: 'Shuffle',
      reviewAgainBtn: 'Review Again',
      knowItBtn: 'Know It',
      knownBadge: 'Mastered',
      reviewBadge: 'Needs Review',
      cardCounter: (idx, total) => `Card ${idx} of ${total}`,
      keyboardHint: 'Shortcuts: Space to flip · Left/Right arrows to navigate',
      guestSyncNote: 'Sign in to sync formula bookmarks and flashcard mastery across devices.',
      bookmarkBtn: 'Bookmark',
      bookmarkedBtn: 'Saved',
    },
    gradeWord: (g) => `Grade ${g}`,
  },

  am: {
    nav: {
      home: 'መነሻ',
      subjects: 'ትምህርቶች',
      exams: 'ፈተናዎች',
      dashboard: 'ዳሽቦርድ',
      about: 'ስለ እኛ',
      signIn: 'ግባ',
      account: 'መለያ',
      switchToLabel: 'English',
      openMenu: 'ሜኑ ክፈት',
      closeMenu: 'ሜኑ ዝጋ',
    },
    footer: {
      tagline:
        'ለ6ኛ፣ 8ኛ እና 12ኛ ክፍል ብሔራዊ የኢትዮጵያ ፈተናዎች በጊዜ ገደብ እና ግልጽ ማብራሪያ የተደገፈ የተደራጀ ዝግጅት።',
      platform: 'መድረክ',
      mockExams: 'የልምምድ ፈተናዎች',
      aboutUs: 'ስለ እኛ',
      examGrades: 'የፈተና ክፍሎች',
      grade6Label: '6ኛ ክፍል መልቀቂያ',
      grade8Label: '8ኛ ክፍል ክልላዊ ፈተና',
      grade12Label: '12ኛ ክፍል መግቢያ ፈተና',
      studentAccount: 'የተማሪ መለያ',
      createAccount: 'አካውንት ፍጠር',
      progressDashboard: 'የእድገት ዳሽቦርድ',
      rights: 'መብቱ በህግ የተጠበቀ ነው።',
      madeFor: 'ለኢትዮጵያ ተማሪዎች ስኬት የተገነባ።',
    },
    home: {
      eyebrow: 'የኢትዮጵያ ብሔራዊ ፈተና ዝግጅት',
      heroTitle: 'ለ6ኛ፣ 8ኛ እና 12ኛ ክፍል ፈተናዎች በግልጽነት ተዘጋጁ።',
      heroBody:
        'በጊዜ ገደብ የሚሠሩ የልምምድ ፈተናዎችን ይውሰዱ፣ መልስዎን በራስ-ሰር ያስቀምጡ፣ ወዲያውኑ ማብራሪያ ያለው ውጤትዎን ይመልከቱ እና የትኛው ትምህርት ተጨማሪ ዝግጅት እንደሚያስፈልገው ይከታተሉ።',
      ctaPrimaryGuest: 'ነፃ አካውንት ፍጠር',
      ctaPrimaryUser: (g) => `የ${g}ኛ ክፍል ፈተናዎች`,
      ctaSecondary: 'ሁሉንም ፈተናዎች እይ',
      kpiTracks: 'የብሔራዊ ፈተና ደረጃዎች',
      kpiExams: 'የልምምድ ፈተናዎች',
      kpiQuestions: 'ማብራሪያ ያላቸው ጥያቄዎች',
      kpiSubjects: 'ዋና ትምህርቶች',
      chooseTrackTitle: 'የፈተና ክፍልዎን ይምረጡ',
      chooseTrackBody:
        'ከኢትዮጵያ ብሔራዊ ሥርዓተ ትምህርት ጋር የተጣጣሙ የልምምድ ፈተናዎችን ለመክፈት ክፍልዎን ይምረጡ።',
      viewCatalog: 'ሙሉ ዝርዝሩን እይ',
      openGradeExams: (g) => `የ${g}ኛ ክፍል ፈተናዎችን ክፈት`,
      exploreSubjectsTitle: 'ዋና ትምህርቶችን ይመልከቱ',
      exploreSubjectsBody: 'ከፈተና ቀን በፊት ደካማ ክፍሎችን ለማጠናከር በትምህርት ይለማመዱ።',
      seeAllSubjects: 'ሁሉንም ትምህርቶች እይ',
      browseExams: 'ፈተናዎችን እይ',
      examSingular: 'ፈተና',
      examPlural: 'ፈተናዎች',
      howTitle: 'በእውነተኛ የፈተና ስነ-ሥርዓት የተገነባ',
      howBody: 'እያንዳንዱ ሂደት ተማሪዎች በትኩረት እንዲለማመዱና ትክክለኛ ግብረመልስ እንዲያገኙ ያግዛል።',
      how1Title: 'የጊዜ ገደብ እና ራስ-ሰር ማስቀመጥ',
      how1Body:
        'እያንዳንዱን ፈተና በቆጣሪ ሰዓት፣ በጥያቄ መዘዋወሪያ፣ በምልክት ማድረጊያ እና መልስን በራስ-ሰር በማስቀመጥ ይውሰዱ።',
      how2Title: 'ፈጣን ውጤት እና ማብራሪያ',
      how2Body:
        'ፈተናውን እንዳስገቡ ውጤትዎን፣ ያልተመለሱ ጥያቄዎችን እና የመልስዎን ማብራሪያ ወዲያውኑ ያግኙ።',
      how3Title: 'የትምህርት እድገት መከታተያ',
      how3Body:
        'ዳሽቦርድዎ ሁሉንም ፈተናዎች በማጠቃለል ቀጣይ ትኩረት የሚሹ ትምህርቶችን በግልጽ ያሳያል።',
      closingTitle: 'የፈተና ዝግጅትዎን ዛሬ ይጀምሩ።',
      closingBody:
        'የ6ኛ፣ 8ኛ እና 12ኛ ክፍል የልምምድ ፈተናዎችዎን ለመከታተል የተማሪ አካውንት ይፍጠሩ።',
      closingGuest: 'የተማሪ አካውንት ፍጠር',
      closingUser: 'ዳሽቦርዴን ክፈት',
      tracks: {
        6: {
          title: '6ኛ ክፍል',
          subtitle: 'የመጀመሪያ ደረጃ መልቀቂያ ዝግጅት',
          summary: 'በሂሳብ፣ በእንግሊዝኛ እና በአጠቃላይ ሳይንስ መሠረታዊ ክህሎቶችን በማብራሪያ ያጠናክሩ።',
        },
        8: {
          title: '8ኛ ክፍል',
          subtitle: 'የክልላዊ ፈተና ዝግጅት',
          summary: 'ሂሳብ፣ አጠቃላይ ሳይንስ፣ እንግሊዝኛ እና ማህበራዊ ጥናትን በእውነተኛ ጊዜ ገደብ ይለማመዱ።',
        },
        12: {
          title: '12ኛ ክፍል',
          subtitle: 'የዩኒቨርሲቲ መግቢያ ፈተና ዝግጅት',
          summary: 'በሂሳብ፣ ፊዚክስ፣ ኬሚስትሪ፣ ባዮሎጂ እና እንግሊዝኛ የመግቢያ ፈተና ሞዴሎችን ይሥሩ።',
        },
      },
    },
    subjects: {
      eyebrow: 'የትምህርቶች ዝርዝር',
      title: 'በEthioExam የሚሸፈኑ ትምህርቶች',
      body: 'ለ6ኛ፣ 8ኛ እና 12ኛ ክፍል ብሔራዊ ፈተናዎች የተዘጋጁ ንቁ ትምህርቶችን ይመልከቱ።',
      questionsLabel: 'ጥያቄዎች',
      gradesLabel: 'ክፍሎች፦',
      practiceBtn: (name) => `${name} ተለማመድ`,
    },
    subjectNames: {
      Mathematics: 'ሂሳብ',
      Physics: 'ፊዚክስ',
      Chemistry: 'ኬሚስትሪ',
      Biology: 'ባዮሎጂ',
      English: 'እንግሊዝኛ',
      'General Science': 'አጠቃላይ ሳይንስ',
      'Social Studies': 'ማህበራዊ ጥናት',
      History: 'ታሪክ',
      Geography: 'ጂኦግራፊ',
      Economics: 'ኢኮኖሚክስ',
      Civics: 'ሥነ-ዜጋና ሥነ-ምግባር',
      'Aptitude (SAT)': 'የብቃት ፈተና (SAT)',
    },
    subjectDescriptions: {
      Mathematics: 'አልጀብራ፣ ጂኦሜትሪ፣ ትሪጎኖሜትሪ፣ ካልኩለስ እና የቁጥር ችግር መፍታት።',
      Physics: 'ሜካኒክስ፣ ኤሌክትሪሲቲ፣ ማግኔቲዝም፣ ሞገዶች እና ዘመናዊ ፊዚክስ።',
      Chemistry: 'የአቶም መዋቅር፣ ኬሚካላዊ ትስስር፣ ሚዛናዊነት እና ኦርጋኒክ ኬሚስትሪ።',
      Biology: 'የሕዋስ ባዮሎጂ፣ ጄኔቲክስ፣ ዝግመተ ለውጥ እና የኢትዮጵያ ብዝሀ ሕይወት።',
      English: 'የንባብ ግንዛቤ፣ ሰዋስው፣ ቃላት እና የአጻጻፍ ክህሎቶች።',
      'General Science': 'ለ6ኛ እና 8ኛ ክፍል የተዋሃደ የሕይወት፣ አካላዊ እና የምድር ሳይንስ።',
      'Social Studies': 'የኢትዮጵያ ጂኦግራፊ፣ ታሪክ፣ ሥነ-ዜጋ እና የተፈጥሮ ሀብት ጥበቃ።',
      History: 'የኢትዮጵያ ጥንታዊና ዘመናዊ ታሪክ፣ አድዋ፣ የአፍሪካ ነፃነት እና የዓለም ታሪክ።',
      Geography: 'የኢትዮጵያ መልክዓ ምድር፣ ወንዞች፣ የአየር ንብረት፣ ሕዝብ እና ካርታ ንባብ።',
      Economics: 'አቅርቦትና ፍላጎት፣ ኢላስቲሲቲ፣ የሀገር ውስጥ ምርት (GDP)፣ የዋጋ ግሽበት እና ፖሊሲ።',
      Civics: 'የሕግ የበላይነት፣ ሕገ መንግሥት፣ ዴሞክራሲ፣ ሰብዓዊ መብቶች እና ኃላፊነት።',
      'Aptitude (SAT)': 'የቃላት ንጽጽር፣ ሎጂካዊ አስተሳሰብ፣ የቁጥር ቅደም ተከተል እና ትንታኔ።',
    },
    exams: {
      eyebrow: 'የልምምድ ፈተናዎች ካታሎግ',
      title: 'ፈተናዎችን በክፍል፣ በትምህርት እና በዓመት ይምረጡ',
      body: 'እያንዳንዱ ፈተና ቆጣሪ ሰዓት፣ ራስ-ሰር መልስ ማስቀመጫ እና ከማስገባት በኋላ ዝርዝር ማብራሪያ አለው።',
      resumeTitle: (t) => `በሂደት ላይ ያለ ፈተና አለዎት፦ ${t}`,
      resumeBtn: 'ፈተናውን ቀጥል',
      allGrades: 'ሁሉም ክፍሎች',
      allSubjects: 'ሁሉም ትምህርቶች',
      allYears: 'ሁሉም ዓመታት',
      yearSuffix: 'ዓ.ም.',
      searchPlaceholder: 'በርዕስ፣ ትምህርት ወይም ዓመት ፈልግ...',
      loading: 'ፈተናዎች በመጫን ላይ ናቸው...',
      emptyTitle: 'ተዛማጅ ፈተና አልተገኘም',
      emptyBody: 'ፍለጋዎን ያጽዱ ወይም ሌላ ክፍል፣ ትምህርት እና ዓመት ይምረጡ።',
      resetFilters: 'ማጣሪያዎችን አጽዳ',
      minutesUnit: 'ደቂቃ',
      questionsUnit: 'ጥያቄዎች',
      readyToStart: 'ለመጀመር ዝግጁ',
      accountRequired: 'ነፃ የተማሪ አካውንት ያስፈልጋል',
      startExam: 'ፈተና ጀምር',
      starting: 'በመጀመር ላይ...',
      signInToStart: 'ለመጀመር ግባ',
    },
    auth: {
      eyebrow: 'የተማሪ መግቢያ',
      welcomeBack: 'እንኳን በደህና ተመለሱ',
      createTitle: 'አካውንትዎን ይፍጠሩ',
      subtitleReturn: 'ፈተናውን ለመጀመርና ውጤትዎን ለማስቀመጥ ይግቡ ወይም ይመዝገቡ።',
      subtitleDefault: 'የ6ኛ፣ 8ኛ እና 12ኛ ክፍል ፈተናዎችዎን በአንድ ቦታ ይከታተሉ።',
      tabSignIn: 'ግባ',
      tabRegister: 'አካውንት ፍጠር',
      identifierLabel: 'የተጠቃሚ ስም ወይም ኢሜይል',
      identifierPlaceholder: 'abebe_t ወይም abebe@example.com',
      passwordLabel: 'የይለፍ ቃል',
      passwordPlaceholder: 'የይለፍ ቃልዎን ያስገቡ',
      signingIn: 'በመግባት ላይ...',
      newHere: 'ለEthioExam አዲስ ነዎት?',
      createLink: 'የተማሪ አካውንት ይፍጠሩ',
      fullName: 'ሙሉ ስም',
      fullNamePlaceholder: 'አበበ ታደሰ',
      username: 'የተጠቃሚ ስም',
      gradeLabel: 'የፈተና ክፍል',
      email: 'ኢሜይል አድራሻ',
      phone: 'ስልክ ቁጥር',
      optional: '(አማራጭ)',
      confirmPassword: 'የይለፍ ቃል ያረጋግጡ',
      minChars: 'ቢያንስ 8 ፊደላት',
      repeatPassword: 'የይለፍ ቃል ይድገሙ',
      creatingAccount: 'በመፍጠር ላይ...',
      missingLoginError: 'እባክዎ የተጠቃሚ ስም ወይም ኢሜይል እና የይለፍ ቃል ያስገቡ።',
    },
    runner: {
      loading: 'የፈተና ወረቀትዎ በመዘጋጀት ላይ ነው...',
      unavailableTitle: 'ፈተናው አይገኝም',
      backToExams: 'ወደ ፈተናዎች ተመለስ',
      answeredSuffix: 'ተመልሷል',
      timeLow: 'ጊዜው አልቋል ሊል ነው',
      submitExam: 'ፈተና አስገባ',
      questionOf: (c, t) => `ጥያቄ ${c} ከ ${t}`,
      saving: 'በማስቀመጥ ላይ...',
      saved: 'ተቀምጧል',
      flagged: 'ምልክት ተደርጓል',
      flagForReview: 'ለክለሳ ምልክት አድርግ',
      previous: 'ቀዳሚ',
      nextQuestion: 'ቀጣይ ጥያቄ',
      reviewAndSubmit: 'ከልስ እና አስገባ',
      navigatorTitle: 'የጥያቄ መዘዋወሪያ',
      answeredWord: 'የተመለሰ',
      unansweredWord: 'ያልተመለሰ',
      flaggedWord: 'ምልክት የተደረገ',
      currentWord: 'አሁን ያሉበት',
      saveReturnLater: 'አስቀምጠህ ቆይተህ ተመለስ',
      dialogTitle: 'ይህን ፈተና ማስገባት ይፈልጋሉ?',
      dialogConfirm: 'አረጋግጥ እና አስገባ',
      dialogContinue: 'ፈተናውን ቀጥል',
      submitting: 'በማስገባት ላይ...',
    },
    result: {
      loading: 'ውጤትዎ እና ማብራሪያዎቹ በመጫን ላይ ናቸው...',
      unavailableTitle: 'ውጤት አልተገኘም',
      goDashboard: 'ወደ ዳሽቦርድ ሂድ',
      backDashboard: 'ወደ ዳሽቦርድ ተመለስ',
      submitted: 'ተልኳል',
      expiredAuto: 'ጊዜው ስላለቀ በራስ-ሰር ተልኳል',
      standingLabel: 'የውጤት ደረጃ፦',
      standingStrong: 'ጠንካራ',
      standingDeveloping: 'በማደግ ላይ',
      standingNeedsReview: 'ክለሳ ያስፈልጋል',
      retakeExam: 'ፈተናውን እንደገና ውሰድ',
      starting: 'በመጀመር ላይ...',
      moreGradeExams: (g) => `ተጨማሪ የ${g}ኛ ክፍል ፈተናዎች`,
      finalScore: 'የመጨረሻ ውጤት',
      correct: 'ትክክል',
      unanswered: 'ያልተመለሰ',
      timeUsed: 'የተጠቀሙት ጊዜ',
      reviewTitle: 'የጥያቄ ግምገማ እና ማብራሪያ',
      filterAll: 'ሁሉም',
      filterCorrect: 'ትክክል',
      filterIncorrect: 'ስህተት',
      filterUnanswered: 'ያልተመለሰ',
      noFilterMatch: 'ከዚህ ማጣሪያ ጋር የሚዛመድ ጥያቄ የለም።',
      questionLabel: (o) => `ጥያቄ ${o}`,
      yourAnswer: 'የእርስዎ መልስ',
      noAnswerSelected: 'መልስ አልተመረጠም',
      correctAnswer: 'ትክክለኛው መልስ',
      explanation: 'ማብራሪያ',
      statusCorrect: 'ትክክል',
      statusIncorrect: 'ስህተት',
      statusUnanswered: 'ያልተመለሰ',
      printPdf: 'ውጤት በPDF አትም',
      pdfReportTitle: 'የፈተና ውጤት እና ማብራሪያ ሪፖርት',
      pdfReportSubtitle: 'ሙሉ የውጤት ማጠቃለያ ከትክክለኛ መልሶች እና ማብራሪያዎች ጋር',
      pdfStudentLabel: 'ተማሪ',
      pdfGuestStudent: 'የኦፍላይን ተማሪ',
      pdfDateLabel: 'የተጠናቀቀበት',
      pdfIncorrectLabel: 'ስህተት',
      pdfFooterNote: 'በEthioExam የተዘጋጀ — በህትመት (Print) መስኮት "Save as PDF" የሚለውን ይምረጡ።',
      offlineBadge: 'የኦፍላይን ልምምድ ውጤት',
    },
    dashboard: {
      guestEyebrow: 'የተማሪ እድገት',
      guestTitle: 'እያንዳንዱን ፈተና በአንድ ቦታ ይከታተሉ።',
      guestBody:
        'ውጤቶችዎን ለማስቀመጥ፣ በየትምህርቱ ያለዎትን ብቃት ለማየት እና ማብራሪያዎችን ለመከለስ ይግቡ ወይም አካውንት ይፍጠሩ።',
      progressOverview: 'የእድገት ማጠቃለያ',
      startGradeExam: (g) => `የ${g}ኛ ክፍል ፈተና ጀምር`,
      loading: 'መረጃዎች በመጫን ላይ ናቸው...',
      completedExams: 'የተጠናቀቁ ፈተናዎች',
      averageScore: 'አማካይ ውጤት',
      bestScore: 'ከፍተኛ ውጤት',
      questionsPracticed: 'የተለማመዱት ጥያቄዎች',
      emptyTitle: 'ገና ፈተና አልወሰዱም',
      emptyBody: (g) =>
        `የትምህርት እድገት መለኪያዎችን ለማየት የመጀመሪያውን የ${g}ኛ ክፍል ፈተና ይውሰዱ።`,
      browseGradeExams: (g) => `የ${g}ኛ ክፍል ፈተናዎችን እይ`,
      masteryTitle: 'የትምህርት ብቃት',
      masteryBody: 'በተላኩ ፈተናዎች ላይ ያለ አማካይ ውጤት።',
      masteryEmpty: 'ዝርዝር ትንተና ለማየት በሂደት ላይ ያለ ፈተና ያስገቡ።',
      attemptSingular: 'ሙከራ',
      attemptPlural: 'ሙከራዎች',
      bestLabel: 'ከፍተኛ',
      focusTitle: 'ትኩረት የሚያስፈልጋቸው',
      focusBody: (s) => `አማካይዎን ከ 70% በላይ ለማድረስ በ ${s} ላይ ተጨማሪ ይለማመዱ።`,
      recentTitle: 'የቅርብ ጊዜ ፈተናዎች',
      recentBody: 'ማብራሪያ ለማየት ወይም ያልጨረሱትን ለመቀጠል ይጫኑ።',
      colExam: 'ፈተና',
      colGrade: 'ክፍል',
      colStatus: 'ሁኔታ',
      colScore: 'ውጤት',
      colAction: 'እርምጃ',
      statusSubmitted: 'ተልኳል',
      statusInProgress: 'በሂደት ላይ',
      statusExpired: 'ጊዜው አልቋል',
      resume: 'ቀጥል',
      review: 'ገምግም',
    },
    profile: {
      adminRole: 'መምህር / አድሚን',
      studentRole: 'ተማሪ',
      title: 'የመለያ ቅንብሮች',
      signOut: 'ውጣ',
      personalDetails: 'የግል መረጃ',
      targetGrade: 'የፈተና ክፍል',
      saveChanges: 'ለውጦችን አስቀምጥ',
      saving: 'በማስቀመጥ ላይ...',
      updatedMsg: 'መገለጫዎ ተዘምኗል።',
      instructorTitle: 'የመምህር ፈተና ማተሚያ',
      instructorClaimDesc:
        'የመጀመሪያ ዝግጅት፦ አዳዲስ የልምምድ ፈተናዎችን ለመጨመር የመምህር የይለፍ ኮድ (ቢያንስ 8 ፊደላት) ያዘጋጁ።',
      instructorUnlockDesc: 'አዳዲስ ፈተናዎችን ለመጨመር የመምህር የይለፍ ኮድ ያስገቡ።',
      setPasscodePlaceholder: 'የመምህር ኮድ ያዘጋጁ',
      enterPasscodePlaceholder: 'የመምህር ኮድ ያስገቡ',
      setPasscodeBtn: 'ኮድ አስቀምጥ',
      unlockBtn: 'መሣሪያዎችን ክፈት',
      verifying: 'በማረጋገጥ ላይ...',
      publishTitle: 'አዲስ የልምምድ ፈተና አትም',
      publishDesc: 'ፈተና እና የመልስ ማብራሪያዎችን በቀጥታ ወደ ካታሎጉ ያክሉ።',
      examTitleLabel: 'የፈተና ርዕስ',
      subjectLabel: 'ትምህርት',
      gradeLabel: 'ክፍል',
      minutesLabel: 'ደቂቃዎች',
      shortDescLabel: 'አጭር መግለጫ',
      addQuestionBtn: 'ሌላ ጥያቄ ጨምር',
      publishBtn: 'ፈተናውን አትም',
      publishing: 'በማተም ላይ...',
      publishedMsg: 'አዲሱ ፈተና ወደ ካታሎጉ ታትሟል።',
      remove: 'አስወግድ',
      questionWord: 'ጥያቄ',
    },
    about: {
      eyebrow: 'ስለ EthioExam',
      title: 'ለኢትዮጵያ ተማሪዎች የተዘጋጀ ትኩረት ያለው ዝግጅት።',
      body: 'EthioExam የ6ኛ ክፍል መልቀቂያ፣ የ8ኛ ክፍል ክልላዊ እና የ12ኛ ክፍል የዩኒቨርሲቲ መግቢያ ፈተናዎችን በአንድ ቦታ ያቀርባል።',
      g6Title: 'የ6ኛ ክፍል መስመር',
      g6Body: 'ለመጀመሪያ ብሔራዊ ፈተና በራስ መተማመንን የሚገነቡ ግልጽ የሂሳብ፣ የእንግሊዝኛ እና የሳይንስ ልምምዶች።',
      g8Title: 'የ8ኛ ክፍል መስመር',
      g8Body: 'የኢትዮጵያ ጂኦግራፊና ታሪክን ጨምሮ በሂሳብ፣ ሳይንስ እና እንግሊዝኛ በጊዜ ገደብ የተደገፉ ፈተናዎች።',
      g12Title: 'የ12ኛ ክፍል መስመር',
      g12Body: 'በሰርቨር የተረጋገጠ ቆጣሪ እና ፈተናው እስኪላክ የተደበቀ መልስ ያላቸው የዩኒቨርሲቲ መግቢያ ሞዴሎች።',
      ctaTitle: 'የልምምድ ፈተና ለመውሰድ ዝግጁ ነዎት?',
      ctaBody: 'ካታሎጉን ያስሱና እድገትዎን መከታተል ይጀምሩ።',
      ctaBtn: 'ፈተናዎችን እይ',
    },
    admin: {
      eyebrow: 'የመምህር አስተዳደር',
      title: 'የፈተናና አፈጻጸም ፓናል',
      subtitle:
        'ፈተናዎችንና ጥያቄዎችን ያስተካክሉ ወይም ያጥፉ፣ በExcel/CSV/JSON በጅምላ ይጫኑ እንዲሁም የተማሪዎችን ውጤት ይከታተሉ።',
      backToProfile: 'የመለያ ቅንብሮች',
      openPanelBtn: 'ሙሉ የአድሚን ፓናል ክፈት',
      tabManage: 'ፈተናዎችን አስተዳድር',
      tabCreate: 'አዲስ ፈተና',
      tabImport: 'በጅምላ መጫን',
      tabAnalytics: 'የተማሪዎች አፈጻጸም',
      searchExams: 'በርዕስ፣ ትምህርት ወይም ዓመት ፈልግ...',
      colExam: 'ፈተና',
      colSubject: 'ትምህርት',
      colYear: 'ዓመት',
      colQuestions: 'ጥያቄዎች',
      colAttempts: 'ሙከራዎች',
      colAvgScore: 'አማካይ',
      colPassRate: 'ያለፉ',
      colActions: 'እርምጃ',
      editBtn: 'አስተካክል',
      deleteBtn: 'አጥፋ',
      confirmDeleteTitle: 'ይህን ፈተና ማጥፋት ይፈልጋሉ?',
      confirmDeleteBody: (title) =>
        `"${title}" ሲጠፋ ሁሉም ጥያቄዎቹና የተያያዙ ሙከራዎች በቋሚነት ይሰረዛሉ።`,
      cancelBtn: 'ተው',
      confirmDeleteBtn: 'አዎ አጥፋ',
      deletingBtn: 'በማጥፋት ላይ...',
      deletedMsg: 'ፈተናው ከካታሎጉ ተሰርዟል።',
      editExamTitle: 'ፈተና እና ጥያቄዎችን አስተካክል',
      saveExamBtn: 'ለውጦችን አስቀምጥ',
      savingExamBtn: 'በማስቀመጥ ላይ...',
      savedExamMsg: 'ፈተናው እና ጥያቄዎቹ በተሳካ ሁኔታ ተዘምነዋል።',
      yearFieldLabel: 'ዓመት (ዓ.ም.)',
      importTitle: 'ጥያቄዎችን በጅምላ መጫን (Excel / CSV / JSON)',
      importDesc:
        'የ.xlsx፣ .xls፣ .csv ወይም .json ፋይል ይጫኑ ወይም ከታች ይለጥፉ፤ ከመጫንዎ በፊት አረጋግጠው ይመልከቱ።',
      importTargetLabel: 'መዳረሻ',
      importTargetExisting: 'ወደ ነባር ፈተና ጨምር',
      importTargetNew: 'አዲስ ፈተና ፍጠር',
      selectExamLabel: 'የሚጨመርበት ፈተና',
      uploadFileLabel: 'ፋይል ይምረጡ (.xlsx, .csv, .json)',
      uploadHint:
        'ዓምዶች፦ question, optionA, optionB, optionC, optionD, correct (A–D), explanation, imageUrl (አማራጭ)',
      pasteLabel: 'ወይም የCSV / JSON ጽሑፍ ይለጥፉ',
      pastePlaceholder:
        'question,optionA,optionB,optionC,optionD,correct,explanation\n"2 + 2 ስንት ነው?",2,3,4,5,C,"መሠረታዊ መደመር።"',
      parsePasteBtn: 'አረጋግጥ እና አሳይ',
      downloadCsvTemplate: 'ናሙና CSV',
      downloadJsonTemplate: 'ናሙና JSON',
      downloadXlsxTemplate: 'ናሙና Excel',
      previewTitle: (count) => `ለመጫን ዝግጁ (${count})`,
      errorsTitle: (count) => `ስህተት የተገኘባቸው ረድፎች (${count})`,
      rowLabel: 'ረድፍ',
      choiceCountLabel: 'ምርጫዎች',
      correctAnswerLabel: 'ትክክል',
      importSubmitBtn: (count) => `${count} ጥያቄዎችን ጫን`,
      importingBtn: 'በመጫን ላይ...',
      importSuccessExisting: (count, title) => `${count} ጥያቄዎች ወደ "${title}" ተጨምረዋል።`,
      importSuccessNew: (count, title) => `"${title}" ከ${count} ጥያቄዎች ጋር ተፈጥሯል።`,
      kpiStudents: 'የተመዘገቡ ተማሪዎች',
      kpiSubmissions: 'የተላኩ ሙከራዎች',
      kpiAvgScore: 'አጠቃላይ አማካይ',
      kpiPassRate: 'የማለፊያ መጠን (≥50%)',
      examPerfTitle: 'በየፈተናው ያለ አፈጻጸም',
      studentPerfTitle: 'የተማሪዎች አፈጻጸም',
      recentSubTitle: 'የቅርብ ጊዜ መልሶች',
      colStudent: 'ተማሪ',
      colGrade: 'ክፍል',
      colBestScore: 'ከፍተኛ',
      colWeakSubjects: 'ትኩረት የሚሹ',
      colLastActivity: 'የመጨረሻ እንቅስቃሴ',
      colScore: 'ውጤት',
      colStatus: 'ሁኔታ',
      noStudentsYet: 'ገና የተመዘገቡ ተማሪዎች የሉም።',
      noSubmissionsYet: 'ገና የተላኩ ፈተናዎች የሉም።',
      noneLabel: 'የለም',
      loadingAdmin: 'የአድሚን ፓናል መረጃዎች በመጫን ላይ...',
    },
    pwa: {
      installBtn: 'አፑን ጫን',
      installTitle: 'EthioExamን ስልክዎ ላይ እንደ አፕ ይጫኑ',
      installDesc: 'ያለ ኢንተርኔትም በፍጥነት ለመለማመድ አፑን ወደ ስልክዎ መነሻ ስክሪን ያክሉ።',
      installIosBtn: 'ስልክ ላይ ጫን',
      iosModalTitle: 'በiPhone / iPad ላይ መጫን',
      iosStep1: 'በSafari ላይ የShare ምልክቱን ይጫኑ።',
      iosStep2: 'ወደ ታች ዝቅ ብለው "Add to Home Screen" የሚለውን ይምረጡ።',
      iosStep3: '"Add" የሚለውን በመጫን እንደ አፕ ይጠቀሙ።',
      guideBtn: 'አፑን ጫን',
      guideModalTitle: 'EthioExamን በመሣሪያዎ ላይ ይጫኑ',
      guideAndroid: 'Android (Chrome)፦ የብራውዘሩን ሜኑ (⋮) ከፍተው "Install app" ወይም "Add to Home screen" ይምረጡ።',
      guideIos: 'iPhone / iPad (Safari)፦ Share የሚለውን ተጭነው "Add to Home Screen" ይምረጡ።',
      guideDesktop: 'ኮምፒውተር (Chrome / Edge)፦ በአድራሻ አሞሌው ላይ ያለውን የመጫኛ ምልክት ይጫኑ።',
      closeBtn: 'ዝጋ',
      offlineBanner: 'ያለ ኢንተርኔት ሁነታ — ያስቀመጡት ፈተናዎች ይሰራሉ።',
      saveOfflineBtn: 'ለኦፍላይን አስቀምጥ',
      savingOffline: 'በማስቀመጥ ላይ...',
      savedOfflineBadge: 'ለኦፍላይን ተቀምጧል',
      practiceOfflineBtn: 'ኦፍላይን ተለማመድ',
      removeOfflineBtn: 'አስወግድ',
      offlineSectionTitle: 'ለኦፍላይን የተቀመጡ ፈተናዎች',
      offlineSectionBody: 'እነዚህ ፈተናዎች ስልክዎ ላይ ተቀምጠዋል፤ ያለ ኢንተርኔት ይሰራሉ።',
      offlineCount: (n) => `${n} ተቀምጧል`,
      offlineSaveError: 'ፈተናውን ለኦፍላይን ማስቀመጥ አልተቻለም። እባክዎ ኢንተርኔትዎን ያረጋግጡ።',
      offlineHistoryTitle: 'የኦፍላይን ውጤት ታሪክ',
      offlineHistoryEmpty: 'ውጤቱን ለማየት እና በPDF ለማውረድ የኦፍላይን ፈተና ይለማመዱ።',
      openOfflineResult: 'ውጤት እና PDF',
      offlineRunnerBanner: 'የኦፍላይን ልምምድ — ውጤቱ በቀጥታ በመሣሪያዎ ላይ ይታረማል።',
    },
    study: {
      eyebrow: 'ትኩረት ያለው ክለሳ',
      pageTitleWrong: 'የተሳሳቱ ጥያቄዎች ክለሳ',
      pageTitleBookmarks: 'Bookmark የተደረጉ ጥያቄዎች',
      pageSubtitleWrong:
        'በቅርብ ጊዜ ፈተናዎችዎ ላይ የተሳሳቱትን ጥያቄዎች ብቻ በፈጣን ማብራሪያ እንደገና ይለማመዱ።',
      pageSubtitleBookmarks:
        'ከፈተና ቀን በፊት በቀላሉ ለመከለስ ያስቀመጧቸው ጥያቄዎች ከቀመሮችና ዲያግራሞች ጋር።',
      tabWrong: 'የተሳሳቱ ጥያቄዎች',
      tabBookmarks: 'Bookmarks',
      backToDashboard: 'ወደ ዳሽቦርድ ተመለስ',
      loading: 'የክለሳ ጥያቄዎች በመጫን ላይ ናቸው...',
      emptyWrongTitle: 'እንደገና የሚሠራ የተሳሳተ ጥያቄ የለም',
      emptyWrongBody:
        'በቅርብ ጊዜ በጨረሷቸው ፈተናዎች ውስጥ ሁሉንም ጥያቄዎች በትክክል መልሰዋል ወይም ገና ፈተና አላጠናቀቁም።',
      emptyBookmarksTitle: 'ገና Bookmark የተደረገ ጥያቄ የለም',
      emptyBookmarksBody:
        'በፈተና ወይም በውጤት ግምገማ ወቅት ከባድ ጥያቄዎችን ለማስቀመጥ "Bookmark" የሚለውን ይጫኑ።',
      browseExamsBtn: 'ፈተናዎችን እይ',
      streakCardTitle: 'የጥናት ተከታታይነት እና ዕለታዊ ዒላማ',
      streakDays: (n) => `${n} ቀን`,
      longestStreak: (n) => `ረጅሙ፦ ${n} ቀን`,
      studiedToday: 'ዛሬ ተለማምደዋል',
      notStudiedToday: 'ተከታታይነትዎን ለመጠበቅ ዛሬ ይለማመዱ',
      dailyGoalTitle: 'ዕለታዊ የጥያቄ ዒላማ',
      dailyGoalProgress: (done, target) => `ዛሬ ${done} / ${target} ጥያቄዎች`,
      dailyGoalMet: 'የዛሬ ዒላማዎ ተሳክቷል',
      dailyGoalLabel: 'ዒላማ፦',
      goalPerDay: (n) => `${n} / ቀን`,
      retryWrongTitle: 'የተሳሳቱ ጥያቄዎች ክለሳ',
      retryWrongBody: (n) =>
        n > 0
          ? `ከቅርብ ፈተናዎችዎ እንደገና ለመከለስ ${n} ጥያቄዎች አሉ።`
          : 'በጣም ጥሩ — የሚከለስ የተሳሳተ ጥያቄ የለም።',
      retryWrongBtn: 'ክለሳ ጀምር',
      bookmarksTitle: 'Bookmark የተደረጉ ጥያቄዎች',
      bookmarksBody: (n) =>
        n > 0
          ? `ለፈጣን ክለሳ ${n} የተቀመጡ ጥያቄዎች አሉ።`
          : 'አስቸጋሪ ጥያቄዎችን በፈተና ወይም ግምገማ ወቅት Bookmark በማድረግ እዚህ ያስቀምጡ።',
      bookmarksBtn: 'Bookmarks ክፈት',
      bookmarkBtn: 'Bookmark',
      bookmarkedBtn: 'ተቀምጧል',
      checkAnswerBtn: 'መልስ አረጋግጥ',
      tryAgainBtn: 'እንደገና ሞክር',
      correctFeedback: 'ትክክል! በጣም ጥሩ።',
      incorrectFeedback: 'ትክክል አይደለም — ከታች ያለውን ማብራሪያ ይመልከቱ።',
      previousAttemptWrong: 'በፊት የተሳሳቱት መልስ',
      explanationLabel: 'ማብራሪያ',
      removeBookmarkBtn: 'Bookmark አስወግድ',
      practiceCounter: (c, t) => `${c} ከ ${t}`,
      diagramZoomHint: 'ዲያግራሙን ለማጉላት ይጫኑ',
      closeDiagram: 'ዲያግራም ዝጋ',
      adminDiagramLabel: 'የዲያግራም / ምስል URL (አማራጭ)',
      adminDiagramPlaceholder: '/diagrams/parallel-resistors.svg ወይም https://...',
      adminMathPreview: 'የቀመር ቅድመ-ዕይታ',
      adminMathHint: 'በ$...$ ወይም $$...$$ የLaTeX ቀመሮችን መጻፍ ይቻላል።',
      guestTitle: 'የክለሳ መሣሪያዎችን ለመጠቀም ይግቡ',
      guestBody:
        'የተሳሳቱ ጥያቄዎችን እንደገና ለመለማመድ፣ Bookmark ለማስቀመጥ እና ዕለታዊ የጥናት ተከታታይነትዎን ለመከታተል ይግቡ።',
      signInBtn: 'ግባ',
      summaryCorrect: (correct, checked) => `ከ${checked} የተረጋገጡ ${correct} ትክክል`,
    },
    customQuiz: {
      eyebrow: 'ልዩ የልምምድ ፈተና መፍጠሪያ',
      title: 'የራስዎን የልምምድ ፈተና ይፍጠሩ',
      subtitle:
        'የፈለጉትን ክፍል፣ ትምህርቶች እና ዓመታት (2014–2017 ዓ.ም.) በማጣመር በፈጣን ማብራሪያ ወይም በቆጣሪ ሰዓት ይለማመዱ።',
      openBtn: 'ልዩ ፈተና ፍጠር',
      gradeLabel: 'የፈተና ክፍል',
      subjectsLabel: 'ትምህርቶች',
      selectAll: 'ሁሉንም ምረጥ',
      clearAll: 'አጽዳ',
      allSubjectsHint: 'ምንም ካልመረጡ የዚህ ክፍል ሁሉም ትምህርቶች ይካተታሉ።',
      yearsLabel: 'የፈተና ዓመታት (ዓ.ም.)',
      allYearsHint: 'ምንም ካልመረጡ ሁሉም ዓመታት ይካተታሉ።',
      countLabel: 'የጥያቄ ብዛት',
      modeLabel: 'የልምምድ ዓይነት',
      modePracticeTitle: 'ፈጣን ግብረመልስ ልምምድ',
      modePracticeDesc: 'እያንዳንዱን መልስ ወዲያውኑ ከማብራሪያና ቀመር ጋር ያረጋግጡ።',
      modeTimedTitle: 'በሰዓት የተገደበ አጭር ፈተና',
      modeTimedDesc: 'ቆጣሪ ሰዓት፣ የጥያቄ መዘዋወሪያ እና በPDF የሚታተም ውጤት።',
      availableCount: (n) => `${n} ተዛማጅ ጥያቄዎች ይገኛሉ`,
      noMatchError: 'ከእነዚህ ምርጫዎች ጋር የሚዛመድ ጥያቄ አልተገኘም። ተጨማሪ ትምህርቶችን ወይም ዓመታትን ይምረጡ።',
      startBtn: 'ልዩ ፈተና ጀምር',
      buildingBtn: 'በማዘጋጀት ላይ...',
      signInNotice: 'ልዩ ፈተና ለመፍጠር እና የዕለት ጥናት ተከታታይነትዎን ለማስቀመጥ በመለያዎ ይግቡ።',
      practiceHeader: 'ልዩ የልምምድ ጥያቄዎች',
      timedHeader: 'በሰዓት የተገደበ ልዩ ፈተና',
      newQuizBtn: 'ሌላ ፈተና ፍጠር',
      submitTimedBtn: 'ጨርስና አርም',
      activitySavedMsg: (n) => `${n} ጥያቄዎች ወደ የጥናት ተከታታይነትዎ እና ዕለታዊ ዒላማዎ ተመዝግበዋል።`,
      finishPracticeBtn: 'እድገትን ወደ Streak መዝግብ',
      mixedSubjectsLabel: 'ድብልቅ ትምህርቶች',
      customReportTitle: (g) => `የ${g}ኛ ክፍል ልዩ የልምምድ ፈተና`,
      questionsUnit: 'ጥያቄዎች',
      minutesEst: (m) => `~${m} ደቂቃ ቆጣሪ`,
    },
    analytics: {
      sectionTitle: 'የእድገትና የፈተና ትንተና',
      sectionSubtitle: 'የውጤት ለውጥዎን እና በየፈተና ዓመቱ ያለዎትን ትክክለኛነት በግራፍ ይከታተሉ።',
      trendTitle: 'የቅርብ ጊዜ የውጤት ለውጥ',
      trendSubtitle: 'የተጠናቀቁ የልምምድ ፈተናዎች በጊዜ ቅደም ተከተል',
      trendNeedMore: 'የውጤት ለውጥ ግራፉን ለማየት ቢያንስ 2 ፈተናዎችን ያጠናቅቁ።',
      deltaUp: (d) => `ከመጀመሪያው +${d.toFixed(1)}% እድገት`,
      deltaDown: (d) => `ከመጀመሪያው ${d.toFixed(1)}% ለውጥ`,
      deltaFlat: 'ከመጀመሪያው የተረጋጋ ውጤት',
      yearTitle: 'በፈተና ዓመት (ዓ.ም.) አማካይ ውጤት',
      yearSubtitle: 'በየፈተና ዓመቱ የተመዘገበ አማካይ ትክክለኛነት',
      yearEmpty: 'ገና የተጠናቀቀ ፈተና የለም።',
      yearBest: (score) => `ከፍተኛ ${score}%`,
      yearAttempts: (n) => `${n} ሙከራ${n === 1 ? '' : 'ዎች'}`,
      weakSpotBadge: 'ትኩረት የሚፈልግ',
      practiceWeakBtn: 'ይህን ትምህርት ተለማመድ',
      practiceSubjectBtn: 'ተለማመድ',
      weakGapLabel: (gap) => `ከ70% ዒላማ በ${gap}% ዝቅተኛ`,
    },
    formulas: {
      openBtn: 'ቀመሮች እና ፍላሽካርዶች',
      cardTitle: 'የቀመር ማስታወሻና ፍላሽካርዶች',
      cardBody: '24 ዋና ዋና የሂሳብ፣ ፊዚክስ እና ኬሚስትሪ ቀመሮችን በፍላሽካርድ ይከልሱ።',
      eyebrow: 'የሳይንስና ሂሳብ መከለሻ',
      title: 'የቀመር ማስታወሻና ፍላሽካርዶች',
      subtitle:
        'የ8ኛ እና 12ኛ ክፍል ዋና ዋና የሂሳብ፣ ፊዚክስ እና ኬሚስትሪ ቀመሮችን ይፈልጉ፣ ለህትመት (PDF) ያዘጋጁ ወይም በፍላሽካርድ ይከልሱ።',
      tabSheet: 'የቀመር ሰንጠረዥ',
      tabFlashcards: 'ፍላሽካርዶች',
      allSubjects: 'ሁሉም ትምህርቶች',
      allGrades: 'ሁሉም ክፍሎች',
      searchPlaceholder: 'ቀመር ወይም ርዕስ ይፈልጉ...',
      bookmarkedOnly: 'የተቀመጡት ብቻ',
      printSheetBtn: 'ሰንጠረዥ አትም',
      emptyTitle: 'ተዛማጅ ቀመር አልተገኘም',
      emptyBody: 'የፍለጋ ቃሉን ያጽዱ ወይም ሌላ ትምህርትና ክፍል ይምረጡ።',
      resetFiltersBtn: 'ማጣሪያዎችን ዳግም ጀምር',
      masteryLabel: (known, total) => `ከ${total} ${known} ያወቁት`,
      reviewCountLabel: (n) => `${n} የሚከለሱ`,
      tapToReveal: 'ቀመሩን ለማየት ይጫኑ ወይም Space ይንኩ',
      tapToHide: 'ጥያቄውን ለማየት ይጫኑ ወይም Space ይንኩ',
      frontLabel: 'የማስታወሻ ጥያቄ',
      backLabel: 'ቀመርና ዋና ማስታወሻ',
      variablesLabel: 'ተለዋዋጮችና ማብራሪያ',
      examTipLabel: 'የፈተና ምክር',
      prevBtn: 'ቀዳሚ',
      nextBtn: 'ቀጣይ',
      shuffleBtn: 'በውዝ (Shuffle)',
      reviewAgainBtn: 'ዳግም ልየው',
      knowItBtn: 'አውቀዋለሁ',
      knownBadge: 'የታወቀ',
      reviewBadge: 'ክለሳ ያስፈልጋል',
      cardCounter: (idx, total) => `ካርድ ${idx} ከ ${total}`,
      keyboardHint: 'አቋራጮች፦ ለመገልበጥ Space · ለመዘዋወር የቀስት ቁልፎች',
      guestSyncNote: 'የቀመር Bookmark እና የፍላሽካርድ እድገትዎን ለማስቀመጥ በመለያዎ ይግቡ።',
      bookmarkBtn: 'Bookmark',
      bookmarkedBtn: 'ተቀምጧል',
    },
    gradeWord: (g) => `${g}ኛ ክፍል`,
  },
};

export function translateSubjectName(name: string, lang: Language): string {
  return TRANSLATIONS[lang].subjectNames[name] ?? name;
}

export function translateSubjectDescription(
  name: string,
  fallback: string,
  lang: Language,
): string {
  return TRANSLATIONS[lang].subjectDescriptions[name] ?? fallback;
}

export function toggleLanguage(current: Language): Language {
  return current === 'en' ? 'am' : 'en';
}

export function getTranslatedScoreBand(
  score: number,
  lang: Language,
): string {
  const t = TRANSLATIONS[lang].result;
  if (score >= 75) return t.standingStrong;
  if (score >= 50) return t.standingDeveloping;
  return t.standingNeedsReview;
}
