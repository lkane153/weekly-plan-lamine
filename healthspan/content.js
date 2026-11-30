// All user-facing text, English and French.
window.T = {
  en: {
    appName: 'Healthspan',
    tabToday: 'Today', tabFood: 'Food', tabWhy: 'Why', tabProgress: 'Progress',
    back: 'Back', save: 'Save', next: 'Next', cancel: 'Cancel', close: 'Close', edit: 'Edit',
    introBtnNext: 'Next', introBtnStart: 'Set up my plan',
    setupTitle: 'Your plan', setupSub: 'About 2 minutes. You can change everything later in Settings.',
    burstsTitle: 'Your 3 bursts · 3 minutes each',
    vigorousBox: '<strong>Vigorous = the talk test.</strong> You can only say a few words before you need a breath. What counts as vigorous depends on your fitness: for a beginner, a fast walk uphill can be enough.',
    burst: 'Burst', time: 'Time', exercise: 'Exercise', lowImpact: 'Low impact', highImpact: 'High impact',
    jointHint: 'Joint pain? Pick low impact.',
    foodSetupTitle: 'Your food', weight: 'Body weight', proteinTarget: 'Your protein target: {g} g a day (1.2 g per kg)',
    dietQ: 'Anything you don\'t eat?', dietHint: 'The food guide and daily check only show foods that fit. Allergies: check with your doctor too.',
    heartOptTitle: 'Optional: heart program (5–6 h a week)',
    heartOptBody: 'A 2-year program that made sedentary 50-year-olds\' hearts look about 20 years younger. Built up over 6 months. Switch it on any time.',
    on: 'On', off: 'Off', startPlan: 'Start my plan', saveChanges: 'Save changes',
    todayVigorous: 'Vigorous: you can only say a few words before you need a breath.',
    burstsToday: 'Your bursts · 3 min each, vigorous', ofBursts: '{n}/3 bursts',
    done: 'Done', whyWorks: 'why this works',
    sheetTalkQ: 'Could you talk during it?', talk0: 'Easily', talk1: 'A few words at a time', talk2: 'No, too out of breath',
    talkNote0: 'That was moderate. Go a little harder next time: vigorous is where the big benefit is.',
    talkNote1: 'That is vigorous: the effort the research counts.',
    talkNote2: 'Very hard. Fine for 3 minutes; ease off if you feel dizzy or unwell.',
    lastTime: 'Last time: {v}.', optionalCount: 'Optional, but it shows your progress.',
    saveBack: 'Save and back to today', savedBursts: 'Saved. {n} of 3 bursts done today.', fullDay: ' Full day!',
    sweetTip: 'Had something sweet? Do a burst straight after. Working muscles take up the sugar right away instead of storing it.',
    yFood: 'Yesterday\'s food · about 30 s', foodGuideLink: 'food guide', recLegend: '= the recommended answer',
    plants: 'PLANTS AND GRAINS', fv: 'Fruit and vegetables', handful: 'a handful ≈ 80 g', greensQ: 'Of which leafy greens?', yes: 'Yes', no: 'No',
    grains: 'Whole grains (dry weight)', none: 'None', aim: 'aim: {v}',
    protein: 'PROTEIN', proteinOf: '{g} g of your {t} g', proteinHint: 'Tap + for each portion you ate. Each portion adds the protein shown.',
    portionLine: '1 portion = {p} → {g} g protein',
    cooked: 'MAINLY COOKED WITH', fat0: 'Olive / plant oil', fat1: 'Butter / ghee', fat2: 'Deep-fried', aimPlantOil: 'plant oil',
    limitQ: 'LIMIT · TAP ANY YOU HAD', aimNone: 'none', bad_sugar: 'Sugary drink or juice', bad_proc: 'Processed meat', bad_upf: 'Packaged snack, fast or fried food', bad_alc: 'Alcohol',
    supps: 'SUPPLEMENTS TAKEN', aimDaily: 'daily', mv: 'Multivitamin', o3: 'Omega-3',
    saveYesterday: 'Save yesterday', foodSaved: 'Yesterday saved · food score {s} · protein {p} g', editYesterday: 'Edit',
    heartToday: 'Heart program today', heartRest: 'Rest day from the heart program. Your bursts still count.', logSession: 'Log session', openTimer: 'Start 4×4 timer',
    settings: 'Settings',
    foodTitle: 'Food guide', foodIntro: 'Eat whole foods, avoid ultra-processed ones. Any food in a group counts.', showingFor: 'Showing foods for: {d}', noRestrictions: 'no restrictions',
    targets: 'YOUR TARGETS', eatMore: 'EAT MORE · RECOMMENDED', protTable: 'PROTEIN IN COMMON FOODS', protTableIntro: 'Target: 1.2 g per kg of body weight a day. For you: {t} g.',
    protSource: 'Grams of protein per 100 g of food as eaten. Source: USDA FoodData Central. Values vary by cut and recipe.',
    limitTitle: 'LIMIT OR AVOID', gapsTitle: 'FILL THE GAPS', plateTitle: 'BALANCED PLATE', plateIntro: 'Share of your daily energy, for all adults:',
    carb: 'Carbohydrate', fat: 'Fat', prot: 'Protein',
    plateFats: 'Within fat: saturated under 10% and trans fat under 1% of energy. Free sugars under 10%, ideally under 5% (about 25 g a day on 2,000 kcal).',
    plateYou: 'What changes with you: protein scales with your weight; total energy depends on age, sex, size and activity. This app does not count calories.',
    plateSrc: 'Sources: National Academies (Acceptable Macronutrient Distribution Ranges); WHO healthy diet fact sheet.',
    disclaimer: 'Wellness guidance, not medical advice. Check with your doctor if you have a condition, take medication, or before starting the heart program.',
    whyTitle: 'Why it works', whySub: 'The science behind every step', sci: 'THE SCIENCE', means: 'WHAT IT MEANS', todo: 'WHAT TO DO',
    progTitle: 'Your progress', weekAuto: 'LAST 7 DAYS', effortTitle: 'EFFORT · WEEKLY', resultsTitle: 'RESULTS · BODY CHECK EVERY 4 WEEKS',
    burstsDone: 'Bursts done', vigShare: 'Vigorous share', foodScore: 'Food score', proteinAvg: 'Protein, daily average', suppDays: 'Supplement days',
    burstsNote: 'From your Done taps. Goal: 21 a week (about 63 minutes).', vigNote: 'Bursts where you could only say a few words or none.',
    foodNote: 'Average of your daily food check (0–100).', protNote: 'Against your target of {t} g a day.', suppNote: 'Days with a multivitamin.',
    noData: 'No data yet. It fills in as you use the app.',
    weekSummary: '{b} of 21 bursts, {v} vigorous. Food score {f}. Protein {p} g a day on average. Multivitamin {m} of 7 days.',
    bodyDue: 'Body check due', bodyDueIn: 'Body check in {d} days', bodyStart: 'Start · 3 min', bodyNow: 'Start now',
    bcTitle: 'Body check', bcSub: 'Every 4 weeks · about 3 minutes (+ optional walk)',
    bc5: 'OPTIONAL', bc1: 'STAIR TEST', bc1Body: 'Climb 2 flights of stairs at your burst pace. At the top, rate how out of breath you are.', bc1Scale: '1 = barely, 10 = can\'t speak at all', bc1Lower: 'Lower over time means your fitness is improving.',
    bc2: 'CHAIR STAND, 30 SECONDS', bc2Body: 'Sit in the middle of a firm chair without armrests, feet flat, arms crossed on your chest. Stand up fully and sit back down as many times as you can in 30 seconds.', bc2Higher: 'Higher over time means stronger legs.', stands: 'stands', startTimer: 'Start 30 s timer',
    bc3: 'RESTING PULSE', bc3Body: 'Sit quietly for 5 minutes, ideally in the morning. Put two fingers on the inside of your wrist below the thumb. Count the beats for 30 seconds.', beatsIn30: 'beats in 30 s = {b} per minute', bc3Lower: 'Lower over time usually means a fitter heart.',
    bc4: 'OPTIONAL', walkTest: '1.6 km brisk walk', walkBody: 'On a flat route you can repeat (about 1.6 km / 1 mile), walk as fast as you can. Enter your time.', minSec: 'min : sec', o3Lab: 'Omega-3 index from a lab test', skip: 'Skip',
    bcResults: 'RESULTS', firstCheck: 'First check: this is your baseline.', better: 'better', seeProgress: 'See my progress',
    bcSrc: 'Chair stand: CDC STEADI protocol. Walk: Rockport one-mile walk test (Kline et al., 1987).',
    colBreath: 'Stair breathlessness (1–10)', colChair: 'Chair stands in 30 s', colPulse: 'Resting pulse', colWalk: '1.6 km walk', colO3: 'Omega-3 index',
    heartTitle: 'Heart program', heartIntro: 'From Dr Ben Levine\'s 2-year trial: sedentary 45–64-year-olds trained progressively; their hearts became bigger and more flexible, like hearts about 20 years younger. Your 3 daily bursts continue.',
    heartOffBody: 'The heart program is off. Switch it on in Settings when you are ready.', phase: 'Stage {n} of 4', buildUp: 'THE BUILD-UP', thisWeek: 'THIS WEEK',
    minWeek: '{d} / {t} min this week', unlockRule: 'The next stage unlocks when you have done at least 80% of sessions for 2 weeks in a row, and the stage\'s minimum weeks have passed.',
    weekBars: 'Minutes per week vs target', sessionDone: 'Done', sessionLog: 'Log',
    logTitle: 'Log session', effort: 'How hard was it? (1–10)', minutes: 'Minutes', km: 'Distance (km)', rounds: 'Hard rounds completed (of 4)', circuits: 'Circuits completed',
    timerTitle: '4×4 intervals', hard: 'HARD', easy: 'EASY', warm: 'WARM-UP', cool: 'COOL-DOWN', round: 'Round {r} of 4', timerHint: 'Hard: near your limit, a word or two at most. Easy: keep moving gently. The study used heart-rate monitors; the app uses the talk test, so no gear needed.', start: 'Start', pause: 'Pause', resume: 'Resume', finish: 'Finish and log',
    setLang: 'Language', calTitle: 'Reminders', calBody: 'Prefer your calendar? Add your 3 burst times and the 4-weekly body check to it instead. Re-add after changing times.', calBtn: 'Add to my calendar',
    dataTitle: 'Your data', dataBody: 'Everything stays on this phone. Export a backup file now and then.', exportBtn: 'Export backup', importBtn: 'Import backup', resetBtn: 'Erase all data', resetConfirm: 'Erase all your data on this phone? This cannot be undone.',
    imported: 'Backup imported.', installTitle: 'Install on your phone', installBody: 'iPhone: in Safari tap Share, then Add to Home Screen. Android: in Chrome (not Incognito) tap ⋮, then Add to Home screen, then Install.',
    calEvent: 'Burst {n}: {ex} (3 min)', calDesc: 'Vigorous: only a few words before you need a breath. Open Healthspan and tap Done.',
    kmOpt: 'Distance, if you know it (km)', noGear: 'No watch or app? Minutes and effort are enough.',
    backToToday: 'Back to today', continueSetup: 'Continue to my plan', whyLink: 'Why it works: the science behind each step',
    bcPromptTitle: 'Your 4-week body check is due', bcPromptFirst: 'Do your first body check: it sets your starting point. About 3 minutes.', bcPromptBody: 'About 3 minutes. It shows whether your bursts are paying off.',
    bcNextOn: 'Next body check: {date}', calCheck: 'Healthspan body check (3 min)',
    scoreOf: '{s} / 100', scoreTitle: 'How your food score works', scoreExplain: '100 = every part met. Fruit and vegetables count 20 points; the other 8 parts count 10 each. The parts follow the healthy-eating index (AHEI-2010) this program is built on. It is an estimate from your ticks, not a lab measure.',
    scoreMissing: 'To get closer to 100:', scoreAllMet: 'Every part met. That is the pattern linked to the longest healthy lives.', showBreakdown: 'See the breakdown', hideBreakdown: 'Hide the breakdown',
    tabMe: 'Profile', editProfile: 'Edit my profile and plan', whyProgram: 'WHY THIS PROGRAM', targetsVs: 'YOUR TARGETS · LAST 7 DAYS', perDay: 'day', perWeek: 'week', targetWord: 'target', targetsNote: 'Targets update when you change your profile or log a body check. Green = on target.',
    waistHowTitle: 'How to measure your waist with a string', youTitle: 'About you', sex: 'Sex', female: 'Female', male: 'Male', age: 'Age', height: 'Height', waist: 'Waist (optional)',
    waistHow: 'No tape measure? Use a string. Find the bottom of your ribs and the top of your hips; wrap the string around your waist midway between them (just above the belly button), breathe out normally, mark it, then measure the string against a ruler or your height marked on a wall.',
    lowerBmi: 'Use lower BMI thresholds', lowerBmiHint: 'NICE recommends lower BMI thresholds (23 and 27.5) for people of African, African-Caribbean, Asian or Middle Eastern family background, as health risks start at a lower BMI.',
    goal: 'Your weight goal', goalKeep: 'Keep my weight', goalLose: 'Lose weight', goalGain: 'Gain weight', targetW: 'Target weight', healthyRange: 'A healthy weight for your height: {a}–{b} kg (BMI {lo}–{hi}).',
    targetLow: 'This target is below a healthy weight for your height. Please check it with your doctor.',
    numbersTitle: 'YOUR NUMBERS', bmiLine: 'BMI {v}: {band}', whtrLine: 'Waist-to-height {v}: {band}', noWaist: 'Add your waist to see your waist-to-height ratio.',
    bmiUnder: 'below a healthy weight', bmiHealthy: 'healthy range', bmiOver: 'above a healthy weight', bmiObese: 'well above a healthy weight',
    whtrLow: 'low', whtrHealthy: 'healthy (no increased risk)', whtrInc: 'increased health risk', whtrHigh: 'high health risk',
    numbersSrc: 'Waist-to-height bands: NICE (healthy 0.4–0.49, increased 0.5–0.59, high 0.6+). BMI bands: WHO, with NICE lower thresholds if selected.',
    protBasis: 'Protein is based on {w} kg{cap}.', protCap: ' (capped at the weight for BMI 30 for your height, a cap some obesity experts suggest; there is no full consensus)',
    focusLose: 'Your focus: a healthier waist and weight', focusLoseItems: ['Cut sugary drinks and juice first: the easiest big win.', 'Swap packaged and fried food for home-cooked whole foods.', 'Keep meals normal-sized and hit your protein target so you keep muscle.'],
    focusGain: 'Your focus: enough energy and protein', focusGainItems: ['Eat 3 meals and 1–2 snacks; add nuts, peanut butter, beans and olive oil.', 'Hit your protein target every day.', 'Keep your bursts: they build appetite and muscle, not just burn energy.'],
    focusDoc: 'Your numbers suggest checking in with your doctor, as NICE advises at this level.',
    focusNote: 'This app builds healthy habits. It does not count calories, so it is not a full weight-loss program.',
    weightTitle: 'WEIGHT AND WAIST', toGo: '{k} kg to your target', reached: 'Target reached', colWeight: 'Weight (kg)', colWhtr: 'Waist-to-height',
    bcBody: 'WEIGHT AND WAIST', bcBodyIntro: 'Weigh yourself (morning, before eating) and measure your waist with a string, as at setup.', weightKg: 'Weight (kg)', waistCm: 'Waist (cm)',
    completeProfile: 'Add your height, waist and goal so your targets fit you.', completeBtn: 'Complete my profile',
    chairNorm: 'Below average for your age and sex ({n} or fewer). That is linked to a higher risk of falls; keep up your squat and stair bursts.', chairNormOk: 'At or above average for your age and sex.',
    installTitle2: 'Install Healthspan on your phone', installAndroid: 'In Chrome (not an Incognito tab), tap ⋮ at the top right, then Add to Home screen, then Install (not Create shortcut).', installIos: 'In Safari, tap the Share button (square with an arrow), then Add to Home Screen.', installBtn: 'Install the app', later: 'Later', installWhy: 'It then opens like an app, works offline and keeps your data.',
    pushTitle: 'Turn on reminders', pushBody: 'Get a notification at each of your 3 burst times, and when your 4-week body check is due.', pushBtn: 'Turn on reminders',
    pushOn: 'Reminders are on.', pushTestSent: 'Test sent. It should arrive in a few seconds.', pushError: 'Could not turn on reminders. Check your connection and try again.',
    pushDenied: 'Notifications are blocked for this app. Allow them in your phone settings, then try again.', pushUnsupported: 'This browser cannot show notifications. Use the calendar reminders below.',
    pushIosInstall: 'On iPhone, reminders work once the app is on your Home Screen: Safari › Share › Add to Home Screen, then open it from there.',
    pushStatusOn: 'Reminders are on for this phone.', pushTestBtn: 'Send a test', pushOffBtn: 'Turn off',
    pushPrivacy: 'To send reminders, the server keeps only this phone\'s notification address, your 3 times, exercise names, language and time zone. No health data leaves your phone.',
    startBurstBtn: 'Start 3-minute timer', btGo: 'Go hard: only a few words, no full sentences.', btHalf: 'Halfway. Keep the pace.', btLast: 'Last seconds, push!', btDone: 'Done! Now log how it went.', btFinishBtn: 'I\'m done: log it',
    toastSaved: 'Saved.',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    sess: { base: 'Base pace', int: '4×4 intervals', rec: 'Easy recovery', long: 'Long session', str: 'Strength circuit' },
    sessHow: {
      base: 'Brisk walk, jog or cycle at a pace where you can talk in short sentences.',
      int: '5 min warm-up, then 4 rounds: 4 min hard (a word or two at most), 3 min easy. 5 min cool-down.',
      rec: 'Gentle walk or easy cycle. You should be able to chat comfortably.',
      long: 'An hour or more at an easy-to-steady pace: walk, jog, cycle, swim or dance.',
      str: 'Bodyweight circuit: 10 squats, 10 push-ups (wall or knees is fine), 10 lunges each leg, 30 s plank. Repeat 3 times.'
    }
  },
  fr: {
    appName: 'Healthspan',
    tabToday: 'Aujourd\'hui', tabFood: 'Repas', tabWhy: 'Pourquoi', tabProgress: 'Progrès',
    back: 'Retour', save: 'Enregistrer', next: 'Suivant', cancel: 'Annuler', close: 'Fermer', edit: 'Modifier',
    introBtnNext: 'Suivant', introBtnStart: 'Créer mon plan',
    setupTitle: 'Votre plan', setupSub: 'Environ 2 minutes. Tout reste modifiable dans les Réglages.',
    burstsTitle: 'Vos 3 efforts · 3 minutes chacun',
    vigorousBox: '<strong>Intense = le test de la parole.</strong> Vous ne pouvez dire que quelques mots avant de reprendre votre souffle. Cela dépend de votre forme : pour un débutant, une marche rapide en montée peut suffire.',
    burst: 'Effort', time: 'Heure', exercise: 'Exercice', lowImpact: 'Faible impact', highImpact: 'Fort impact',
    jointHint: 'Douleurs articulaires ? Choisissez « faible impact ».',
    foodSetupTitle: 'Votre alimentation', weight: 'Poids', proteinTarget: 'Votre objectif de protéines : {g} g par jour (1,2 g par kg)',
    dietQ: 'Des aliments que vous ne mangez pas ?', dietHint: 'Le guide et le suivi quotidien n\'affichent que les aliments qui vous conviennent. Allergies : parlez-en aussi à votre médecin.',
    heartOptTitle: 'Option : programme cœur (5 à 6 h par semaine)',
    heartOptBody: 'Un programme de 2 ans qui a rendu le cœur de quinquagénaires sédentaires semblable à celui de personnes d\'environ 20 ans de moins. Progression sur 6 mois. Activable à tout moment.',
    on: 'Oui', off: 'Non', startPlan: 'Commencer', saveChanges: 'Enregistrer',
    todayVigorous: 'Intense : vous ne pouvez dire que quelques mots avant de reprendre votre souffle.',
    burstsToday: 'Vos efforts · 3 min chacun, intenses', ofBursts: '{n}/3 efforts',
    done: 'Fait', whyWorks: 'pourquoi ça marche',
    sheetTalkQ: 'Pouviez-vous parler pendant l\'effort ?', talk0: 'Facilement', talk1: 'Quelques mots à la fois', talk2: 'Non, trop essoufflé',
    talkNote0: 'C\'était modéré. Forcez un peu plus la prochaine fois : le gros bénéfice vient de l\'effort intense.',
    talkNote1: 'C\'est intense : l\'effort que la recherche prend en compte.',
    talkNote2: 'Très dur. Ça va pour 3 minutes ; ralentissez si vous avez des vertiges ou un malaise.',
    lastTime: 'La dernière fois : {v}.', optionalCount: 'Facultatif, mais cela montre vos progrès.',
    saveBack: 'Enregistrer et revenir', savedBursts: 'Enregistré. {n} effort(s) sur 3 aujourd\'hui.', fullDay: ' Journée complète !',
    sweetTip: 'Vous avez mangé sucré ? Faites un effort juste après. Les muscles qui travaillent utilisent le sucre tout de suite au lieu de le stocker.',
    yFood: 'Alimentation d\'hier · environ 30 s', foodGuideLink: 'guide', recLegend: '= la réponse recommandée',
    plants: 'VÉGÉTAUX ET CÉRÉALES', fv: 'Fruits et légumes', handful: 'une poignée ≈ 80 g', greensQ: 'Dont légumes à feuilles vertes ?', yes: 'Oui', no: 'Non',
    grains: 'Céréales complètes (poids sec)', none: 'Aucune', aim: 'objectif : {v}',
    protein: 'PROTÉINES', proteinOf: '{g} g sur vos {t} g', proteinHint: 'Touchez + pour chaque portion mangée. Chaque portion ajoute les protéines indiquées.',
    portionLine: '1 portion = {p} → {g} g de protéines',
    cooked: 'CUISINÉ SURTOUT AVEC', fat0: 'Huile d\'olive / végétale', fat1: 'Beurre / ghee', fat2: 'Friture', aimPlantOil: 'huile végétale',
    limitQ: 'À LIMITER · TOUCHEZ CE QUE VOUS AVEZ PRIS', aimNone: 'aucun', bad_sugar: 'Boisson sucrée ou jus', bad_proc: 'Charcuterie', bad_upf: 'Snack industriel, fast-food ou friture', bad_alc: 'Alcool',
    supps: 'COMPLÉMENTS PRIS', aimDaily: 'chaque jour', mv: 'Multivitamine', o3: 'Oméga-3',
    saveYesterday: 'Enregistrer hier', foodSaved: 'Hier enregistré · score alimentaire {s} · protéines {p} g', editYesterday: 'Modifier',
    heartToday: 'Programme cœur aujourd\'hui', heartRest: 'Repos pour le programme cœur. Vos efforts du jour comptent toujours.', logSession: 'Noter la séance', openTimer: 'Lancer le minuteur 4×4',
    settings: 'Réglages',
    foodTitle: 'Guide alimentaire', foodIntro: 'Mangez des aliments bruts, évitez les produits ultra-transformés. Tout aliment d\'un groupe compte.', showingFor: 'Aliments affichés pour : {d}', noRestrictions: 'aucune restriction',
    targets: 'VOS OBJECTIFS', eatMore: 'À MANGER PLUS · RECOMMANDÉ', protTable: 'PROTÉINES DES ALIMENTS COURANTS', protTableIntro: 'Objectif : 1,2 g par kg de poids corporel par jour. Pour vous : {t} g.',
    protSource: 'Grammes de protéines pour 100 g d\'aliment tel que consommé. Source : USDA FoodData Central. Les valeurs varient selon le morceau et la recette.',
    limitTitle: 'À LIMITER OU ÉVITER', gapsTitle: 'COMBLER LES MANQUES', plateTitle: 'ASSIETTE ÉQUILIBRÉE', plateIntro: 'Part de votre énergie quotidienne, pour tous les adultes :',
    carb: 'Glucides', fat: 'Lipides', prot: 'Protéines',
    plateFats: 'Parmi les lipides : graisses saturées sous 10 % et graisses trans sous 1 % de l\'énergie. Sucres libres sous 10 %, idéalement sous 5 % (environ 25 g par jour pour 2 000 kcal).',
    plateYou: 'Ce qui dépend de vous : les protéines suivent votre poids ; l\'énergie totale dépend de l\'âge, du sexe, de la taille et de l\'activité. Cette appli ne compte pas les calories.',
    plateSrc: 'Sources : National Academies (Acceptable Macronutrient Distribution Ranges) ; OMS, fiche « Alimentation saine ».',
    disclaimer: 'Conseils de bien-être, pas un avis médical. Consultez votre médecin si vous avez une maladie, prenez un traitement, ou avant de commencer le programme cœur.',
    whyTitle: 'Pourquoi ça marche', whySub: 'La science derrière chaque étape', sci: 'LA SCIENCE', means: 'CE QUE ÇA VEUT DIRE', todo: 'CE QU\'IL FAUT FAIRE',
    progTitle: 'Vos progrès', weekAuto: '7 DERNIERS JOURS', effortTitle: 'EFFORT · PAR SEMAINE', resultsTitle: 'RÉSULTATS · BILAN TOUTES LES 4 SEMAINES',
    burstsDone: 'Efforts faits', vigShare: 'Part d\'efforts intenses', foodScore: 'Score alimentaire', proteinAvg: 'Protéines, moyenne par jour', suppDays: 'Jours avec complément',
    burstsNote: 'D\'après vos « Fait ». Objectif : 21 par semaine (environ 63 minutes).', vigNote: 'Efforts où vous ne pouviez dire que quelques mots, ou aucun.',
    foodNote: 'Moyenne de votre suivi alimentaire (0 à 100).', protNote: 'Par rapport à votre objectif de {t} g par jour.', suppNote: 'Jours avec une multivitamine.',
    noData: 'Pas encore de données. Elles s\'ajoutent au fil de l\'utilisation.',
    weekSummary: '{b} efforts sur 21, dont {v} intenses. Score alimentaire {f}. Protéines : {p} g par jour en moyenne. Multivitamine {m} jours sur 7.',
    bodyDue: 'Bilan à faire', bodyDueIn: 'Bilan dans {d} jours', bodyStart: 'Commencer · 3 min', bodyNow: 'Commencer',
    bcTitle: 'Bilan', bcSub: 'Toutes les 4 semaines · environ 3 minutes (+ marche facultative)',
    bc5: 'FACULTATIF', bc1: 'TEST DES ESCALIERS', bc1Body: 'Montez 2 étages au rythme de vos efforts. En haut, notez votre essoufflement.', bc1Scale: '1 = à peine, 10 = impossible de parler', bc1Lower: 'Une note qui baisse avec le temps = une meilleure forme.',
    bc2: 'LEVER DE CHAISE, 30 SECONDES', bc2Body: 'Asseyez-vous au milieu d\'une chaise stable sans accoudoirs, pieds à plat, bras croisés sur la poitrine. Levez-vous complètement et rasseyez-vous autant de fois que possible en 30 secondes.', bc2Higher: 'Un nombre qui monte avec le temps = des jambes plus fortes.', stands: 'levers', startTimer: 'Lancer le minuteur 30 s',
    bc3: 'POULS AU REPOS', bc3Body: 'Restez assis au calme 5 minutes, de préférence le matin. Posez deux doigts à l\'intérieur du poignet, sous le pouce. Comptez les battements pendant 30 secondes.', beatsIn30: 'battements en 30 s = {b} par minute', bc3Lower: 'Un pouls qui baisse avec le temps indique en général un cœur en meilleure forme.',
    bc4: 'FACULTATIF', walkTest: 'Marche rapide de 1,6 km', walkBody: 'Sur un parcours plat que vous pouvez refaire (environ 1,6 km), marchez le plus vite possible. Notez votre temps.', minSec: 'min : s', o3Lab: 'Index oméga-3 (analyse de laboratoire)', skip: 'Passer',
    bcResults: 'RÉSULTATS', firstCheck: 'Premier bilan : c\'est votre point de départ.', better: 'mieux', seeProgress: 'Voir mes progrès',
    bcSrc: 'Lever de chaise : protocole STEADI du CDC. Marche : test de marche Rockport (Kline et al., 1987).',
    colBreath: 'Essoufflement escaliers (1–10)', colChair: 'Levers de chaise en 30 s', colPulse: 'Pouls au repos', colWalk: 'Marche 1,6 km', colO3: 'Index oméga-3',
    heartTitle: 'Programme cœur', heartIntro: 'D\'après l\'essai de 2 ans du Dr Ben Levine : des personnes sédentaires de 45 à 64 ans se sont entraînées progressivement ; leur cœur est devenu plus gros et plus souple, comme celui de personnes d\'environ 20 ans de moins. Vos 3 efforts quotidiens continuent.',
    heartOffBody: 'Le programme cœur est désactivé. Activez-le dans les Réglages quand vous êtes prêt.', phase: 'Étape {n} sur 4', buildUp: 'LA PROGRESSION', thisWeek: 'CETTE SEMAINE',
    minWeek: '{d} / {t} min cette semaine', unlockRule: 'L\'étape suivante se débloque quand vous avez fait au moins 80 % des séances 2 semaines de suite, et que la durée minimale de l\'étape est passée.',
    weekBars: 'Minutes par semaine et objectif', sessionDone: 'Fait', sessionLog: 'Noter',
    logTitle: 'Noter la séance', effort: 'Difficulté ressentie (1–10)', minutes: 'Minutes', km: 'Distance (km)', rounds: 'Séries intenses terminées (sur 4)', circuits: 'Circuits terminés',
    timerTitle: 'Intervalles 4×4', hard: 'INTENSE', easy: 'FACILE', warm: 'ÉCHAUFFEMENT', cool: 'RETOUR AU CALME', round: 'Série {r} sur 4', timerHint: 'Intense : près de votre limite, un ou deux mots au plus. Facile : continuez à bouger doucement. L\'étude utilisait des cardiofréquencemètres ; l\'appli utilise le test de la parole, sans matériel.', start: 'Démarrer', pause: 'Pause', resume: 'Reprendre', finish: 'Terminer et noter',
    setLang: 'Langue', calTitle: 'Rappels', calBody: 'Vous préférez votre agenda ? Ajoutez-y vos 3 heures d\'effort et le bilan toutes les 4 semaines. Refaites-le si vous changez les heures.', calBtn: 'Ajouter à mon agenda',
    dataTitle: 'Vos données', dataBody: 'Tout reste sur ce téléphone. Exportez une sauvegarde de temps en temps.', exportBtn: 'Exporter une sauvegarde', importBtn: 'Importer une sauvegarde', resetBtn: 'Effacer toutes les données', resetConfirm: 'Effacer toutes vos données sur ce téléphone ? C\'est définitif.',
    imported: 'Sauvegarde importée.', installTitle: 'Installer sur votre téléphone', installBody: 'iPhone : dans Safari, touchez Partager puis « Sur l\'écran d\'accueil ». Android : dans Chrome (pas en navigation privée), touchez ⋮, puis « Ajouter à l\'écran d\'accueil », puis « Installer ».',
    calEvent: 'Effort {n} : {ex} (3 min)', calDesc: 'Intense : quelques mots seulement avant de reprendre son souffle. Ouvrez Healthspan et touchez Fait.',
    kmOpt: 'Distance, si vous la connaissez (km)', noGear: 'Pas de montre ni d\'appli ? Les minutes et la difficulté suffisent.',
    backToToday: 'Retour à aujourd\'hui', continueSetup: 'Continuer vers mon plan', whyLink: 'Pourquoi ça marche : la science derrière chaque étape',
    bcPromptTitle: 'Votre bilan des 4 semaines est à faire', bcPromptFirst: 'Faites votre premier bilan : c\'est votre point de départ. Environ 3 minutes.', bcPromptBody: 'Environ 3 minutes. Il montre si vos efforts portent leurs fruits.',
    bcNextOn: 'Prochain bilan : {date}', calCheck: 'Bilan Healthspan (3 min)',
    scoreOf: '{s} / 100', scoreTitle: 'Comment fonctionne votre score alimentaire', scoreExplain: '100 = tous les volets atteints. Les fruits et légumes comptent 20 points ; les 8 autres volets 10 chacun. Les volets suivent l\'indice d\'alimentation saine (AHEI-2010) sur lequel repose ce programme. C\'est une estimation d\'après vos réponses, pas une mesure de laboratoire.',
    scoreMissing: 'Pour vous rapprocher de 100 :', scoreAllMet: 'Tous les volets sont atteints. C\'est le mode alimentaire associé aux vies en bonne santé les plus longues.', showBreakdown: 'Voir le détail', hideBreakdown: 'Masquer le détail',
    tabMe: 'Profil', editProfile: 'Modifier mon profil et mon plan', whyProgram: 'POURQUOI CE PROGRAMME', targetsVs: 'VOS OBJECTIFS · 7 DERNIERS JOURS', perDay: 'jour', perWeek: 'semaine', targetWord: 'objectif', targetsNote: 'Les objectifs se mettent à jour quand vous modifiez votre profil ou faites un bilan. Vert = objectif atteint.',
    waistHowTitle: 'Mesurer son tour de taille avec une ficelle', youTitle: 'Vous', sex: 'Sexe', female: 'Femme', male: 'Homme', age: 'Âge', height: 'Taille', waist: 'Tour de taille (facultatif)',
    waistHow: 'Pas de mètre ruban ? Prenez une ficelle. Repérez le bas des côtes et le haut des hanches ; passez la ficelle autour de la taille à mi-chemin (juste au-dessus du nombril), expirez normalement, marquez-la, puis mesurez la ficelle avec une règle ou contre votre taille marquée au mur.',
    lowerBmi: 'Utiliser des seuils d\'IMC plus bas', lowerBmiHint: 'Le NICE recommande des seuils d\'IMC plus bas (23 et 27,5) pour les personnes d\'origine africaine, afro-caribéenne, asiatique ou du Moyen-Orient, car les risques apparaissent à un IMC plus bas.',
    goal: 'Votre objectif de poids', goalKeep: 'Garder mon poids', goalLose: 'Perdre du poids', goalGain: 'Prendre du poids', targetW: 'Poids visé', healthyRange: 'Un poids sain pour votre taille : {a}–{b} kg (IMC {lo}–{hi}).',
    targetLow: 'Cet objectif est sous le poids sain pour votre taille. Vérifiez-le avec votre médecin.',
    numbersTitle: 'VOS CHIFFRES', bmiLine: 'IMC {v} : {band}', whtrLine: 'Rapport taille/hauteur {v} : {band}', noWaist: 'Ajoutez votre tour de taille pour voir votre rapport tour de taille/taille.',
    bmiUnder: 'sous le poids sain', bmiHealthy: 'zone saine', bmiOver: 'au-dessus du poids sain', bmiObese: 'nettement au-dessus du poids sain',
    whtrLow: 'bas', whtrHealthy: 'sain (pas de risque accru)', whtrInc: 'risque accru pour la santé', whtrHigh: 'risque élevé pour la santé',
    numbersSrc: 'Seuils tour de taille/taille : NICE (sain 0,4–0,49, accru 0,5–0,59, élevé 0,6 et plus). Seuils d\'IMC : OMS, avec les seuils plus bas du NICE si choisis.',
    protBasis: 'Protéines calculées sur {w} kg{cap}.', protCap: ' (plafonné au poids correspondant à un IMC de 30 pour votre taille, un plafond proposé par certains spécialistes de l\'obésité ; il n\'y a pas de consensus complet)',
    focusLose: 'Votre priorité : une taille et un poids plus sains', focusLoseItems: ['Supprimez d\'abord les boissons sucrées et les jus : le gain le plus facile.', 'Remplacez l\'industriel et la friture par du fait-maison.', 'Gardez des repas de taille normale et atteignez votre objectif de protéines pour garder vos muscles.'],
    focusGain: 'Votre priorité : assez d\'énergie et de protéines', focusGainItems: ['3 repas et 1 à 2 collations ; ajoutez noix, beurre de cacahuète, légumineuses et huile d\'olive.', 'Atteignez votre objectif de protéines chaque jour.', 'Gardez vos efforts : ils stimulent l\'appétit et les muscles.'],
    focusDoc: 'Vos chiffres invitent à consulter votre médecin, comme le conseille le NICE à ce niveau.',
    focusNote: 'Cette appli installe de bonnes habitudes. Elle ne compte pas les calories : ce n\'est pas un programme complet de perte de poids.',
    weightTitle: 'POIDS ET TOUR DE TAILLE', toGo: 'encore {k} kg jusqu\'à votre objectif', reached: 'Objectif atteint', colWeight: 'Poids (kg)', colWhtr: 'Taille/hauteur',
    bcBody: 'POIDS ET TOUR DE TAILLE', bcBodyIntro: 'Pesez-vous (le matin, à jeun) et mesurez votre tour de taille avec une ficelle, comme lors de la configuration.', weightKg: 'Poids (kg)', waistCm: 'Tour de taille (cm)',
    completeProfile: 'Ajoutez votre taille, votre tour de taille et votre objectif pour des repères adaptés à vous.', completeBtn: 'Compléter mon profil',
    chairNorm: 'En dessous de la moyenne pour votre âge et votre sexe ({n} ou moins). C\'est associé à un risque de chute plus élevé ; continuez vos squats et escaliers.', chairNormOk: 'Dans la moyenne ou au-dessus pour votre âge et votre sexe.',
    installTitle2: 'Installez Healthspan sur votre téléphone', installAndroid: 'Dans Chrome (pas en navigation privée), touchez ⋮ en haut à droite, puis « Ajouter à l\'écran d\'accueil », puis « Installer » (pas « Créer un raccourci »).', installIos: 'Dans Safari, touchez le bouton Partager (carré avec une flèche), puis « Sur l\'écran d\'accueil ».', installBtn: 'Installer l\'appli', later: 'Plus tard', installWhy: 'Elle s\'ouvre alors comme une appli, fonctionne hors ligne et garde vos données.',
    pushTitle: 'Activer les rappels', pushBody: 'Recevez une notification à chacune de vos 3 heures d\'effort, et quand votre bilan des 4 semaines est à faire.', pushBtn: 'Activer les rappels',
    pushOn: 'Rappels activés.', pushTestSent: 'Test envoyé. Il devrait arriver dans quelques secondes.', pushError: 'Impossible d\'activer les rappels. Vérifiez votre connexion et réessayez.',
    pushDenied: 'Les notifications sont bloquées pour cette appli. Autorisez-les dans les réglages du téléphone, puis réessayez.', pushUnsupported: 'Ce navigateur ne peut pas afficher de notifications. Utilisez les rappels d\'agenda ci-dessous.',
    pushIosInstall: 'Sur iPhone, les rappels fonctionnent une fois l\'appli sur l\'écran d\'accueil : Safari › Partager › Sur l\'écran d\'accueil, puis ouvrez-la depuis là.',
    pushStatusOn: 'Rappels activés sur ce téléphone.', pushTestBtn: 'Envoyer un test', pushOffBtn: 'Désactiver',
    pushPrivacy: 'Pour envoyer les rappels, le serveur garde seulement l\'adresse de notification de ce téléphone, vos 3 heures, le nom des exercices, la langue et le fuseau horaire. Aucune donnée de santé ne quitte votre téléphone.',
    startBurstBtn: 'Lancer le minuteur de 3 minutes', btGo: 'À fond : quelques mots seulement, pas de phrases.', btHalf: 'À mi-chemin. Gardez le rythme.', btLast: 'Dernières secondes, allez !', btDone: 'Terminé ! Notez comment ça s\'est passé.', btFinishBtn: 'J\'ai fini : noter',
    toastSaved: 'Enregistré.',
    days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    sess: { base: 'Allure de base', int: 'Intervalles 4×4', rec: 'Récupération facile', long: 'Séance longue', str: 'Circuit renforcement' },
    sessHow: {
      base: 'Marche rapide, footing ou vélo à une allure où vous pouvez parler par phrases courtes.',
      int: '5 min d\'échauffement, puis 4 séries : 4 min intenses (un ou deux mots au plus), 3 min faciles. 5 min de retour au calme.',
      rec: 'Marche tranquille ou vélo facile. Vous devez pouvoir discuter sans gêne.',
      long: 'Une heure ou plus à allure facile à modérée : marche, footing, vélo, natation ou danse.',
      str: 'Circuit au poids du corps : 10 squats, 10 pompes (contre un mur ou sur les genoux, c\'est bien), 10 fentes par jambe, 30 s de gainage. 3 tours.'
    }
  }
};

window.INTRO = {
  en: [
    ['Healthspan, not just lifespan', 'The goal is to stay strong, independent and clear-minded for as many years as possible, free of heart disease, cancer and dementia. Heart disease is the number one killer, so most of this program protects your heart.'],
    ['9 minutes a day counts', 'People doing about 3 minutes of vigorous activity 3 times a day had around 40% lower risk of dying from cancer or any cause, and 50% lower from heart disease. One vigorous minute matched about 8 minutes of brisk walking for the heart.'],
    ['Food fills the gaps', 'Your body needs about 40 nutrients it cannot make. Eat whole foods, avoid ultra-processed ones, and fill gaps with a multivitamin and omega-3. Every rule in this app shows its reason.']
  ],
  fr: [
    ['Vivre en bonne santé, pas seulement longtemps', 'Le but : rester fort, autonome et lucide le plus d\'années possible, sans maladie cardiaque, cancer ni démence. Les maladies cardiovasculaires sont la première cause de décès : l\'essentiel de ce programme protège votre cœur.'],
    ['9 minutes par jour, ça compte', 'Les personnes qui faisaient environ 3 minutes d\'activité intense 3 fois par jour avaient un risque de décès par cancer ou toutes causes environ 40 % plus faible, et 50 % plus faible pour les maladies cardiaques. Une minute intense valait environ 8 minutes de marche rapide pour le cœur.'],
    ['L\'alimentation comble les manques', 'Votre corps a besoin d\'environ 40 nutriments qu\'il ne sait pas fabriquer. Mangez des aliments bruts, évitez l\'ultra-transformé, et comblez les manques avec une multivitamine et des oméga-3. Chaque règle de l\'appli explique pourquoi.']
  ]
};

// id, impact (low/high), unit key (null = no counter)
window.EX = [
  { id: 'stairs', impact: 'low', en: ['Fast stairs', 'Climb at a quick pace, one or two steps at a time, until you can only say a few words. Walk down slowly, repeat until 3 minutes are up.', 'Flights climbed', 'flights'], fr: ['Escaliers rapides', 'Montez à bon rythme, une ou deux marches à la fois, jusqu\'à ne pouvoir dire que quelques mots. Redescendez lentement et recommencez jusqu\'à 3 minutes.', 'Étages montés', 'étages'] },
  { id: 'uphill', impact: 'low', en: ['Uphill brisk walk', 'Walk up a slope or ramp as fast as you can, pumping your arms. Turn back at the top and repeat.', 'Times up the slope', 'climbs'], fr: ['Marche rapide en montée', 'Montez une pente ou une rampe le plus vite possible en balançant les bras. Faites demi-tour en haut et recommencez.', 'Montées', 'montées'] },
  { id: 'stepups', impact: 'low', en: ['Step-ups on a low step', 'Step up and down a low, stable step, fast, switching the leading leg every 10.', 'Step-ups', 'step-ups'], fr: ['Montées sur une marche', 'Montez et descendez d\'une marche basse et stable, vite, en changeant de jambe toutes les 10 fois.', 'Montées', 'montées'] },
  { id: 'squats', impact: 'low', en: ['Chair squats, fast', 'Sit down and stand up from a chair as fast as you safely can, arms forward. Keep going until 3 minutes are up.', 'Squats in 3 minutes', 'squats'], fr: ['Squats sur chaise, rapides', 'Asseyez-vous et relevez-vous d\'une chaise aussi vite que possible en sécurité, bras tendus devant. Continuez jusqu\'à 3 minutes.', 'Squats en 3 minutes', 'squats'] },
  { id: 'cycling', impact: 'low', en: ['Cycling hard', 'Ride hard, uphill or at a fast pace, until you can only say a few words.', 'Distance (km)', 'km'], fr: ['Vélo intense', 'Pédalez fort, en côte ou à vive allure, jusqu\'à ne pouvoir dire que quelques mots.', 'Distance (km)', 'km'] },
  { id: 'swim', impact: 'low', en: ['Swimming laps', 'Swim continuous lengths at a pace that leaves you breathless.', 'Lengths', 'lengths'], fr: ['Longueurs de piscine', 'Nagez des longueurs sans arrêt à un rythme qui vous essouffle.', 'Longueurs', 'longueurs'] },
  { id: 'jacks', impact: 'high', en: ['Jumping jacks', 'Jump feet apart while raising your arms overhead, then back. Keep a fast rhythm.', 'Jumps', 'jumps'], fr: ['Jumping jacks', 'Sautez en écartant les pieds et en levant les bras au-dessus de la tête, puis revenez. Gardez un rythme rapide.', 'Sauts', 'sauts'] },
  { id: 'knees', impact: 'high', en: ['High knees', 'Run on the spot, bringing your knees up to hip height and pumping your arms.', null, null], fr: ['Montées de genoux', 'Courez sur place en montant les genoux à hauteur des hanches, en balançant les bras.', null, null] },
  { id: 'burpees', impact: 'high', en: ['Burpees', 'Squat, hands to the floor, jump feet back, jump feet in, stand up and jump. Go at your own pace.', 'Burpees', 'burpees'], fr: ['Burpees', 'Accroupissez-vous, mains au sol, sautez pieds en arrière, ramenez-les, relevez-vous et sautez. À votre rythme.', 'Burpees', 'burpees'] },
  { id: 'rope', impact: 'high', en: ['Jump rope', 'Skip continuously; if you trip, restart straight away.', null, null], fr: ['Corde à sauter', 'Sautez sans arrêt ; si vous vous prenez les pieds, repartez tout de suite.', null, null] },
  { id: 'dance', impact: 'high', en: ['Vigorous dancing', 'Put on a fast song and dance hard enough that you can\'t sing along.', null, null], fr: ['Danse énergique', 'Mettez une chanson rapide et dansez assez fort pour ne plus pouvoir chanter.', null, null] }
];

window.DIETS = [
  { id: 'vegetarian', en: 'Vegetarian', fr: 'Végétarien' }, { id: 'vegan', en: 'Vegan', fr: 'Végan' },
  { id: 'pescatarian', en: 'Pescatarian', fr: 'Pescétarien' }, { id: 'nopork', en: 'No pork', fr: 'Sans porc' },
  { id: 'nodairy', en: 'No dairy', fr: 'Sans produits laitiers' }, { id: 'glutenfree', en: 'Gluten-free', fr: 'Sans gluten' },
  { id: 'fishallergy', en: 'Fish allergy', fr: 'Allergie au poisson' }, { id: 'nutallergy', en: 'Nut allergy', fr: 'Allergie aux fruits à coque' }
];

// Protein portions (USDA FoodData Central values per 100 g). excl = diets that hide it.
window.PROT = [
  { id: 'poultry', g: 31, excl: ['vegetarian', 'vegan', 'pescatarian'], en: ['Chicken / poultry', '100 g cooked'], fr: ['Poulet / volaille', '100 g cuit'] },
  { id: 'fish', g: 25, excl: ['vegetarian', 'vegan', 'fishallergy'], en: ['Fish', '100 g cooked'], fr: ['Poisson', '100 g cuit'] },
  { id: 'meat', g: 26, excl: ['vegetarian', 'vegan', 'pescatarian'], en: ['Red meat', '100 g cooked'], fr: ['Viande rouge', '100 g cuite'] },
  { id: 'eggs', g: 12, excl: ['vegan'], en: ['Eggs', '2 eggs'], fr: ['Œufs', '2 œufs'] },
  { id: 'beans', g: 18, excl: [], en: ['Beans, lentils, cowpeas', '200 g cooked'], fr: ['Haricots, lentilles, niébé', '200 g cuits'] },
  { id: 'nuts', g: 8, excl: ['nutallergy'], en: ['Peanuts or nuts', '30 g (small handful)'], fr: ['Arachides ou noix', '30 g (petite poignée)'] },
  { id: 'cheese', g: 8, excl: ['vegan', 'nodairy'], en: ['Cheese', '30 g'], fr: ['Fromage', '30 g'] },
  { id: 'yog', g: 5, excl: ['vegan', 'nodairy'], en: ['Yoghurt', '150 g'], fr: ['Yaourt', '150 g'] }
];

window.PROT_TABLE = [
  { excl: ['vegetarian', 'vegan', 'pescatarian'], en: 'Chicken breast, roasted', fr: 'Blanc de poulet rôti', g: '31 g' },
  { excl: ['vegetarian', 'vegan', 'pescatarian'], en: 'Beef, cooked', fr: 'Bœuf cuit', g: '26 g' },
  { excl: ['nutallergy'], en: 'Peanuts', fr: 'Arachides', g: '26 g' },
  { excl: ['vegan', 'nodairy'], en: 'Cheese, cheddar', fr: 'Fromage, cheddar', g: '25 g' },
  { excl: ['vegetarian', 'vegan', 'fishallergy'], en: 'Sardines, tinned', fr: 'Sardines en conserve', g: '25 g' },
  { excl: ['vegan'], en: 'Eggs, boiled', fr: 'Œufs durs', g: '13 g' },
  { excl: [], en: 'Lentils, cooked', fr: 'Lentilles cuites', g: '9 g' },
  { excl: [], en: 'Chickpeas, cooked', fr: 'Pois chiches cuits', g: '9 g' },
  { excl: ['vegan', 'nodairy'], en: 'Yoghurt, plain', fr: 'Yaourt nature', g: '3.5 g' }
];

window.TARGETS = {
  en: [['400 g', 'fruit and veg a day'], ['{p} g', 'protein a day (1.2 g × {w} kg)'], ['75–90 g', 'whole grains a day (women–men)'], ['{fish}', '{fishLabel}'], ['< 1,500 mg', 'sodium a day'], ['0', 'sugary drinks, processed meat']],
  fr: [['400 g', 'fruits et légumes par jour'], ['{p} g', 'protéines par jour (1,2 g × {w} kg)'], ['75–90 g', 'céréales complètes par jour (femmes–hommes)'], ['{fish}', '{fishLabel}'], ['< 1 500 mg', 'sodium par jour'], ['0', 'boissons sucrées, charcuterie']]
};

// Food guide. Optional excl/only (diet filters) and alt text for vegans/vegetarians.
window.MORE = [
  { en: ['Fruit and vegetables', '≈ 400 g a day', 'Fruit and vegetables together; a handful ≈ 80 g. Potatoes and cassava don\'t count.', 'Fibre feeds the gut; together they supply most of the ~40 nutrients your body cannot make.'],
    fr: ['Fruits et légumes', '≈ 400 g par jour', 'Fruits et légumes ensemble ; une poignée ≈ 80 g. Pommes de terre et manioc ne comptent pas.', 'Les fibres nourrissent l\'intestin ; ensemble, ils apportent l\'essentiel des ~40 nutriments que votre corps ne fabrique pas.'] },
  { en: ['Leafy greens', 'Most days', 'Any dark green leaf, raw or cooked; part of the 400 g', 'Magnesium (300+ processes incl. DNA repair; half of US adults fall short), vitamin K (blood, moves calcium to bone; 35% short) and lutein (eyes and brain).'],
    fr: ['Légumes à feuilles vertes', 'La plupart des jours', 'Toute feuille vert foncé, crue ou cuite ; inclus dans les 400 g', 'Magnésium (plus de 300 réactions, dont la réparation de l\'ADN ; la moitié des adultes américains en manquent), vitamine K (coagulation, calcium vers les os ; 35 % en manquent) et lutéine (yeux et cerveau).'] },
  { en: ['Beans, lentils, nuts', 'Most days', 'Lentils, cowpeas, chickpeas, peanuts, any nut or seed', 'Plant protein and fibre. A core part of the healthy-eating index this program is built on.'],
    fr: ['Légumineuses et noix', 'La plupart des jours', 'Lentilles, niébé, pois chiches, arachides, toute noix ou graine', 'Protéines végétales et fibres. Un pilier de l\'indice d\'alimentation saine sur lequel repose ce programme.'] },
  { excl: ['vegetarian', 'vegan', 'fishallergy'], en: ['Fatty fish', '200–300 g a week', 'Over 2 meals; any low-mercury oily fish, fresh or tinned', 'EPA and DHA keep cell membranes in the heart and brain flexible. An omega-3 index of 8%+ went with about 60% lower dementia risk than 4%.'],
    fr: ['Poissons gras', '200–300 g par semaine', 'En 2 repas ; tout poisson gras pauvre en mercure, frais ou en conserve', 'L\'EPA et le DHA gardent souples les membranes des cellules du cœur et du cerveau. Un index oméga-3 de 8 % ou plus allait avec un risque de démence environ 60 % plus faible qu\'à 4 %.'] },
  { only: ['vegetarian', 'vegan', 'fishallergy'], en: ['Algae oil (omega-3)', '1.6–2 g EPA+DHA a day', 'Instead of fish. Flax and chia (ALA) do not do the same job.', 'Fish get their omega-3 from algae; algae oil goes to the source.'],
    fr: ['Huile d\'algue (oméga-3)', '1,6–2 g d\'EPA+DHA par jour', 'À la place du poisson. Le lin et le chia (ALA) n\'ont pas le même effet.', 'Les poissons tirent leurs oméga-3 des algues ; l\'huile d\'algue va à la source.'] },
  { en: ['Whole grains', '75 g women · 90 g men', 'Dry weight, per day. Oats, millet, brown rice, quinoa, whole-grain bread', 'Part of the eating pattern linked to up to 15 more years of life expectancy.'],
    fr: ['Céréales complètes', '75 g femmes · 90 g hommes', 'Poids sec, par jour. Avoine, mil, riz complet, quinoa, pain complet', 'Fait partie du mode alimentaire associé à jusqu\'à 15 ans d\'espérance de vie en plus.'],
    gf: { en: 'Gluten-free: millet, brown rice, quinoa, buckwheat, certified gluten-free oats', fr: 'Sans gluten : mil, riz complet, quinoa, sarrasin, avoine certifiée sans gluten' } },
  { en: ['Protein, mixed sources', '1.2 g per kg a day', 'See the table below for grams per food', 'Keeps muscle as you age.'],
    fr: ['Protéines, sources variées', '1,2 g par kg par jour', 'Voir le tableau ci-dessous, en grammes par aliment', 'Préserve les muscles avec l\'âge.'] },
  { en: ['Olive or avocado oil', 'For cooking', 'Extra virgin olive oil keeps its polyphenols when heated', 'Shown to improve HDL function in trials.'],
    fr: ['Huile d\'olive ou d\'avocat', 'Pour cuisiner', 'L\'huile d\'olive vierge extra garde ses polyphénols à la cuisson', 'Améliore le fonctionnement du « bon » cholestérol (HDL) dans des essais.'] }
];

window.LESS = [
  { en: ['Ultra-processed food, added sugar', 'As little as possible', 'Drives gut inflammation that spreads through the body. Whole fruit is fine; juice and syrup hit blood sugar hard.'], fr: ['Ultra-transformé, sucres ajoutés', 'Le moins possible', 'Provoque une inflammation de l\'intestin qui se diffuse dans le corps. Les fruits entiers, oui ; jus et sirops font grimper la glycémie.'] },
  { en: ['Sugary drinks, fruit juice', 'None', 'On the healthy-eating index\'s avoid list. Juice loses the fibre that slows sugar.'], fr: ['Boissons sucrées, jus de fruits', 'Aucun', 'Sur la liste à éviter de l\'indice d\'alimentation saine. Le jus perd les fibres qui ralentissent le sucre.'] },
  { excl: ['vegetarian', 'vegan', 'pescatarian'], en: ['Processed meat', 'None', 'On the healthy-eating index\'s avoid list.'], fr: ['Charcuterie', 'Aucune', 'Sur la liste à éviter de l\'indice d\'alimentation saine.'] },
  { excl: ['vegetarian', 'vegan', 'pescatarian'], en: ['Red meat', '≤ 340–510 g a week', 'Saturated fat is what raises the cholesterol your body makes, more than eggs do.'], fr: ['Viande rouge', '≤ 340–510 g par semaine', 'Ce sont les graisses saturées qui font monter le cholestérol fabriqué par le corps, plus que les œufs.'] },
  { en: ['Butter, ghee, fried food', 'Prefer plant oils', 'Cheese keeps its food matrix and is kinder to the heart than butter. Deep-fried and packaged foods can carry trans fat.'], fr: ['Beurre, ghee, friture', 'Préférez les huiles végétales', 'Le fromage garde sa matrice alimentaire et ménage mieux le cœur que le beurre. Fritures et produits industriels peuvent contenir des graisses trans.'] },
  { en: ['Sodium', '< 1,500 mg a day', 'About 3.8 g of salt. WHO\'s outer limit is 5 g of salt. Most comes from packaged and restaurant food, stock cubes and sauces.'], fr: ['Sodium', '< 1 500 mg par jour', 'Environ 3,8 g de sel. La limite maximale de l\'OMS est de 5 g de sel. L\'essentiel vient des produits industriels, des restaurants, des bouillons cubes et des sauces.'] },
  { en: ['Alcohol', '< 1 drink a day', '≈ 330 ml beer or 150 ml wine. Part of the same long-life pattern.'], fr: ['Alcool', '< 1 verre par jour', '≈ 330 ml de bière ou 150 ml de vin. Fait partie du même mode de vie associé à une vie plus longue.'] },
  { en: ['Very large meals, big predatory fish', 'Avoid', 'Huge meals trigger inflammation (the after-meal slump). Fish like swordfish carry mercury.'], fr: ['Repas très copieux, gros poissons prédateurs', 'À éviter', 'Les très gros repas déclenchent une inflammation (le coup de fatigue d\'après repas). Des poissons comme l\'espadon contiennent du mercure.'] }
];

window.GAPS = {
  en: [['Multivitamin, daily.', 'In the COSMOS trials (adults 65+), 3 years of a standard multivitamin slowed brain ageing by about 2 years. No effect on heart events or cancer.'], ['Omega-3, if you eat little fish.', '1.6–2 g EPA+DHA a day for a couple of months to reach an omega-3 index of 8%. Triglyceride form absorbs best. Vegetarians and vegans: algae oil, not flax.']],
  fr: [['Multivitamine, chaque jour.', 'Dans les essais COSMOS (adultes de 65 ans et plus), 3 ans de multivitamine standard ont ralenti le vieillissement cérébral d\'environ 2 ans. Aucun effet sur les accidents cardiaques ni le cancer.'], ['Oméga-3, si vous mangez peu de poisson.', '1,6 à 2 g d\'EPA+DHA par jour pendant quelques mois pour atteindre un index oméga-3 de 8 %. La forme triglycéride s\'absorbe le mieux. Végétariens et végans : huile d\'algue, pas de lin.']]
};

// Why cards: [title, science, means, todo]
window.WHY = {
  en: [
    ['Fatty acids (omega-3)', 'There are three omega-3s. EPA and DHA, from fish and algae, are built into every cell membrane and keep the heart, blood vessels and brain flexible. ALA, from chia, flax and walnuts, does not do the same job.', 'Plant omega-3 is not a substitute for fish omega-3.', 'Eat 200–300 g of fatty fish a week. If you don\'t, take fish oil, or algae oil if you are vegetarian or vegan.'],
    ['Healthspan', 'Lifespan is how many years you live. Healthspan is how many of those years you stay strong, independent and free of heart disease, cancer and dementia. Heart disease is the number one killer in most developed countries.', 'The aim is more good years, and protecting your heart matters most. Done well, you also tend to live a little longer.', 'Follow the three parts of this app: move every day, eat whole foods, fill the gaps.'],
    ['The best exercise', 'Wrist-sensor studies following thousands of people for about 7 years: 1 minute of vigorous activity matched about 8 minutes of brisk walking for heart deaths, and about 10 for type 2 diabetes. 3 minutes of vigorous activity 3 times a day went with about 40% lower cancer and all-cause death and 50% lower heart death.', 'Short, hard effort is worth far more per minute than long, easy walking. You don\'t need a gym, just intensity.', 'Do your 3 bursts of 3 minutes at vigorous effort: you can only say a few words before needing a breath (the talk test). Low-impact options count: fast stairs, uphill walking, step-ups, cycling, swimming. Want more? Switch on the heart program.'],
    ['Inflammation', 'Exercise causes a small, controlled dose of inflammation. The body responds with a stronger anti-inflammatory reaction, which is how it adapts. Taking anti-inflammatory painkillers before exercise may blunt that.', 'A bit of soreness is part of getting fitter. Exercise itself is one of the strongest anti-inflammatories.', 'Start at your level. If stairs leave you breathless, that is your burst, and it gets easier each time. Ask a doctor before using painkillers around exercise, or if pain persists.'],
    ['Food fads', 'Food always causes some inflammation after eating, and very large meals cause the most. That is the sleepy feeling after a big meal. Ultra-processed food, high in fat and added sugar, causes more than whole food.', 'No fad diet beats a simple pattern: whole foods, normal-sized meals.', 'Follow the food guide and avoid oversized meals.'],
    ['Sugar', 'Working muscles take sugar out of the blood straight away. Sugar eaten while sitting still is more likely to be stored.', 'Sugar is not poison, but timing and amount matter.', 'Keep added sugar low and skip sugary drinks. If you have something sweet, do a burst right after.'],
    ['No genius foods', 'Your body needs about 40 essential vitamins, minerals, fatty acids and amino acids that it cannot make. They run everything from heartbeat to brain signals.', 'No single superfood covers them. Variety does.', 'Eat across the food guide every day, and take a multivitamin to fill the gaps.'],
    ['Magnesium', 'Magnesium sits at the centre of chlorophyll, which is why green leaves are rich in it. It is needed for more than 300 processes, including making energy and repairing DNA. About half of US adults don\'t get enough.', 'Few greens usually means too little magnesium, and DNA damage repaired less well over decades.', 'Eat leafy greens most days.'],
    ['Vitamin K', 'Vitamin K1 from leafy greens helps blood clot and moves calcium out of the bloodstream into bones. About 35% of people don\'t get enough. Greens also contain lutein, which protects the eyes and builds up in the brain.', 'Low vitamin K is a problem for heart and blood-vessel health.', 'Same as magnesium: leafy greens most days cover it.'],
    ['Cholesterol', 'Cholesterol from food, such as eggs, barely changes your blood levels. Saturated fat does, because the body uses it to make cholesterol. Food matrix matters too: cheese is better for the heart than butter, and whole fruit is better than juice.', 'Eggs are fine. Watch saturated fat, especially from processed sources.', 'Keep red meat to 340–510 g a week, prefer cheese to butter, cook with olive oil, and eat fruit whole.'],
    ['Food for your brain', 'People with an omega-3 index of 8% or more had about 60% lower risk of dementia and Alzheimer\'s than those at 4%. In the COSMOS trials, adults 65+ who took a standard multivitamin for 3 years had brains that aged about 2 years more slowly.', 'Two easy habits protect the brain: enough omega-3, and a daily multivitamin.', 'Get omega-3 from 200–300 g of fatty fish a week, or 1.6–2 g of EPA+DHA a day from fish or algae oil. Ask your doctor for an omega-3 index test, target 8%+. Take a multivitamin every day.'],
    ['Diet myths, quick answers', 'Keto can lower weight and blood sugar, but in some people it raises LDL and triglycerides, and few can keep it up. Raw-meat diets miss nutrients like magnesium. Paleo mostly means avoiding ultra-processed food. Protein needs are about 1.2 g per kg a day.', 'No popular diet beats the basic pattern in this app.', 'Stick to the food guide. If you try keto anyway, have your blood fats checked before and during.'],
    ['Balanced plate', 'Protein: about 1.2 g per kg of body weight a day. For the rest, the US National Academies set ranges for all adults: 45–65% of energy from carbohydrate, 20–35% from fat, 10–35% from protein. WHO adds: saturated fat under 10%, trans fat under 1%, free sugars under 10% (ideally 5%), salt under 5 g a day.', 'Most whole-food diets fall inside these ranges without counting. Fat quality and sugar matter more than exact percentages.', 'Hit your protein target, cook with plant oils, keep added sugar low, and follow the food guide. No calorie counting needed.']
  ],
  fr: [
    ['Acides gras (oméga-3)', 'Il existe trois oméga-3. L\'EPA et le DHA, issus du poisson et des algues, font partie de chaque membrane cellulaire et gardent souples le cœur, les vaisseaux et le cerveau. L\'ALA, du chia, du lin et des noix, n\'a pas le même effet.', 'Les oméga-3 végétaux ne remplacent pas ceux du poisson.', 'Mangez 200 à 300 g de poisson gras par semaine. Sinon, prenez de l\'huile de poisson, ou d\'algue si vous êtes végétarien ou végan.'],
    ['Durée de vie en bonne santé', 'La durée de vie, c\'est le nombre d\'années vécues. La durée de vie en bonne santé, c\'est le nombre de ces années où l\'on reste fort, autonome et sans maladie cardiaque, cancer ni démence. Les maladies cardiovasculaires sont la première cause de décès dans la plupart des pays développés.', 'Le but : plus de bonnes années, et protéger son cœur compte le plus. Bien fait, on vit aussi souvent un peu plus longtemps.', 'Suivez les trois volets de l\'appli : bouger chaque jour, manger des aliments bruts, combler les manques.'],
    ['Le meilleur exercice', 'Études avec capteurs au poignet sur des milliers de personnes pendant environ 7 ans : 1 minute d\'activité intense valait environ 8 minutes de marche rapide pour les décès cardiaques, et environ 10 pour le diabète de type 2. 3 minutes d\'activité intense 3 fois par jour allaient avec environ 40 % de décès en moins par cancer et toutes causes, et 50 % de moins pour le cœur.', 'Un effort court et intense vaut bien plus, minute pour minute, qu\'une longue marche tranquille. Pas besoin de salle de sport, juste d\'intensité.', 'Faites vos 3 efforts de 3 minutes à intensité élevée : vous ne pouvez dire que quelques mots avant de reprendre votre souffle (le test de la parole). Les options à faible impact comptent : escaliers rapides, marche en montée, montées sur marche, vélo, natation. Envie d\'aller plus loin ? Activez le programme cœur.'],
    ['Inflammation', 'L\'exercice provoque une petite dose d\'inflammation contrôlée. Le corps répond par une réaction anti-inflammatoire plus forte : c\'est ainsi qu\'il s\'adapte. Prendre des anti-inflammatoires avant l\'exercice peut atténuer cet effet.', 'Un peu de courbatures fait partie du progrès. L\'exercice est lui-même l\'un des meilleurs anti-inflammatoires.', 'Commencez à votre niveau. Si les escaliers vous essoufflent, c\'est votre effort, et ce sera plus facile à chaque fois. Demandez à un médecin avant de prendre des antidouleurs autour de l\'exercice, ou si la douleur persiste.'],
    ['Les modes alimentaires', 'Manger provoque toujours un peu d\'inflammation, surtout les très gros repas : c\'est la somnolence après un repas copieux. L\'ultra-transformé, riche en gras et en sucres ajoutés, en provoque plus que les aliments bruts.', 'Aucun régime à la mode ne bat un principe simple : des aliments bruts, des repas de taille normale.', 'Suivez le guide alimentaire et évitez les repas trop copieux.'],
    ['Le sucre', 'Les muscles qui travaillent retirent le sucre du sang immédiatement. Le sucre mangé en restant assis a plus de chances d\'être stocké.', 'Le sucre n\'est pas un poison, mais le moment et la quantité comptent.', 'Limitez les sucres ajoutés et évitez les boissons sucrées. Si vous mangez sucré, faites un effort juste après.'],
    ['Pas d\'aliment miracle', 'Votre corps a besoin d\'environ 40 vitamines, minéraux, acides gras et acides aminés essentiels qu\'il ne fabrique pas. Ils font tout fonctionner, du battement du cœur aux signaux du cerveau.', 'Aucun super-aliment ne les couvre tous. La variété, si.', 'Mangez de tout le guide chaque jour, et prenez une multivitamine pour combler les manques.'],
    ['Magnésium', 'Le magnésium est au centre de la chlorophylle : c\'est pourquoi les feuilles vertes en sont riches. Il intervient dans plus de 300 réactions, dont la production d\'énergie et la réparation de l\'ADN. Environ la moitié des adultes américains n\'en ont pas assez.', 'Peu de légumes verts signifie souvent trop peu de magnésium, et un ADN moins bien réparé au fil des décennies.', 'Mangez des légumes à feuilles vertes la plupart des jours.'],
    ['Vitamine K', 'La vitamine K1 des légumes verts aide le sang à coaguler et fait passer le calcium du sang vers les os. Environ 35 % des gens n\'en ont pas assez. Les légumes verts contiennent aussi de la lutéine, qui protège les yeux et s\'accumule dans le cerveau.', 'Un manque de vitamine K nuit au cœur et aux vaisseaux.', 'Comme pour le magnésium : des légumes verts la plupart des jours suffisent.'],
    ['Cholestérol', 'Le cholestérol des aliments, comme les œufs, change peu le taux sanguin. Les graisses saturées, si : le corps s\'en sert pour fabriquer du cholestérol. La matrice alimentaire compte aussi : le fromage vaut mieux que le beurre pour le cœur, et le fruit entier mieux que le jus.', 'Les œufs, c\'est bien. Surveillez les graisses saturées, surtout industrielles.', 'Limitez la viande rouge à 340–510 g par semaine, préférez le fromage au beurre, cuisinez à l\'huile d\'olive et mangez les fruits entiers.'],
    ['Nourrir son cerveau', 'Les personnes avec un index oméga-3 de 8 % ou plus avaient un risque de démence et d\'Alzheimer environ 60 % plus faible qu\'à 4 %. Dans les essais COSMOS, les plus de 65 ans qui prenaient une multivitamine standard pendant 3 ans avaient un cerveau qui vieillissait environ 2 ans moins vite.', 'Deux habitudes simples protègent le cerveau : assez d\'oméga-3, et une multivitamine chaque jour.', 'Oméga-3 : 200 à 300 g de poisson gras par semaine, ou 1,6 à 2 g d\'EPA+DHA par jour en huile de poisson ou d\'algue. Demandez à votre médecin un test d\'index oméga-3, objectif 8 % ou plus. Prenez une multivitamine chaque jour.'],
    ['Idées reçues, réponses rapides', 'Le régime cétogène peut faire baisser le poids et la glycémie, mais chez certains il fait monter le LDL et les triglycérides, et peu de gens le tiennent. Les régimes à viande crue manquent de nutriments comme le magnésium. Le « paléo » revient surtout à éviter l\'ultra-transformé. Besoin en protéines : environ 1,2 g par kg par jour.', 'Aucun régime populaire ne fait mieux que le principe de base de cette appli.', 'Tenez-vous au guide alimentaire. Si vous essayez quand même le cétogène, faites contrôler vos lipides sanguins avant et pendant.'],
    ['Assiette équilibrée', 'Protéines : environ 1,2 g par kg de poids par jour. Pour le reste, les National Academies américaines fixent des fourchettes pour tous les adultes : 45 à 65 % de l\'énergie en glucides, 20 à 35 % en lipides, 10 à 35 % en protéines. L\'OMS ajoute : graisses saturées sous 10 %, graisses trans sous 1 %, sucres libres sous 10 % (idéalement 5 %), sel sous 5 g par jour.', 'La plupart des alimentations à base d\'aliments bruts tombent dans ces fourchettes sans compter. La qualité des graisses et le sucre comptent plus que les pourcentages exacts.', 'Atteignez votre objectif de protéines, cuisinez à l\'huile végétale, limitez les sucres ajoutés et suivez le guide. Pas besoin de compter les calories.']
  ]
};

// Heart program stages (Howden, Levine et al., Circulation 2018). minWeeks before unlock.
window.STAGES = [
  { minWeeks: 8, week: [[['base', 30]], [['str', 30]], [['base', 30]], [], [['str', 30]], [['base', 30]], []], en: ['Months 1–2 · base', '3 × 30 min at base pace and 2 strength circuits a week. Builds your endurance base.'], fr: ['Mois 1–2 · base', '3 × 30 min à allure de base et 2 circuits de renforcement par semaine. Construit votre endurance de base.'] },
  { minWeeks: 12, week: [[['base', 30]], [['str', 30]], [['int', 40]], [['rec', 25]], [['str', 30]], [['base', 45]], []], en: ['Months 3–5 · first intervals', 'Norwegian 4×4 added once a week, always followed by an easy recovery day.'], fr: ['Mois 3–5 · premiers intervalles', 'Le 4×4 norvégien arrive une fois par semaine, toujours suivi d\'un jour de récupération facile.'] },
  { minWeeks: 20, week: [[['int', 40]], [['rec', 30], ['str', 30]], [['base', 45]], [['int', 40]], [['rec', 30], ['str', 30]], [['long', 75]], []], en: ['Months 6–10 · peak, about 5 h', '2 interval sessions, 1 long session of 60+ min, 1 base session, recovery days and 2 strength circuits a week.'], fr: ['Mois 6–10 · pic, environ 5 h', '2 séances d\'intervalles, 1 séance longue de 60 min ou plus, 1 séance de base, des jours de récupération et 2 circuits de renforcement par semaine.'] },
  { minWeeks: 0, week: [[['base', 45]], [['str', 30]], [['int', 40]], [['rec', 30]], [['str', 30]], [['long', 60]], []], en: ['Month 10 on · maintain', '1 interval session a week plus steady training. Retest with a body check, then keep going.'], fr: ['À partir du mois 10 · entretien', '1 séance d\'intervalles par semaine et un entraînement régulier. Refaites un bilan, puis continuez.'] }
];

// Food score parts: [label, max, tip when missed]
window.SCORE_PARTS = {
  en: { fv: ['Fruit and vegetables, 400 g+', 'Add fruit or vegetables until you reach about 400 g.'], grains: ['Whole grains, 75–90 g', 'Swap white rice, bread or pasta for whole grain: millet, brown rice, oats, whole-grain bread.'], legumes: ['Beans, lentils or nuts', 'Add a portion of beans, lentils, cowpeas, chickpeas or nuts.'], omega3: ['Fatty fish or omega-3 supplement', 'Have fatty fish, or take your omega-3 (fish or algae oil).'], fat: ['Cooking with plant oil', 'Cook with olive or another plant oil instead of butter, ghee or deep-frying.'], drinks: ['No sugary drinks or juice', 'Drink water, tea or coffee without sugar; eat fruit whole instead of juice.'], meat: ['Red meat ≤ 1 portion, no processed meat', 'Keep red meat to one portion and skip processed meat.'], upf: ['No packaged, fast or fried food (trans fat and salt)', 'Choose home-cooked whole foods over packaged snacks, fast food, fried food and processed meat: they carry most of the trans fat and salt.'], alc: ['Alcohol: none or 1 drink', 'Keep alcohol to one drink or less.'] },
  fr: { fv: ['Fruits et légumes, 400 g ou plus', 'Ajoutez des fruits ou légumes pour atteindre environ 400 g.'], grains: ['Céréales complètes, 75–90 g', 'Remplacez riz blanc, pain blanc ou pâtes par du complet : mil, riz complet, avoine, pain complet.'], legumes: ['Légumineuses ou noix', 'Ajoutez une portion de haricots, lentilles, niébé, pois chiches ou noix.'], omega3: ['Poisson gras ou complément d\'oméga-3', 'Mangez du poisson gras, ou prenez vos oméga-3 (huile de poisson ou d\'algue).'], fat: ['Cuisine à l\'huile végétale', 'Cuisinez à l\'huile d\'olive ou une autre huile végétale plutôt qu\'au beurre, au ghee ou en friture.'], drinks: ['Pas de boisson sucrée ni de jus', 'Buvez de l\'eau, du thé ou du café sans sucre ; mangez les fruits entiers plutôt qu\'en jus.'], meat: ['Viande rouge ≤ 1 portion, pas de charcuterie', 'Limitez la viande rouge à une portion et évitez la charcuterie.'], upf: ['Pas d\'industriel, de fast-food ni de friture (graisses trans et sel)', 'Préférez le fait-maison aux snacks industriels, au fast-food, aux fritures et à la charcuterie : ils apportent l\'essentiel des graisses trans et du sel.'], alc: ['Alcool : aucun ou 1 verre', 'Limitez l\'alcool à un verre ou moins.'] }
};

// CDC STEADI 30-s chair stand: below average if fewer than these (age band start, men, women)
window.CHAIR_NORMS = [[60, 14, 12], [65, 12, 11], [70, 12, 10], [75, 11, 10], [80, 10, 9], [85, 8, 8], [90, 7, 4]];
