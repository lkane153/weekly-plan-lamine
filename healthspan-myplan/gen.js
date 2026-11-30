/* Questionnaire + rule-based plan builder. Turns answers into a weekly plan using the exercise library (lib.js).
   Output has the same shape as Lamine's weekly plan so the same screens render it. */
(function () {
  'use strict';
  var W = window;

  // ---------- questionnaire (EN/FR) ----------
  // type: text | number | radio | checks | yn | scale | days
  W.Q = [
    { id: 'you', en: ['About you', 'The basics that set your training load.'], fr: ['Vous', 'Les bases pour régler la charge d\'entraînement.'], f: [
      { id: 'name', type: 'text', en: 'First name', fr: 'Prénom' },
      { id: 'age', type: 'number', unit: 'years', req: 1, en: 'Age', fr: 'Âge' },
      { id: 'sex', type: 'radio', req: 1, o: [['f', 'Female', 'Femme'], ['m', 'Male', 'Homme']], en: 'Sex', fr: 'Sexe' },
      { id: 'height', type: 'number', unit: 'cm', req: 1, en: 'Height', fr: 'Taille' },
      { id: 'weight', type: 'number', unit: 'kg', req: 1, en: 'Weight', fr: 'Poids' },
      { id: 'work', type: 'radio', o: [['desk', 'Desk most of the day', 'Assis la plupart du temps'], ['mixed', 'Mixed sitting and moving', 'Entre assis et en mouvement'], ['feet', 'On my feet most of the day', 'Debout la plupart du temps'], ['physical', 'Physical work', 'Travail physique']], en: 'Your working day', fr: 'Votre journée de travail' }] },
    { id: 'goals', en: ['Your goals', 'Most people want a mix: the plan balances them.'], fr: ['Vos objectifs', 'La plupart des gens veulent un mélange : le plan les équilibre.'], f: [
      { id: 'goals', type: 'checks', max: 3, ranked: 1, req: 1, h: ['Pick up to 3, in order of importance. The plan blends them.', 'Choisissez-en jusqu\'à 3, par ordre d\'importance. Le plan les combine.'], o: [['fat', 'Lose fat', 'Perdre du gras'], ['muscle', 'Build muscle', 'Prendre du muscle'], ['strength', 'Get stronger', 'Devenir plus fort'], ['posture', 'Fix posture and imbalances', 'Corriger posture et déséquilibres'], ['pain', 'Reduce pain', 'Réduire la douleur'], ['fitness', 'Improve fitness and stamina', 'Améliorer endurance et forme'], ['health', 'General health', 'Santé générale']], en: 'Your goals', fr: 'Vos objectifs' },
      { id: 'success', type: 'text', en: 'What would feel like success in 8 weeks?', fr: 'Qu\'est-ce qui serait une réussite dans 8 semaines ?', h: ['e.g. walk 30 minutes without back pain', 'ex. marcher 30 minutes sans mal de dos'] }] },
    { id: 'safety', en: ['Health check', 'A "yes" doesn\'t stop the plan: it keeps it gentle and means checking with a doctor first.'], fr: ['Bilan santé', 'Un « oui » n\'arrête pas le plan : il le garde doux et signifie consulter un médecin d\'abord.'], f: [
      { id: 'q1', type: 'yn', req: 1, en: 'Has a doctor said you have a heart condition, or should only do activity they recommend?', fr: 'Un médecin vous a-t-il dit que vous aviez un problème cardiaque, ou de ne faire que l\'activité qu\'il recommande ?' },
      { id: 'q2', type: 'yn', req: 1, en: 'Do you get chest pain during or after activity?', fr: 'Avez-vous des douleurs à la poitrine pendant ou après l\'effort ?' },
      { id: 'q3', type: 'yn', req: 1, en: 'Do you lose balance from dizziness, or have you fainted recently?', fr: 'Perdez-vous l\'équilibre à cause de vertiges, ou vous êtes-vous évanoui récemment ?' },
      { id: 'q4', type: 'yn', req: 1, en: 'Do you have a bone or joint problem that activity makes worse?', fr: 'Avez-vous un problème d\'os ou d\'articulation aggravé par l\'activité ?' },
      { id: 'q5', type: 'yn', req: 1, en: 'Do you take medication for blood pressure or a heart condition?', fr: 'Prenez-vous un traitement pour la tension ou le cœur ?' },
      { id: 'q6', type: 'yn', req: 1, en: 'Are you pregnant or within a year of giving birth?', fr: 'Êtes-vous enceinte ou avez-vous accouché il y a moins d\'un an ?' },
      { id: 'q7', type: 'yn', req: 1, en: 'Is there any other reason you shouldn\'t exercise?', fr: 'Y a-t-il une autre raison de ne pas faire d\'exercice ?' }] },
    { id: 'body', en: ['Pain and imbalances', 'This is how the plan corrects imbalances and builds back movements you avoid.'], fr: ['Douleurs et déséquilibres', 'C\'est ainsi que le plan corrige les déséquilibres et vous fait retrouver les mouvements que vous évitez.'], f: [
      { id: 'areas', type: 'checks', o: [['neck', 'Neck', 'Cou'], ['shoulder', 'Shoulder', 'Épaule'], ['upper', 'Upper back', 'Haut du dos'], ['lower', 'Lower back', 'Bas du dos'], ['hip', 'Hip', 'Hanche'], ['glute', 'Glute', 'Fessier'], ['knee', 'Knee', 'Genou'], ['ankle', 'Ankle', 'Cheville'], ['foot', 'Foot or arch', 'Pied ou voûte']], en: 'Where do you feel pain, tightness or weakness?', fr: 'Où ressentez-vous douleur, raideur ou faiblesse ?' },
      { id: 'side', type: 'radio', o: [['left', 'Left', 'Gauche'], ['right', 'Right', 'Droite'], ['none', 'No clear difference', 'Pas de différence nette']], en: 'Does one side feel weaker or different?', fr: 'Un côté est-il plus faible ou différent ?' },
      { id: 'pain', type: 'scale', en: 'Symptom intensity on a typical day (0 = none, 10 = worst)', fr: 'Intensité des symptômes un jour normal (0 = aucun, 10 = pire)' },
      { id: 'avoid', type: 'checks', o: [['squat', 'Squatting', 'S\'accroupir'], ['hinge', 'Bending and lifting', 'Se pencher et soulever'], ['overhead', 'Reaching overhead', 'Lever les bras au-dessus de la tête'], ['run', 'Running or jumping', 'Courir ou sauter'], ['single', 'Standing on one leg', 'Tenir sur une jambe'], ['rotate', 'Twisting', 'Tourner le buste']], en: 'Movements you avoid or find hard', fr: 'Mouvements que vous évitez ou trouvez difficiles', h: ['Each gets a step-by-step ladder back to the full movement.', 'Chacun reçoit une échelle progressive pour retrouver le mouvement complet.'] },
      { id: 'conf', type: 'scale', en: 'Confidence doing those movements (0 = none, 10 = full)', fr: 'Confiance pour ces mouvements (0 = aucune, 10 = totale)' }] },
    { id: 'history', en: ['Experience', 'So the plan starts at the right level.'], fr: ['Expérience', 'Pour que le plan commence au bon niveau.'], f: [
      { id: 'exp', type: 'radio', req: 1, o: [['new', 'New to training', 'Débutant'], ['back', 'Returning after a long break', 'Reprise après une longue pause'], ['lt1', 'Under 1 year', 'Moins d\'un an'], ['y13', '1–3 years', '1 à 3 ans'], ['y3', 'Over 3 years', 'Plus de 3 ans']], en: 'Training experience', fr: 'Expérience d\'entraînement' },
      { id: 'enjoy', type: 'checks', o: [['walk', 'Walking', 'Marche'], ['run', 'Running', 'Course'], ['bike', 'Cycling', 'Vélo'], ['swim', 'Swimming', 'Natation'], ['weights', 'Weights', 'Musculation'], ['yoga', 'Yoga or mobility', 'Yoga ou mobilité']], en: 'Activities you enjoy', fr: 'Activités que vous aimez' }] },
    { id: 'time', en: ['Time', 'The plan is built to fit this, not the other way round.'], fr: ['Temps', 'Le plan s\'adapte à votre emploi du temps, pas l\'inverse.'], f: [
      { id: 'days', type: 'days', req: 1, en: 'Days you can train', fr: 'Jours où vous pouvez vous entraîner' },
      { id: 'mins', type: 'number', unit: 'min', req: 1, en: 'Minutes for one training session', fr: 'Minutes pour une séance d\'entraînement', h0: ['This is extra time, on top of your 3 daily bursts (9 min) and your 10-minute corrective block, which fit around your day.', 'C\'est du temps en plus de vos 3 efforts quotidiens (9 min) et de votre bloc correctif de 10 minutes, qui s\'insèrent dans votre journée.'], h: ['Be honest: a plan you finish beats a longer one you skip.', 'Soyez honnête : un plan qu\'on termine vaut mieux qu\'un plan trop long qu\'on saute.'] },
      { id: 'blockTime', type: 'radio', o: [['07:00', 'Early morning', 'Tôt le matin'], ['09:00', 'Morning', 'Matin'], ['13:00', 'Midday', 'Midi'], ['18:30', 'Evening', 'Soir']], en: 'Best time for your 10-minute daily corrective block', fr: 'Meilleur moment pour votre bloc correctif quotidien de 10 minutes' }] },
    { id: 'kit', en: ['Where and with what', 'Every exercise uses only what you have.'], fr: ['Où et avec quoi', 'Chaque exercice n\'utilise que ce que vous avez.'], f: [
      { id: 'equip', type: 'checks', o: [['dumbbells', 'Dumbbells', 'Haltères'], ['barbell', 'Barbell and rack', 'Barre et rack'], ['bench', 'Bench or sturdy step', 'Banc ou marche solide'], ['cable', 'Cable machine', 'Poulie'], ['bands', 'Resistance bands', 'Élastiques'], ['pull-up bar', 'Pull-up bar', 'Barre de traction'], ['bike', 'Bike', 'Vélo'], ['foam roller', 'Foam roller', 'Rouleau de massage']], none: ['none', 'Nothing, bodyweight only', 'Rien, poids du corps seulement'], en: 'Equipment you have at home or where you train', fr: 'Matériel disponible chez vous ou là où vous vous entraînez', h: ['No equipment is fine: every session works with bodyweight, a wall, a chair and a door frame.', 'Sans matériel, c\'est possible : chaque séance fonctionne avec le poids du corps, un mur, une chaise et un cadre de porte.'] }] },
    { id: 'food', en: ['Food', 'Sets your food guide and daily check.'], fr: ['Alimentation', 'Règle votre guide et votre suivi alimentaires.'], f: [
      { id: 'diet', type: 'radio', req: 1, o: [['all', 'Eat everything', 'Je mange de tout'], ['vegetarian', 'Vegetarian', 'Végétarien'], ['vegan', 'Vegan', 'Végan'], ['pescatarian', 'Pescatarian', 'Pescétarien'], ['halal', 'Halal', 'Halal'], ['kosher', 'Kosher', 'Casher']], en: 'Eating pattern', fr: 'Mode alimentaire' },
      { id: 'allergy', type: 'checks', o: [['nut', 'Nuts or peanuts', 'Fruits à coque ou arachides'], ['fish', 'Fish', 'Poisson'], ['gluten', 'Gluten', 'Gluten'], ['dairy', 'Dairy', 'Produits laitiers']], en: 'Allergies or intolerances', fr: 'Allergies ou intolérances' },
      { id: 'fast', type: 'radio', o: [['none', 'No fasting', 'Pas de jeûne'], ['16:8', '16:8', '16:8'], ['18:6', '18:6', '18:6'], ['omad', 'One meal a day', 'Un repas par jour']], en: 'Intermittent fasting', fr: 'Jeûne intermittent' }] },
    { id: 'recovery', en: ['Sleep and stress', 'Recovery decides how hard the plan can push.'], fr: ['Sommeil et stress', 'La récupération décide de l\'intensité du plan.'], f: [
      { id: 'sleep', type: 'number', unit: 'h', en: 'Average sleep per night', fr: 'Sommeil moyen par nuit' },
      { id: 'stress', type: 'scale', en: 'Stress level (0 = calm, 10 = overwhelmed)', fr: 'Niveau de stress (0 = calme, 10 = débordé)' }] }
  ];

  // ---------- exercise metadata: pattern, level 0-2, impact, default dose ----------
  var M = {
    'incline-push-up': ['push', 0], 'knee-push-up': ['push', 0], 'db-floor-press': ['push', 1], 'incline-db-press': ['push', 1], 'push-up': ['push', 2],
    'db-overhead-press': ['press', 1], 'landmine-press': ['press', 1],
    'band-pull-apart': ['rear', 0], 'superman': ['rear', 0], 'face-pull': ['rear', 0], 'reverse-fly': ['rear', 1],
    'inverted-row': ['pull', 1], 'db-row': ['pull', 1], 'bird-dog-row': ['pull', 1], 'cable-row-1arm': ['pull', 1], 'cable-pulldown-1arm': ['pull', 1], 'pull-up': ['pull', 2], 'door-row': ['pull', 0],
    'wall-sit': ['squat', 0], 'bodyweight-squat': ['squat', 0], 'goblet-box-squat': ['squat', 1], 'back-squat': ['squat', 2],
    'step-down': ['single', 0], 'step-up': ['single', 1], 'split-squat': ['single', 1], 'reverse-lunge': ['single', 1], 'lateral-lunge': ['single', 1], 'bulgarian-split-squat': ['single', 2], 'single-leg-squat': ['single', 2],
    'glute-bridge': ['hinge', 0], 'hip-hinge-stick': ['hinge', 0], 'single-leg-bridge': ['hinge', 1], 'cable-pull-through': ['hinge', 1], 'db-rdl': ['hinge', 1], 'db-deadlift-blocks': ['hinge', 1], 'single-leg-rdl': ['hinge', 2], 'trap-bar-deadlift': ['hinge', 2],
    'dead-bug': ['core', 0], 'bird-dog': ['core', 0], 'plank': ['core', 0], 'side-plank': ['core', 1], 'pallof': ['core', 1],
    'suitcase-carry': ['carry', 1], 'farmer-carry': ['carry', 1]
  };
  var DOSE = { 'wall-sit': '3 × 30–45 s', 'plank': '3 × 20–40 s', 'side-plank': '2 × 20–30 s each side', 'dead-bug': '2 × 8 each side', 'bird-dog': '2 × 8 each side', 'suitcase-carry': '3 × 30 m each hand', 'farmer-carry': '3 × 30 m', 'hip-hinge-stick': '3 × 10', 'step-down': '3 × 8 each · 3 s down', 'pallof': '3 × 10 each side' };
  var TIMED = { 'wall-sit': 1, 'plank': 1, 'side-plank': 1 };
  // correctives by body area, in priority order: [id, dose]
  var CORR = {
    neck: [['foam-roll-tspine', '60 s'], ['open-book', '8 each side'], ['wall-slide', '2 × 8']],
    shoulder: [['wall-slide', '2 × 8'], ['band-pull-apart', '2 × 15'], ['dead-hang', '3 × 15–20 s, feet touching']],
    upper: [['open-book', '8 each side'], ['side-breathing', '2 × 5 breaths'], ['foam-roll-tspine', '60 s'], ['wall-slide', '2 × 8']],
    lower: [['breathing-9090', '5 slow breaths'], ['cat-cow', '8 slow rounds'], ['dead-bug', '2 × 8 each side'], ['hip-flexor-stretch', '30 s each side']],
    hip: [['hip-flexor-stretch', '30 s each side'], ['clamshell', '2 × 12 each side'], ['hip-airplane', '2 × 6 each side']],
    glute: [['glute-bridge', '2 × 12'], ['clamshell', '2 × 12 each side'], ['hip-airplane', '2 × 6 each side']],
    knee: [['wall-sit', '3 × 30 s'], ['step-down', '2 × 8 each · slow'], ['clamshell', '2 × 12 each side']],
    ankle: [['calf-raise', '2 × 12 slow'], ['single-leg-balance', '3 × 30 s each leg'], ['calf-stretch', '30 s each side']],
    foot: [['short-foot', '2 × 10 · 5 s hold'], ['single-leg-balance', '3 × 30 s each leg'], ['calf-raise', '2 × 12 slow']],
    none: [['breathing-9090', '5 slow breaths'], ['cat-cow', '8 slow rounds'], ['open-book', '8 each side'], ['glute-bridge', '2 × 12']]
  };
  // ladders back to avoided movements: steps as [id or list of alternatives, dose]
  var LAD = {
    squat: { goal: ['the full squat', 'le squat complet'], steps: [[['wall-sit'], '3 × 30–45 s'], [['goblet-box-squat', 'bodyweight-squat'], '3 × 10'], [['step-down'], '3 × 8 each · 3 s down'], [['back-squat', 'bulgarian-split-squat', 'split-squat'], '3 × 8–10']] },
    hinge: { goal: ['lifting from the floor with your hips, not your back', 'soulever du sol avec les hanches, pas le dos'], steps: [[['hip-hinge-stick'], '3 × 10'], [['glute-bridge'], '3 × 12'], [['cable-pull-through', 'single-leg-bridge'], '3 × 12'], [['db-rdl', 'single-leg-rdl'], '3 × 8'], [['trap-bar-deadlift', 'db-deadlift-blocks'], '3 × 8']] },
    overhead: { goal: ['reaching and pressing overhead without symptoms', 'lever et pousser au-dessus de la tête sans symptômes'], steps: [[['wall-slide'], '2 × 8'], [['db-pullover', 'dead-bug'], '2 × 10'], [['landmine-press', 'db-overhead-press', 'incline-push-up'], '3 × 10'], [['dead-hang', 'inverted-row'], '3 × 20 s / 3 × 8'], [['pull-up', 'db-overhead-press'], '3 × max (min 3) / 3 × 8']] },
    run: { goal: ['easy running without symptoms', 'courir tranquillement sans symptômes'], steps: [[['brisk-walk'], '20 min'], [['japanese-walk'], '5 × (3 fast / 3 slow)'], [['pogo-hops'], '2 × 20 s + single-leg balance'], [['jog'], '5 × (1 min jog / 2 min walk)']] },
    single: { goal: ['confident single-leg work', 'travailler sur une jambe en confiance'], steps: [[['single-leg-balance'], '3 × 30 s each'], [['step-down'], '3 × 8 each'], [['split-squat', 'step-up'], '3 × 8 each'], [['single-leg-rdl', 'bulgarian-split-squat'], '3 × 8 each']] },
    rotate: { goal: ['twisting and turning without symptoms', 'tourner le buste sans symptômes'], steps: [[['open-book'], '8 each side'], [['pallof', 'bird-dog'], '3 × 10 each'], [['side-plank'], '2 × 20–30 s each'], [['landmine-press', 'suitcase-carry', 'farmer-carry'], '3 × 8 / 3 × 30 m']] }
  };
  var LAD_SLOT = { squat: 'squat', hinge: 'hinge', overhead: 'press', single: 'single', rotate: 'core' };

  function has(eq, id) { var L = W.LIB[id]; if (!L) return false; return L.e.every(function (x) { return eq.indexOf(x) >= 0; }); }
  function nameOf(id) { return W.LIB[id] ? W.LIB[id].n : id; }

  W.buildPlan = function (a) {
    var eq = (a.equip || []).filter(function (x) { return x !== 'none' && x !== 'other'; }), safety = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'].some(function (k) { return a[k] === 'yes'; });
    var lvl = { new: 0, back: 0, lt1: 1, y13: 2, y3: 2 }[a.exp] || 0; if (safety) lvl = 0;
    var pain = +a.pain || 0, conf = a.conf == null ? 5 : +a.conf, side = a.side === 'left' || a.side === 'right' ? a.side : null;
    var lowRecovery = (+a.sleep && +a.sleep < 6) || +a.stress >= 8;
    var areas = (a.areas || []).slice(), avoid = (a.avoid || []).slice();
    if (areas.indexOf('knee') >= 0 && avoid.indexOf('squat') < 0) avoid.push('squat');
    if (areas.indexOf('lower') >= 0 && avoid.indexOf('hinge') < 0) avoid.push('hinge');
    if (safety) avoid = avoid.filter(function (x) { return x !== 'run'; });
    var goals = (a.goals || [a.goal || 'health']).filter(function (x) { return x && x !== 'other'; }).slice(0, 3); if (!goals.length) goals = ['health']; var _g = goals, G = function (k) { return goals.indexOf(k) >= 0; };
    goals = _g; var goal = goals[0];
    // main lifts follow the strength/muscle goal if chosen; accessories follow fat/fitness; correctives always present
    var main = G('strength') && goals.indexOf('strength') <= (goals.indexOf('muscle') < 0 ? 9 : goals.indexOf('muscle')) ? ['4', '5–8', '90–120 s'] : G('muscle') ? ['3–4', '8–12', '60–90 s'] : ['3', '10–12', '60 s'];
    var acc = (G('fat') || G('fitness')) ? ['3', '12–15', '45 s'] : (G('posture') || G('pain')) ? ['2–3', '10–12', '60 s'] : ['3', '10–12', '60 s'];
    var scheme = main, sets = main[0], aSets = acc[0];
    if (lvl === 0 || lowRecovery) { sets = '2'; aSets = '2'; }
    var MAIN_PATS = { squat: 1, hinge: 1, push: 1, pull: 1, press: 1 };

    // ladders
    var ladders = {};
    avoid.forEach(function (k) {
      var L = LAD[k]; if (!L) return;
      var steps = [];
      L.steps.forEach(function (s) { var id = s[0].filter(function (x) { return has(eq, x); })[0]; if (id && !steps.some(function (z) { return z.id === id; })) steps.push({ id: id, dose: s[1] }); });
      if (steps.length < 2) return;
      ladders[k] = { key: k, start: (conf < 5 || pain >= 5 || safety) ? 0 : 1, goal: L.goal, steps: steps };
    });

    // pick best exercise for a pattern
    var used = {}, useCount = {}, blockIds = {};
    function pick(pat, avoidIds) {
      var c = Object.keys(M).filter(function (id) { return M[id][0] === pat && M[id][1] <= lvl && has(eq, id) && !used[id] && !blockIds[id] && !(avoidIds || []).some(function (x) { return x === id; }); });
      if (pain >= 5) c = c.filter(function (id) { return M[id][1] === 0 || c.length === 1; });
      c.sort(function (x, y) { return (useCount[x] || 0) - (useCount[y] || 0) || M[y][1] - M[x][1]; });
      if (!c.length) return null; used[c[0]] = 1; useCount[c[0]] = (useCount[c[0]] || 0) + 1; return c[0];
    }
    function exItem(id, slot) {
      var L = W.LIB[id], uni = L.u, d = DOSE[id];
      var isMain = MAIN_PATS[slot], sc = isMain ? main : acc;
      var o = { id: id, name: L.n, setsLabel: d || ((isMain ? sets : aSets) + ' × ' + sc[1]), repsLabel: '', rest: sc[2], tempo: '2-1-2', breathe: 'exhale on the effort', tip: L.p, bodyweight: !L.e.filter(function (x) { return x !== 'bands' && x !== 'bench' && x !== 'pull-up bar'; }).length, timed: !!TIMED[id] };
      if (uni && side) { o.asymmetric = true; o.weak = side; o.side = { en: '+1 set on the ' + side + ' side (the side you said feels different).', fr: '+1 série côté ' + (side === 'left' ? 'gauche' : 'droit') + ' (le côté que vous trouvez différent).' }; }
      return o;
    }
    function slotEx(pat, alt) {
      var lk = Object.keys(LAD_SLOT).filter(function (k) { return LAD_SLOT[k] === pat && ladders[k]; })[0];
      if (lk && !ladders[lk].placed) {
        ladders[lk].placed = true;
        var ld = ladders[lk];
        return { name: (W.LADNAME[lk] || lk), setsLabel: '3 sets · see step', repsLabel: '', rest: scheme[2], tempo: '2-1-3', breathe: 'exhale on the effort', tip: '', bodyweight: false, ladder: ld, ladderKey: lk };
      }
      var id = pick(pat) || (alt && pick(alt)); return id ? exItem(id, pat) : null;
    }

    // weekly structure
    var days = (a.days && a.days.length ? a.days : ['mon', 'wed', 'fri']).slice();
    var order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    days.sort(function (x, y) { return order.indexOf(x) - order.indexOf(y); });
    var D = days.length, mins = Math.max(15, +a.mins || 30);
    var nStr = D >= 5 ? 3 : D >= 3 ? 2 : D;
    if (goal === 'fitness' && !G('muscle') && !G('strength') && D >= 3) nStr = Math.max(1, nStr - 1);
    if ((G('muscle') || G('strength')) && D >= 4) nStr = Math.min(3, Math.max(nStr, D >= 4 ? 3 : 2));
    var maxCardio = (G('fat') || G('fitness')) ? 3 : 2;
    var strDays = [];
    // spread strength days
    var step = D / nStr; for (var i = 0; i < nStr; i++) strDays.push(days[Math.floor(i * step)]);
    var other = days.filter(function (d) { return strDays.indexOf(d) < 0; });
    var nEx = Math.max(3, Math.min(6, Math.floor((mins - 5) / 6)));
    var templates = nStr === 1 ? [['squat', 'push', 'pull', 'hinge', 'core', 'rear']] :
      [['squat', 'push', 'pull', 'core', 'rear', 'carry'], ['hinge', 'single', 'pull', 'press', 'core', 'carry'], ['single', 'push', 'rear', 'hinge', 'core', 'pull']];
    var names = { en: ['session A — full body', 'session B — hips and back', 'session C — legs and balance'], fr: ['séance A — corps entier', 'séance B — hanches et dos', 'séance C — jambes et équilibre'] };
    // daily corrective block (~10 min) from pain areas
    var block = [], seen = {};
    var ars = areas.length ? areas : ['none'];
    for (var r = 0; r < 4 && block.length < 4; r++) ars.forEach(function (ar) { var x = (CORR[ar] || [])[r]; if (x && block.length < 4 && !seen[x[0]] && has(eq, x[0])) { seen[x[0]] = 1; block.push({ name: nameOf(x[0]), dur: x[1], note: W.LIB[x[0]].p, id: x[0] }); } });
    block.forEach(function (x) { blockIds[x.id] = 1; });
    var WORKOUTS = {}, letters = ['A', 'B', 'C'];
    var warmPool = []; (areas.length ? areas : []).concat(['none']).forEach(function (ar) { (CORR[ar] || []).forEach(function (x) { if (!blockIds[x[0]] && !warmPool.some(function (y) { return y[0] === x[0]; })) warmPool.push(x); }); });
    [['knee-drive', '30 s'], ['childs-pose', '30 s'], ['cat-cow', '8 slow rounds'], ['bird-dog', '2 × 5 each side']].forEach(function (x) { if (!blockIds[x[0]] && !warmPool.some(function (y) { return y[0] === x[0]; })) warmPool.push(x); });
    for (var s = 0; s < nStr; s++) {
      var exs = []; used = {};
      templates[s % templates.length].forEach(function (p) {
        if (exs.length >= nEx) return;
        var e = slotEx(p, p === 'press' ? 'push' : p === 'carry' ? 'core' : p === 'rear' ? 'pull' : null); if (e) exs.push(e);
      });
      WORKOUTS[letters[s]] = { name: names, focus: { en: 'Time cap: ' + mins + ' min including the warm-up.', fr: 'Durée max : ' + mins + ' min échauffement compris.' }, warmup: warmPool.filter(function (x) { return has(eq, x[0]) && !exs.some(function (e) { return e.id === x[0]; }); }).slice(0, (G('posture') || G('pain')) ? 3 : 2).map(function (x) { return { name: nameOf(x[0]), dur: x[1], note: W.LIB[x[0]].p }; }), exercises: exs, idx: s };
    }
    // any ladder not yet placed goes into session A (or B)
    Object.keys(ladders).forEach(function (k) {
      if (k === 'run' || ladders[k].placed || !nStr) return; ladders[k].placed = true;
      WORKOUTS[letters[Object.keys(ladders).indexOf(k) % nStr]].exercises.push({ name: (W.LADNAME[k] || k), setsLabel: '3 sets · see step', rest: scheme[2], tempo: '2-1-3', breathe: 'exhale on the effort', tip: '', ladder: ladders[k], ladderKey: k });
    });

    // cardio / mobility days
    var walkLike = (a.enjoy || []).indexOf('bike') >= 0 && eq.indexOf('bike') >= 0 ? 'bike' : 'walk';
    var WO = {}, dn = { mon: 'monday', tue: 'tuesday', wed: 'wednesday', thu: 'thursday', fri: 'friday', sat: 'saturday', sun: 'sunday' };
    order.forEach(function (d) { WO[dn[d]] = { type: 'rest', label: { en: 'rest day', fr: 'repos' }, note: { en: 'Daily corrective block and your 3 bursts only.', fr: 'Bloc correctif quotidien et vos 3 efforts seulement.' } }; });
    strDays.forEach(function (d, i) { WO[dn[d]] = { type: 'strength', session: letters[i], label: names, note: { en: 'About ' + mins + ' min.', fr: 'Environ ' + mins + ' min.' } }; });
    var nCardio = 0;
    other.forEach(function (d) {
      if (nCardio < maxCardio) { nCardio++; WO[dn[d]] = { type: 'mobility', walk: true, label: { en: 'cardio · Japanese walk', fr: 'cardio · marche japonaise' }, note: { en: Math.min(40, mins) + ' min' + (safety ? ', at a comfortable pace' : ''), fr: Math.min(40, mins) + ' min' + (safety ? ', à allure confortable' : '') } }; }
      else WO[dn[d]] = { type: 'mobility', label: { en: 'mobility and corrective', fr: 'mobilité et correctif' }, note: { en: 'Longer corrective session, about 20 min.', fr: 'Séance corrective plus longue, environ 20 min.' } };
    });

    var mob = [];
    warmPool.concat([['hip-flexor-stretch', '30 s each side'], ['calf-stretch', '30 s each side'], ['single-leg-balance', '3 × 30 s each leg'], ['glute-bridge', '2 × 12']]).forEach(function (x) { if (mob.length < 6 && !mob.some(function (m) { return m.id === x[0]; }) && has(eq, x[0]) && !blockIds[x[0]]) mob.push({ name: nameOf(x[0]), dur: x[1], note: W.LIB[x[0]].p, id: x[0] }); });

    return {
      v: 2, builtAt: new Date().toISOString(), safety: safety, lvl: lvl, side: side,
      WO_PLAN: WO, WORKOUTS: WORKOUTS, MOBILITY: mob, BLOCK: block, ladders: ladders,
      RUN_LADDER: ladders.run ? { ladder: ladders.run } : null,
      summary: { goal: goal, goals: goals, days: days, mins: mins, nStr: nStr, nCardio: nCardio }
    };
  };
  W.LADNAME_FR = { squat: 'échelle squat', hinge: 'échelle charnière de hanche', overhead: 'échelle bras au-dessus de la tête', run: 'échelle de course', single: 'échelle unipodale', rotate: 'échelle de rotation' };
  W.LADNAME = { squat: 'squat ladder', hinge: 'hinge ladder', overhead: 'overhead ladder', run: 'running ladder', single: 'single-leg ladder', rotate: 'rotation ladder' };
})();
