# Dressing recipes for Healthspan Plus: per-serving macros, free sugar, sodium and micronutrients from USDA SR28.
# Each recipe makes 4 servings. Spices under ~1 g a serving (sumac, pul biber, curry leaves) are left out of the maths.
import json
D = '/tmp/usda-sqlite/data/'
IDS = {'208': 'k', '203': 'p', '205': 'c', '204': 'f', '606': 'sf', '291': 'fb', '269': 'sug', '307': 'na',
       '328': 'vd', '418': 'b12', '435': 'fol', '301': 'ca', '304': 'mg', '306': 'kk', '303': 'fe', '309': 'zn',
       '401': 'vc', '320': 'va', '430': 'vk', '629': 'epa', '621': 'dha', '421': 'chol'}
N = {}
for line in open(D + 'NUT_DATA.txt', encoding='latin-1'):
    r = [x.strip('~') for x in line.rstrip('\r\n').split('^')]
    if r[1] in IDS: N.setdefault(r[0], {})[IDS[r[1]]] = float(r[2])

OIL, RWV, CIDER, VIN, MUST, SHAL, GARL = '04053', '02068', '02048', '02053', '02046', '11677', '11215'
GYOG, YOG, ANCH, PARM, LEM, LIME = '01287', '01116', '15002', '01032', '09152', '09160'
PAP, PARS, CORI, CUM, ONI, CHG, CHR = '02028', '11297', '11165', '02014', '11282', '11670', '11819'
PB, POMJ, MINT, MISO, TAH, SOYL, GING = '16398', '09442', '02064', '16112', '12166', '16424', '11216'
FISH, SUG, BROWN, CARR, MAYO, CELS, MUSS, PEP = '06179', '19335', '19334', '11124', '04025', '02007', '02024', '02030'
SWEET = {SUG, BROWN, POMJ}  # sugars from these count as free sugar (molasses modelled as pomegranate juice boiled down 4:1)

R = [
 dict(id='d_fr', cu=['French', 'Française'], n=['Dijon shallot vinaigrette', 'Vinaigrette moutarde-échalote'],
  ing=[(OIL, 40, '3 tbsp olive oil', '3 c. à s. d’huile d’olive'), (RWV, 15, '1 tbsp red wine vinegar', '1 c. à s. de vinaigre de vin rouge'),
       (MUST, 5, '1 tsp Dijon mustard', '1 c. à c. de moutarde de Dijon'), (SHAL, 20, '½ small shallot, minced', '½ petite échalote, ciselée'),
       (None, 0, 'Salt and black pepper', 'Sel et poivre noir')],
  st=['Whisk the vinegar, mustard, shallot and salt.', 'Whisk in the oil slowly, then add pepper.'],
  st_fr=['Fouettez le vinaigre, la moutarde, l’échalote et le sel.', 'Ajoutez l’huile en filet en fouettant, puis poivrez.'],
  use=['Mixed leaves, lentils, green beans', 'Salade verte, lentilles, haricots verts']),
 dict(id='d_it', cu=['Italian', 'Italienne'], n=['Lighter Caesar', 'César allégée'],
  ing=[(GYOG, 30, '2 tbsp Greek yogurt', '2 c. à s. de yaourt grec'), (OIL, 27, '2 tbsp olive oil', '2 c. à s. d’huile d’olive'),
       (LEM, 24, 'Juice of ½ lemon', 'Jus d’½ citron'), (ANCH, 8, '2 anchovy fillets, mashed', '2 filets d’anchois, écrasés'),
       (GARL, 3, '1 small garlic clove, grated', '1 petite gousse d’ail, râpée'), (PARM, 10, '2 tbsp grated parmesan', '2 c. à s. de parmesan râpé')],
  st=['Mash the anchovies and garlic together.', 'Stir in the yogurt, lemon and parmesan, then the oil.'],
  st_fr=['Écrasez ensemble les anchois et l’ail.', 'Incorporez le yaourt, le citron et le parmesan, puis l’huile.'],
  use=['Kale, romaine, grilled chicken salad', 'Chou kale, romaine, salade de poulet grillé']),
 dict(id='d_es', cu=['Spanish', 'Espagnole'], n=['Sherry vinegar and smoked paprika', 'Xérès et paprika fumé'],
  ing=[(OIL, 40, '3 tbsp olive oil', '3 c. à s. d’huile d’olive'), (VIN, 15, '1 tbsp sherry vinegar', '1 c. à s. de vinaigre de Xérès'),
       (PAP, 1, '½ tsp smoked paprika', '½ c. à c. de paprika fumé'), (GARL, 3, '1 small garlic clove, grated', '1 petite gousse d’ail, râpée'),
       (None, 0, 'Salt', 'Sel')],
  st=['Shake everything in a jar.'], st_fr=['Secouez le tout dans un bocal.'],
  use=['Tomatoes, roasted peppers, chickpeas', 'Tomates, poivrons grillés, pois chiches']),
 dict(id='d_ma', cu=['Moroccan', 'Marocaine'], n=['Chermoula', 'Chermoula'],
  ing=[(PARS, 15, '1 handful parsley', '1 poignée de persil'), (CORI, 15, '1 handful coriander', '1 poignée de coriandre'),
       (GARL, 3, '1 garlic clove', '1 gousse d’ail'), (CUM, 2, '1 tsp ground cumin', '1 c. à c. de cumin moulu'),
       (PAP, 2, '1 tsp paprika', '1 c. à c. de paprika'), (None, 0, 'Pinch of chili', 'Une pincée de piment'),
       (LEM, 48, 'Juice of 1 lemon', 'Jus d’1 citron'), (OIL, 40, '3 tbsp olive oil', '3 c. à s. d’huile d’olive')],
  st=['Chop the herbs and garlic finely, or blitz briefly.', 'Stir in the spices, lemon and oil. Salt to taste.'],
  st_fr=['Hachez finement les herbes et l’ail, ou mixez brièvement.', 'Ajoutez les épices, le citron et l’huile. Salez à votre goût.'],
  use=['Carrot salad, grilled vegetables, lentils, fish', 'Salade de carottes, légumes grillés, lentilles, poisson']),
 dict(id='d_sn', cu=['Senegalese', 'Sénégalaise'], n=['Yassa-style lemon and onion', 'Façon yassa, citron et oignon'],
  ing=[(LEM, 48, 'Juice of 1 lemon', 'Jus d’1 citron'), (MUST, 15, '1 tbsp Dijon mustard', '1 c. à s. de moutarde de Dijon'),
       (ONI, 55, '½ onion, sliced very thin', '½ oignon, émincé très fin'), (GARL, 3, '1 garlic clove, grated', '1 gousse d’ail, râpée'),
       (OIL, 40, '3 tbsp olive or peanut oil', '3 c. à s. d’huile d’olive ou d’arachide'), (CHR, 2, 'A sliver of scotch bonnet', 'Un éclat de piment antillais'),
       (PEP, 1, 'Black pepper', 'Poivre noir')],
  st=['Mix the lemon, mustard, garlic and chili.', 'Add the onion and let it soften for 15 minutes.', 'Stir in the oil and pepper.'],
  st_fr=['Mélangez le citron, la moutarde, l’ail et le piment.', 'Ajoutez l’oignon et laissez-le s’attendrir 15 minutes.', 'Incorporez l’huile et le poivre.'],
  use=['Cabbage, cucumber, tomato, grilled fish', 'Chou, concombre, tomate, poisson grillé']),
 dict(id='d_sn2', cu=['Senegalese', 'Sénégalaise'], n=['Peanut and lime', 'Arachide et citron vert'],
  ing=[(PB, 32, '2 tbsp natural peanut butter', '2 c. à s. de beurre de cacahuète nature'), (LIME, 44, 'Juice of 1 lime', 'Jus d’1 citron vert'),
       (None, 0, '2 tbsp water', '2 c. à s. d’eau'), (GARL, 3, '1 small garlic clove, grated', '1 petite gousse d’ail, râpée'),
       (CHR, 2, 'Chili to taste', 'Piment selon le goût'), (None, 0, 'Salt', 'Sel')],
  st=['Whisk the peanut butter with the lime.', 'Add water until it pours, then the garlic, chili and salt.'],
  st_fr=['Fouettez le beurre de cacahuète avec le citron vert.', 'Ajoutez l’eau jusqu’à ce que ça coule, puis l’ail, le piment et le sel.'],
  use=['Cabbage slaw, cucumber, grilled chicken', 'Salade de chou, concombre, poulet grillé']),
 dict(id='d_tr', cu=['Turkish', 'Turque'], n=['Pomegranate molasses and sumac', 'Mélasse de grenade et sumac'],
  ing=[(OIL, 40, '3 tbsp olive oil', '3 c. à s. d’huile d’olive'), (POMJ, 80, '1 tbsp pomegranate molasses', '1 c. à s. de mélasse de grenade'),
       (LEM, 24, 'Juice of ½ lemon', 'Jus d’½ citron'), (None, 0, '1 tsp sumac', '1 c. à c. de sumac'),
       (None, 0, '½ tsp pul biber (chili flakes)', '½ c. à c. de pul biber (piment en flocons)'), (MINT, 5, 'A few mint leaves, chopped', 'Quelques feuilles de menthe, ciselées')],
  st=['Whisk the molasses, lemon and oil.', 'Stir in the sumac, chili flakes and mint.'],
  st_fr=['Fouettez la mélasse, le citron et l’huile.', 'Ajoutez le sumac, le piment et la menthe.'],
  use=['Shepherd’s salad (çoban), parsley salad, walnuts', 'Salade du berger (çoban), salade de persil, noix']),
 dict(id='d_jp', cu=['Japanese', 'Japonaise'], n=['Sesame miso', 'Sésame et miso'],
  ing=[(MISO, 17, '1 tbsp white miso', '1 c. à s. de miso blanc'), (TAH, 15, '1 tbsp tahini', '1 c. à s. de tahini'),
       (VIN, 15, '1 tbsp rice vinegar', '1 c. à s. de vinaigre de riz'), (SOYL, 6, '1 tsp low-sodium soy sauce', '1 c. à c. de sauce soja allégée en sel'),
       (GING, 2, '1 tsp grated ginger', '1 c. à c. de gingembre râpé'), (None, 0, 'Water to thin', 'De l’eau pour détendre')],
  st=['Whisk the miso and tahini until smooth.', 'Add the vinegar, soy and ginger, then water until it pours. No added salt.'],
  st_fr=['Fouettez le miso et le tahini jusqu’à ce que ce soit lisse.', 'Ajoutez le vinaigre, le soja et le gingembre, puis de l’eau. Pas de sel ajouté.'],
  use=['Spinach, cabbage, cucumber, soba', 'Épinards, chou, concombre, soba']),
 dict(id='d_th', cu=['Thai', 'Thaïe'], n=['Lime and chili (no oil)', 'Citron vert et piment (sans huile)'],
  ing=[(LIME, 88, 'Juice of 2 limes', 'Jus de 2 citrons verts'), (FISH, 18, '1 tbsp fish sauce', '1 c. à s. de nuoc-mâm'),
       (GARL, 3, '1 garlic clove, crushed', '1 gousse d’ail, écrasée'), (CHR, 4, '1–2 bird’s eye chilies', '1 à 2 piments oiseau'),
       (CORI, 5, 'Chopped coriander', 'Coriandre ciselée'), (BROWN, 4, 'Up to 1 tsp palm sugar', '1 c. à c. de sucre de palme au plus')],
  st=['Dissolve the sugar in the lime and fish sauce.', 'Add the garlic, chili and coriander. No added salt.'],
  st_fr=['Faites fondre le sucre dans le citron vert et le nuoc-mâm.', 'Ajoutez l’ail, le piment et la coriandre. Pas de sel ajouté.'],
  use=['Green papaya or cabbage slaw, herb salads, cucumber', 'Papaye verte ou chou râpé, salades d’herbes, concombre']),
 dict(id='d_vn', cu=['Vietnamese', 'Vietnamienne'], n=['Light nước chấm', 'Nước chấm léger'],
  ing=[(LIME, 30, '2 tbsp lime juice', '2 c. à s. de jus de citron vert'), (FISH, 18, '1 tbsp fish sauce', '1 c. à s. de nuoc-mâm'),
       (None, 0, '2 tbsp water', '2 c. à s. d’eau'), (SUG, 4, '1 tsp sugar', '1 c. à c. de sucre'),
       (GARL, 3, '1 garlic clove, minced', '1 gousse d’ail, hachée'), (CHR, 2, 'Chili to taste', 'Piment selon le goût'),
       (CARR, 15, '1 tbsp grated carrot', '1 c. à s. de carotte râpée')],
  st=['Dissolve the sugar in the water, lime and fish sauce.', 'Add the garlic, chili and carrot. No added salt.'],
  st_fr=['Faites fondre le sucre dans l’eau, le citron vert et le nuoc-mâm.', 'Ajoutez l’ail, le piment et la carotte. Pas de sel ajouté.'],
  use=['Shredded cabbage with chicken (gỏi gà), herb salads', 'Chou émincé au poulet (gỏi gà), salades d’herbes']),
 dict(id='d_in', cu=['Indian', 'Indienne'], n=['Mint and coriander yogurt', 'Yaourt menthe-coriandre'],
  ing=[(YOG, 60, '4 tbsp plain yogurt', '4 c. à s. de yaourt nature'), (MINT, 10, '1 handful mint', '1 poignée de menthe'),
       (CORI, 10, '1 handful coriander', '1 poignée de coriandre'), (CHG, 3, '½ green chili', '½ piment vert'),
       (CUM, 1, '½ tsp roasted cumin', '½ c. à c. de cumin grillé'), (LEM, 10, 'Squeeze of lemon', 'Un filet de citron'),
       (None, 0, 'Salt', 'Sel')],
  st=['Blend everything until smooth.'], st_fr=['Mixez le tout jusqu’à ce que ce soit lisse.'],
  use=['Kachumber, chickpeas, slaw, grilled meat', 'Kachumber, pois chiches, salade de chou, grillades']),
 dict(id='d_in2', cu=['Indian', 'Indienne'], n=['Tempered lemon', 'Citron et tadka'],
  ing=[(OIL, 27, '2 tbsp oil', '2 c. à s. d’huile'), (MUSS, 3, '1 tsp mustard seeds', '1 c. à c. de graines de moutarde'),
       (None, 0, 'A few curry leaves', 'Quelques feuilles de curry'), (LEM, 48, 'Juice of 1 lemon', 'Jus d’1 citron'),
       (None, 0, 'Salt', 'Sel')],
  st=['Heat the oil, add the mustard seeds and curry leaves until they pop.', 'Pour over the lemon juice and salt.'],
  st_fr=['Chauffez l’huile, ajoutez les graines de moutarde et les feuilles de curry jusqu’à ce qu’elles crépitent.', 'Versez sur le jus de citron et salez.'],
  use=['Carrot or cucumber salad (kosambari)', 'Salade de carottes ou de concombre (kosambari)']),
 dict(id='d_slaw', cu=['Coleslaw', 'Coleslaw'], n=['Creamy yogurt coleslaw', 'Coleslaw crémeux au yaourt'],
  ing=[(GYOG, 60, '4 tbsp Greek yogurt', '4 c. à s. de yaourt grec'), (MAYO, 14, '1 tbsp mayonnaise', '1 c. à s. de mayonnaise'),
       (CIDER, 15, '1 tbsp apple cider vinegar', '1 c. à s. de vinaigre de cidre'), (MUST, 5, '1 tsp Dijon mustard', '1 c. à c. de moutarde de Dijon'),
       (CELS, 1, 'Pinch of celery seed', 'Une pincée de graines de céleri'), (None, 0, 'Salt and pepper', 'Sel et poivre')],
  st=['Whisk everything together.', 'Toss with shredded cabbage and carrot. Rest 10 minutes.'],
  st_fr=['Fouettez le tout.', 'Mélangez avec le chou et la carotte râpés. Laissez reposer 10 minutes.'],
  use=['Cabbage and carrot slaw', 'Chou et carotte râpés']),
]
MK = ['vd', 'b12', 'fol', 'ca', 'mg', 'kk', 'fe', 'zn', 'vc', 'va', 'vk', 'o3', 'chol']
out, micro = [], {}
for r in R:
    s = {k: 0.0 for k in list(IDS.values()) + ['fsug', 'g']}
    for code, g, *_ in r['ing']:
        if not code: continue
        n = N[code]
        for k in IDS.values(): s[k] += n.get(k, 0) * g / 100
        if code in SWEET: s['fsug'] += n.get('sug', 0) * g / 100
        s['g'] += g
    q = {k: v / 4 for k, v in s.items()}
    q['o3'] = (q['epa'] + q['dha']) * 1000
    o = dict(id=r['id'], cu=r['cu'], n=r['n'], ing=[[a, b] for (_, _, a, b) in r['ing']], st=r['st'], stf=r['st_fr'], use=r['use'],
             g=round(q['g']), k=round(q['k']), p=round(q['p'], 1), c=round(q['c'], 1), f=round(q['f'], 1), sf=round(q['sf'], 1),
             fb=round(q['fb'], 1), fsug=round(q['fsug'], 1), na=round(q['na']))
    out.append(o)
    micro[r['id']] = {k: round(q[k], 1) for k in MK}
    print(f"{r['id']:7} {o['g']:3}g {o['k']:4}kcal p{o['p']} c{o['c']} f{o['f']} sf{o['sf']} fb{o['fb']} fsug{o['fsug']} na{o['na']}mg | vc{micro[r['id']]['vc']} vk{micro[r['id']]['vk']} ca{micro[r['id']]['ca']}")
js = ('window.DRESS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '; // per serving (recipe makes 4), USDA SR28 (tools/dress.py)\n'
      'Object.assign(window.MICRO, ' + json.dumps(micro, separators=(',', ':')) + ');\n')
open('/home/claude/food/dress.js', 'w').write(js)
