# -*- coding: utf-8 -*-
"""Seasonal home guides for Downstreet (homeowner side), English and Spanish.

Every fact is tied to a source in SOURCES and was checked on that page on Dec 25, 2026.
tools/build.py turns these into static pages under /guides/ and /es/guias/, with Article,
BreadcrumbList and FAQPage structured data. Keep claims to what the sources say, and keep
Downstreet's own promises to what the site already says (free for homeowners, a local pro).
"""

PUBLISHED = '2026-12-25'
UPDATED = {'en': 'December 25, 2026', 'es': '25 de diciembre de 2026'}

SOURCES = {
    'nws-dfw': ('National Weather Service Fort Worth, DFW climate', 'https://www.weather.gov/fwd/dfw_narrative'),
    'nws-tstorm': ('National Weather Service, Thunderstorm safety', 'https://www.weather.gov/safety/thunderstorm'),
    'ibhs-hail': ('Insurance Institute for Business & Home Safety, Is it hail damage?', 'https://ibhs.org/is-it-hail-damage/'),
    'tdi-hail': ('Texas Department of Insurance, After hail or windstorms', 'https://tdi.texas.gov/tips/after-hail-or-windstorms.html'),
    'tdi-recovery': ('Texas Department of Insurance, Storm recovery tips', 'https://tdi.texas.gov/CONSUMER/storms/recoverytips.html'),
    'tdi-deadlines': ('Texas Department of Insurance, Insurance claim deadlines', 'https://tdi.texas.gov/blog/insurance-claim-deadlines.html'),
    'tdi-roofscam': ('Texas Department of Insurance, State law cracks down on roof scams', 'https://tdi.texas.gov/tips/state-law-cracks-down-on-roof-scams.html'),
    'tdi-roofing-law': ('Texas Department of Insurance, Roofing and insurance: know the law', 'https://www.tdi.texas.gov/Consumer/storms/roofing-and-insurance-know-the-law.html'),
    'tdi-scams': ('Texas Department of Insurance, Contractor scams', 'https://www.tdi.texas.gov/tips/contractor-scams.html'),
    'tdi-roof-ins': ('Texas Department of Insurance, Replacing your roof with insurance', 'https://www.tdi.texas.gov/column/what-to-know-about-replacing-your-roof-with-insurance.html'),
    'arl-winter': ('City of Arlington, Tips for avoiding water damage this winter', 'https://www.arlingtontx.gov/News-Articles/2025/January/7-Tips-for-Avoiding-Water-Damage-and-Water-Loss-This-Winter'),
    'redcross-pipes': ('American Red Cross, Frozen pipes', 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm/frozen-pipes.html'),
    'fw-pipes': ('Fort Worth Water, Frozen pipes', 'https://www.fortworthtexas.gov/departments/water/education/frozen-pipes'),
    'tdi-pipes': ('Texas Department of Insurance, Avoid frozen pipes', 'https://tdi.texas.gov/blog/avoid-frozen-pipes-and-costly-water-damage.html'),
    'nws-2021': ('National Weather Service Fort Worth, February 2021 winter event', 'https://weather.gov/fwd/Feb-2021-WinterEvent'),
    'usda-houston-black': ('USDA, Texas state soil: Houston Black', 'https://www.twdb.texas.gov/conservation/education/doc/tx_State_soil.pdf'),
    'asce-shrink': ('ASCE Geo-Institute, Living with shrink/swell soils', 'https://geoinstitute.org/sites/default/files/inline-files/LivingWithShrinkSwellSoils_updated.pdf'),
    'agrilife-cbs': ('CBS News Texas, quoting Texas A&M AgriLife', 'https://www.cbsnews.com/dfw/news/soil-conditions-around-homes-a-concern-for-foundation/'),
    'tdi-home': ('Texas Department of Insurance, Homeowners insurance guide', 'https://tdi.texas.gov/pubs/consumer/cb025.html'),
    'fw-watering': ('City of Fort Worth, Outdoor watering rules', 'https://www.fortworthtexas.gov/departments/water/savefwwater/irrigation/twice-per-week'),
    'arl-irrigation': ('City of Arlington, Irrigation rules', 'https://www.arlingtontx.gov/city_hall/departments/code_compliance/commercial/irrigation_rules'),
    'nps-gutters': ('National Park Service, Roof and gutter maintenance', 'https://www.nps.gov/crps/tps/roofdown/ans4a_y.htm'),
    'doe-downspouts': ('U.S. Department of Energy, Gutters and downspouts', 'https://bsesc.energy.gov/energy-basics/foundation-drain-gutters-downspouts'),
    'esfi-outdoor': ('Electrical Safety Foundation International, Outdoor decoration safety', 'https://esfi.org/outdoor-decoration-safety-tips'),
    'usfa-holiday': ('U.S. Fire Administration, Holiday fire safety', 'https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/holiday/'),
    'cpsc-holiday': ('U.S. Consumer Product Safety Commission, Holiday safety', 'https://www.cpsc.gov/Newsroom/News-Releases/2025/Happy-Holidays-Start-with-Safety-CPSC-Urges-Families-to-Cook-Decorate-and-Select-Toys-with-Care-This-Season'),
    'osha-ladder': ('OSHA, Portable ladder safety', 'https://osha.gov/OshDoc/data_Hurricane_Facts/portable_ladder_qc.pdf'),
    'usfa-heating': ('U.S. Fire Administration, Heating fire safety', 'https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/heating/'),
    'usfa-alarms': ('U.S. Fire Administration, Smoke alarms', 'https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/smoke-alarms/'),
    'dmn-clay': ('Dallas Morning News, How prolonged heat affects North Texas homes', 'https://dallasnews.com/news/weather/2023/08/24/how-does-excessive-prolonged-heat-affect-homes-in-north-texas'),
    'agrilife-freeze': ('Texas A&M AgriLife Today, Winter weather', 'https://agrilifetoday.tamu.edu/2026/01/22/protect-livestock-plants-pipes-and-pets-from-winter-weather/'),
}

# Each guide: one entry per language. Section items are (text, source key).
GUIDES = [
 {'id': 'hail', 'lede_src': 'nws-dfw', 'job': 'roofing', 'season': {'en': 'Spring', 'es': 'Primavera'},
  'en': {'route': 'guides/check-roof-after-hail/',
   'title': 'How to check your roof after a hail storm in Fort Worth',
   'desc': 'Spring is storm season in Dallas-Fort Worth. How to spot hail damage from the ground, file a claim in Texas and avoid roofing scams.',
   'lede': 'Thunderstorms and severe weather peak in spring in Dallas-Fort Worth, and large hail hits the area nearly every year. Here’s how to look for roof damage safely and what Texas rules say about claims and roofers.',
   'sections': [
    ('Look for damage from the ground', [
      ('A severe thunderstorm can bring hail an inch across or larger, or wind gusts over 58 mph.', 'nws-tstorm'),
      ('Check for dents or spatter marks on your A/C unit, gutters, downspouts and metal flashing. They’re signs hail hit the house.', 'ibhs-hail'),
      ('Loose shingle granules alone don’t prove hail damage, because weather and heavy rain wear them off too.', 'ibhs-hail'),
    ]),
    ('If you find damage', [
      ('File an insurance claim as soon as you can, and take photos and video of the damage.', 'tdi-hail'),
      ('Cover holes and broken windows to keep rain out, and keep the receipts. Don’t make permanent repairs until the adjuster sees the damage.', 'tdi-recovery'),
      ('Texas gives your insurer 15 business days to acknowledge your claim, and 15 business days to decide once it has what it needs from you.', 'tdi-deadlines'),
      ('Your wind and hail deductible is often higher than your deductible for other damage.', 'tdi-roof-ins'),
    ]),
    ('Watch out for roofing scams', [
      ('It’s illegal in Texas for a roofer to offer to waive, rebate or pay your deductible.', 'tdi-roofscam'),
      ('A roofer can’t act as your public insurance adjuster on a claim for work they’re doing.', 'tdi-roofing-law'),
      ('Hire local, get written bids, check references, never sign a contract with blank spaces, and don’t pay a large down payment.', 'tdi-scams'),
    ]),
   ],
   'faq': [
    ('How can I tell if hail damaged my roof without climbing on it?', 'Look for dents or spatter marks on your A/C unit, gutters, downspouts and metal flashing. Loose granules alone don’t prove hail damage.'),
    ('Can a roofer pay my insurance deductible in Texas?', 'No. Texas law makes it illegal for a roofer or contractor to offer to waive, rebate or absorb your deductible.'),
    ('How long does my insurer have to respond to a hail claim in Texas?', 'Texas law gives your insurer 15 business days to acknowledge your claim, and 15 business days to decide once it has everything it needs from you.'),
   ],
   'cta': 'Need a local roofer to look at storm damage? Downstreet finds one near you, free for homeowners.',
   'cta_btn': 'Get a roofer'},
  'es': {'route': 'es/guias/revisar-techo-despues-de-granizo/',
   'title': 'Cómo revisar su techo después de una granizada en Fort Worth',
   'desc': 'La primavera es temporada de tormentas en Dallas-Fort Worth. Cómo ver daños por granizo desde el suelo, hacer un reclamo en Texas y evitar estafas.',
   'lede': 'Las tormentas y el clima severo llegan a su punto más alto en primavera en Dallas-Fort Worth, y casi cada año cae granizo grande. Así puede buscar daños en el techo sin riesgo, y esto dicen las reglas de Texas sobre reclamos y techadores.',
   'sections': [
    ('Busque daños desde el suelo', [
      ('Una tormenta severa puede traer granizo de una pulgada o más, o ráfagas de viento de más de 58 mph.', 'nws-tstorm'),
      ('Revise si hay golpes o marcas en la unidad del aire acondicionado, las canaletas, los bajantes y los tapajuntas de metal. Son señales de que el granizo pegó en la casa.', 'ibhs-hail'),
      ('Que se caigan gránulos de las tejas no prueba por sí solo daño por granizo, porque el clima y la lluvia fuerte también los desgastan.', 'ibhs-hail'),
    ]),
    ('Si encuentra daños', [
      ('Haga un reclamo al seguro lo antes posible, y tome fotos y video de los daños.', 'tdi-hail'),
      ('Tape agujeros y ventanas rotas para que no entre la lluvia, y guarde los recibos. No haga reparaciones permanentes hasta que el ajustador vea los daños.', 'tdi-recovery'),
      ('Texas le da a su aseguradora 15 días hábiles para confirmar su reclamo, y 15 días hábiles para decidir cuando ya tiene lo que necesita de usted.', 'tdi-deadlines'),
      ('El deducible por viento y granizo muchas veces es más alto que el de otros daños.', 'tdi-roof-ins'),
    ]),
    ('Cuidado con las estafas de techos', [
      ('En Texas es ilegal que un techador le ofrezca perdonarle, devolverle o pagarle el deducible.', 'tdi-roofscam'),
      ('Un techador no puede actuar como su ajustador público en un reclamo por el trabajo que él mismo va a hacer.', 'tdi-roofing-law'),
      ('Contrate a alguien local, pida presupuestos por escrito, revise referencias, nunca firme un contrato con espacios en blanco y no dé un anticipo grande.', 'tdi-scams'),
    ]),
   ],
   'faq': [
    ('¿Cómo sé si el granizo dañó mi techo sin subirme?', 'Busque golpes o marcas en la unidad del aire acondicionado, las canaletas, los bajantes y los tapajuntas de metal. Los gránulos sueltos por sí solos no prueban daño por granizo.'),
    ('¿Un techador puede pagarme el deducible en Texas?', 'No. La ley de Texas prohíbe que un techador o contratista ofrezca perdonar, devolver o pagar su deducible.'),
    ('¿Cuánto tiempo tiene mi aseguradora para responder un reclamo por granizo en Texas?', 'La ley de Texas le da 15 días hábiles para confirmar su reclamo, y 15 días hábiles para decidir cuando ya tiene todo lo que necesita de usted.'),
   ],
   'cta': '¿Necesita un techador local que revise los daños de la tormenta? Downstreet le consigue uno cerca, gratis para dueños de casa.',
   'cta_btn': 'Pedir un techador'}},

 {'id': 'freeze', 'lede_src': 'nws-2021', 'see': {'en': ('how-to/leaking-or-burst-pipe/', 'If a pipe already leaks or bursts, see what to do when a pipe leaks or bursts.'), 'es': ('es/como-hacer/tuberia-con-fuga-o-reventada/', 'Si una tubería ya gotea o reventó, vea qué hacer cuando una tubería gotea o revienta.')}, 'job': 'insulation', 'season': {'en': 'Winter', 'es': 'Invierno'},
  'en': {'route': 'guides/freeze-proof-pipes/',
   'title': 'How to freeze-proof your pipes before a North Texas freeze',
   'desc': 'Steps from Fort Worth Water, the Red Cross and Texas Department of Insurance to protect pipes, faucets and sprinklers before a DFW freeze.',
   'lede': 'In February 2021, DFW Airport dropped to -2°F and stayed at or below freezing for 139 hours straight. A few steps before the next freeze can save you a burst pipe.',
   'sections': [
    ('Know which pipes are at risk', [
      ('Arlington says pipes can freeze and burst when it’s 20 degrees or colder outside.', 'arl-winter'),
      ('Pipes in unheated spaces freeze most often: attics, garages, crawl spaces, kitchen cabinets and along outside walls.', 'redcross-pipes'),
    ]),
    ('Before the freeze', [
      ('Insulate pipes outside and in unheated parts of the house, like the attic and under cabinets.', 'fw-pipes'),
      ('Disconnect hoses and put insulated covers on outdoor faucets.', 'fw-pipes'),
      ('Turn off your sprinkler system at the controller and at the backflow device, and keep the lid on your meter box.', 'fw-pipes'),
      ('Find your water shutoff valves, inside and out, and make sure everyone at home knows where the main one is.', 'tdi-pipes'),
    ]),
    ('During the freeze', [
      ('Let cold water drip from faucets fed by exposed pipes, open kitchen and bathroom cabinet doors, and keep the thermostat the same day and night.', 'redcross-pipes'),
    ]),
    ('If a pipe freezes', [
      ('If only a trickle comes out, keep the faucet open and warm the pipe with a hair dryer or heating pad. Never use an open flame or a propane or kerosene heater.', 'redcross-pipes'),
      ('A frozen pipe may already be cracked and can burst as it thaws. Fort Worth Water says calling a plumber is the safest way to handle it.', 'fw-pipes'),
    ]),
   ],
   'faq': [
    ('At what temperature do pipes freeze in North Texas?', 'The City of Arlington says pipes can freeze and burst when the outside temperature reaches 20 degrees or below.'),
    ('Should I drip my faucets during a freeze?', 'Yes. The Red Cross advises letting cold water drip from faucets served by exposed pipes.'),
    ('Should I turn off my sprinklers in winter?', 'Yes. Fort Worth Water says to turn off the irrigation controller and the backflow device before a freeze.'),
   ],
   'cta': 'Want attic or wall insulation before the next cold snap? Downstreet finds a local pro, free for homeowners.',
   'cta_btn': 'Get an insulation pro'},
  'es': {'route': 'es/guias/proteger-tuberias-de-la-helada/',
   'title': 'Cómo proteger sus tuberías antes de una helada en el norte de Texas',
   'desc': 'Pasos de Fort Worth Water, la Cruz Roja y el Departamento de Seguros de Texas para proteger tuberías, llaves de afuera y aspersores antes de una helada.',
   'lede': 'En febrero de 2021, el aeropuerto de DFW llegó a -2°F y se quedó en 32°F o menos por 139 horas seguidas. Unos pasos antes de la próxima helada le pueden ahorrar una tubería rota.',
   'sections': [
    ('Sepa qué tuberías corren riesgo', [
      ('Arlington dice que las tuberías se pueden congelar y reventar cuando afuera hace 20 grados o menos.', 'arl-winter'),
      ('Las tuberías en lugares sin calefacción son las que más se congelan: el ático, la cochera, el espacio bajo la casa, los gabinetes de la cocina y junto a paredes exteriores.', 'redcross-pipes'),
    ]),
    ('Antes de la helada', [
      ('Aísle las tuberías de afuera y las de partes de la casa sin calefacción, como el ático y debajo de los gabinetes.', 'fw-pipes'),
      ('Desconecte las mangueras y ponga cubiertas aislantes en las llaves de afuera.', 'fw-pipes'),
      ('Apague el sistema de riego en el control y en el dispositivo antirretorno, y deje la tapa puesta en la caja del medidor.', 'fw-pipes'),
      ('Ubique las llaves de paso del agua, adentro y afuera, y asegúrese de que todos en casa sepan dónde está la principal.', 'tdi-pipes'),
    ]),
    ('Durante la helada', [
      ('Deje gotear agua fría de las llaves con tuberías expuestas, abra las puertas de los gabinetes de cocina y baño, y mantenga el termostato igual de día y de noche.', 'redcross-pipes'),
    ]),
    ('Si una tubería se congela', [
      ('Si solo sale un hilito de agua, deje la llave abierta y caliente la tubería con una secadora de pelo o una almohadilla eléctrica. Nunca use fuego ni calentadores de propano o queroseno.', 'redcross-pipes'),
      ('Una tubería congelada puede estar rota y reventar al descongelarse. Fort Worth Water dice que llamar a un plomero es lo más seguro.', 'fw-pipes'),
    ]),
   ],
   'faq': [
    ('¿A qué temperatura se congelan las tuberías en el norte de Texas?', 'La ciudad de Arlington dice que las tuberías se pueden congelar y reventar cuando la temperatura de afuera llega a 20 grados o menos.'),
    ('¿Debo dejar gotear las llaves durante una helada?', 'Sí. La Cruz Roja recomienda dejar gotear agua fría de las llaves que tienen tuberías expuestas.'),
    ('¿Debo apagar los aspersores en invierno?', 'Sí. Fort Worth Water dice que apague el control del riego y el dispositivo antirretorno antes de una helada.'),
   ],
   'cta': '¿Quiere aislar el ático o las paredes antes del próximo frío? Downstreet le consigue un profesional local, gratis para dueños de casa.',
   'cta_btn': 'Pedir aislamiento'}},

 {'id': 'foundation', 'lede_src': 'dmn-clay', 'job': 'foundation', 'season': {'en': 'Summer', 'es': 'Verano'},
  'en': {'route': 'guides/foundation-care-dry-summer/',
   'title': 'How to protect your foundation in a hot, dry North Texas summer',
   'desc': 'Clay soil shrinks in drought and swells when wet. Warning signs of foundation movement and how to keep soil moisture even, from engineers and Texas A&M AgriLife.',
   'lede': 'Expansive clay sits under most Dallas-Fort Worth homes. It shrinks when it dries out and swells when it gets wet, and that movement can crack foundations. Summer heat and drought make it worse. Here’s what engineers recommend.',
   'sections': [
    ('Why clay soil moves foundations', [
      ('Houston Black clay, the Texas state soil, runs through the Blackland Prairie and shrinks and swells a lot as its moisture changes.', 'usda-houston-black'),
      ('When moisture leaves the soil under a foundation, the soil shrinks and the foundation settles. When it gets wet, it swells. Those ups and downs can damage foundations and walls.', 'asce-shrink'),
    ]),
    ('Warning signs to watch for', [
      ('Stair-step cracks in brick, gaps around window frames, doors and windows that stick, cracks above doors and windows, and floor cracks 1/16 inch wide or wider.', 'asce-shrink'),
    ]),
    ('What you can do', [
      ('Engineers call keeping soil moisture even next to and under your foundation the single best thing you can do.', 'asce-shrink'),
      ('A Texas A&M AgriLife specialist says to set soaker hoses or drip lines at least 8 inches from the foundation, let them drip slowly and don’t overwater.', 'agrilife-cbs'),
      ('Slope soil away from the house, at least 3 inches over 5 feet, and have downspouts drain at least 3 feet from the foundation.', 'asce-shrink'),
      ('Plant new trees farther from the house than their full-grown height.', 'asce-shrink'),
    ]),
    ('Watering rules and insurance', [
      ('In Fort Worth, hand watering is allowed any time, and the city’s drip irrigation rules are meant in part to protect foundations. Sprinklers can’t run from 10 a.m. to 6 p.m.', 'fw-watering'),
      ('Arlington bans irrigation from 10 a.m. to 6 p.m. year-round, but allows hand watering and soaker hoses.', 'arl-irrigation'),
      ('Most Texas home policies don’t cover earth movement. Foundation coverage is usually a paid add-on, so check your policy.', 'tdi-home'),
    ]),
   ],
   'faq': [
    ('How far from my foundation should a soaker hose go?', 'A Texas A&M AgriLife specialist says at least 8 inches from the foundation, with the water dripping slowly.'),
    ('What are signs of foundation problems in Texas?', 'Stair-step cracks in brick, gaps around window frames, sticking doors and windows, cracks above doors and windows, and floor cracks 1/16 inch wide or wider.'),
    ('Does homeowners insurance cover foundation damage in Texas?', 'Most Texas home policies don’t cover earth movement. The Texas Department of Insurance lists foundation coverage as a common add-on.'),
   ],
   'cta': 'Seeing cracks or sticking doors? Downstreet finds a local foundation pro, free for homeowners.',
   'cta_btn': 'Get a foundation pro'},
  'es': {'route': 'es/guias/cuidar-cimientos-en-verano/',
   'title': 'Cómo cuidar los cimientos en un verano caliente y seco en el norte de Texas',
   'desc': 'La arcilla se encoge con la sequía y se hincha con el agua. Señales de movimiento en los cimientos y cómo mantener la humedad pareja, según ingenieros y Texas A&M AgriLife.',
   'lede': 'Bajo la mayoría de las casas de Dallas-Fort Worth hay arcilla expansiva, que se encoge cuando se seca y se hincha cuando se moja, y ese movimiento puede agrietar los cimientos. El calor y la sequía del verano lo empeoran. Esto recomiendan los ingenieros.',
   'sections': [
    ('Por qué la arcilla mueve los cimientos', [
      ('La arcilla Houston Black, el suelo oficial de Texas, está en la Pradera Negra (Blackland Prairie) y se encoge y se hincha mucho cuando cambia su humedad.', 'usda-houston-black'),
      ('Cuando el suelo bajo los cimientos pierde humedad, se encoge y la casa se asienta. Cuando se moja, se hincha. Esos cambios pueden dañar cimientos y paredes.', 'asce-shrink'),
    ]),
    ('Señales de alerta', [
      ('Grietas en escalera en el ladrillo, huecos alrededor de los marcos de ventanas, puertas y ventanas que se atoran, grietas arriba de puertas y ventanas, y grietas en el piso de 1/16 de pulgada o más.', 'asce-shrink'),
    ]),
    ('Lo que puede hacer', [
      ('Los ingenieros dicen que mantener la humedad pareja junto y debajo de los cimientos es lo mejor que puede hacer.', 'asce-shrink'),
      ('Un especialista de Texas A&M AgriLife dice que ponga mangueras de goteo a por lo menos 8 pulgadas de los cimientos, que goteen despacio y sin regar de más.', 'agrilife-cbs'),
      ('Haga que la tierra baje alejándose de la casa, por lo menos 3 pulgadas en 5 pies, y que los bajantes desagüen a por lo menos 3 pies de los cimientos.', 'asce-shrink'),
      ('Plante los árboles nuevos más lejos de la casa que la altura que tendrán de adultos.', 'asce-shrink'),
    ]),
    ('Reglas de riego y seguro', [
      ('En Fort Worth se puede regar a mano a cualquier hora, y las reglas de riego por goteo buscan en parte proteger los cimientos. Los aspersores no pueden funcionar de 10 a.m. a 6 p.m.', 'fw-watering'),
      ('Arlington prohíbe regar de 10 a.m. a 6 p.m. todo el año, pero permite regar a mano y con mangueras de goteo.', 'arl-irrigation'),
      ('La mayoría de las pólizas de casa en Texas no cubren el movimiento de tierra. La cobertura de cimientos suele ser un extra que se paga aparte, así que revise su póliza.', 'tdi-home'),
    ]),
   ],
   'faq': [
    ('¿A qué distancia de los cimientos va la manguera de goteo?', 'Un especialista de Texas A&M AgriLife dice que a por lo menos 8 pulgadas de los cimientos, con el agua goteando despacio.'),
    ('¿Cuáles son las señales de problemas de cimientos en Texas?', 'Grietas en escalera en el ladrillo, huecos alrededor de los marcos de ventanas, puertas y ventanas que se atoran, grietas arriba de puertas y ventanas, y grietas en el piso de 1/16 de pulgada o más.'),
    ('¿El seguro de casa cubre daños a los cimientos en Texas?', 'La mayoría de las pólizas de casa en Texas no cubren el movimiento de tierra. El Departamento de Seguros de Texas menciona la cobertura de cimientos como un extra común.'),
   ],
   'cta': '¿Ve grietas o puertas que se atoran? Downstreet le consigue un profesional de cimientos local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un profesional de cimientos'}},

 {'id': 'fall', 'job': 'gutters', 'season': {'en': 'Fall', 'es': 'Otoño'},
  'en': {'route': 'guides/fall-home-checklist/',
   'title': 'Fall home checklist: gutters, holiday lights and winter prep',
   'desc': 'Clean gutters, hang holiday lights safely and get the house ready for winter, with tips from the U.S. Fire Administration, CPSC, OSHA and ESFI.',
   'lede': 'Fall is the time to clear the gutters, put up holiday lights safely and get the house ready for winter. Here’s a short checklist with the safety tips that matter most.',
   'sections': [
    ('Gutters and downspouts', [
      ('Clean gutters at least twice a year, in late spring and late fall, and more often if trees hang over the roof.', 'nps-gutters'),
      ('Without good drainage, roof runoff can soak the soil around the house and seep through the foundation. Downspouts should carry water to ground that slopes away, more than 5 feet out.', 'doe-downspouts'),
    ]),
    ('Ladder safety', [
      ('Keep 3 points of contact while you climb, and set an extension ladder’s base a quarter of its working length out from the wall, reaching 3 feet past the roof edge.', 'osha-ladder'),
      ('Use a wooden or fiberglass ladder around lights, because metal conducts electricity, and stay at least 10 feet from power lines.', 'esfi-outdoor'),
      ('About 14,900 people went to the ER for holiday decorating injuries in the 2022-23 season, and nearly half involved falls.', 'cpsc-holiday'),
    ]),
    ('Holiday lights', [
      ('Check lights and cords for damage, and use only ones marked for outdoor use outside.', 'esfi-outdoor'),
      ('Plug outdoor decorations into GFCI-protected outlets, don’t overload them, and turn decorations off when you leave or go to sleep.', 'esfi-outdoor'),
      ('Don’t string more than three sets of incandescent lights end to end.', 'cpsc-holiday'),
    ]),
    ('Get ready for winter', [
      ('Have your chimney and heating equipment cleaned and inspected by a professional every year.', 'usfa-heating'),
      ('Test smoke alarms monthly, and replace the whole alarm every 10 years.', 'usfa-alarms'),
      ('Before a freeze, drain irrigation systems, unhook hoses and cover outdoor faucets.', 'agrilife-freeze'),
    ]),
   ],
   'faq': [
    ('How often should I clean my gutters?', 'At least twice a year, in late spring and late fall, and more often if trees hang over the roof.'),
    ('How many strings of Christmas lights can I connect?', 'The CPSC says not to string together more than three sets of incandescent lights. Follow the limit on the package too.'),
    ('How often should a chimney be inspected?', 'The U.S. Fire Administration says to have chimneys and heating equipment cleaned and inspected by a professional every year.'),
   ],
   'cta': 'Rather not climb the ladder? Downstreet finds a local pro for gutter cleaning or holiday lights, free for homeowners.',
   'cta_btn': 'Get a gutter pro'},
  'es': {'route': 'es/guias/lista-de-otono-para-la-casa/',
   'title': 'Lista de otoño para la casa: canaletas, luces navideñas e invierno',
   'desc': 'Limpie las canaletas, ponga luces navideñas sin riesgo y prepare la casa para el invierno, con consejos de la Administración de Incendios de EE. UU., CPSC, OSHA y ESFI.',
   'lede': 'El otoño es el momento de limpiar las canaletas, poner las luces navideñas con cuidado y preparar la casa para el invierno. Aquí tiene una lista corta con los consejos de seguridad más importantes.',
   'sections': [
    ('Canaletas y bajantes', [
      ('Limpie las canaletas por lo menos dos veces al año, a finales de la primavera y del otoño, y más seguido si hay árboles sobre el techo.', 'nps-gutters'),
      ('Sin buen desagüe, el agua del techo puede empapar la tierra alrededor de la casa y filtrarse por los cimientos. Los bajantes deben llevar el agua a tierra con pendiente, a más de 5 pies.', 'doe-downspouts'),
    ]),
    ('Seguridad con la escalera', [
      ('Mantenga 3 puntos de apoyo al subir, y ponga la base de una escalera extensible a un cuarto de su largo de la pared, sobresaliendo 3 pies arriba del borde del techo.', 'osha-ladder'),
      ('Use una escalera de madera o fibra de vidrio cerca de las luces, porque el metal conduce electricidad, y manténgase a por lo menos 10 pies de los cables de luz.', 'esfi-outdoor'),
      ('Unas 14,900 personas fueron a emergencias por lesiones al decorar en la temporada 2022-23, y casi la mitad fueron caídas.', 'cpsc-holiday'),
    ]),
    ('Luces navideñas', [
      ('Revise que las luces y los cables no estén dañados, y afuera use solo los que dicen que son para exterior.', 'esfi-outdoor'),
      ('Conecte las decoraciones de afuera a enchufes con protección GFCI, no los sobrecargue y apague las decoraciones cuando salga o se vaya a dormir.', 'esfi-outdoor'),
      ('No conecte más de tres series de luces incandescentes una tras otra.', 'cpsc-holiday'),
    ]),
    ('Prepárese para el invierno', [
      ('Haga que un profesional limpie y revise la chimenea y la calefacción cada año.', 'usfa-heating'),
      ('Pruebe las alarmas de humo cada mes y cambie la alarma completa cada 10 años.', 'usfa-alarms'),
      ('Antes de una helada, vacíe el sistema de riego, desconecte las mangueras y tape las llaves de afuera.', 'agrilife-freeze'),
    ]),
   ],
   'faq': [
    ('¿Cada cuánto debo limpiar las canaletas?', 'Por lo menos dos veces al año, a finales de la primavera y del otoño, y más seguido si hay árboles sobre el techo.'),
    ('¿Cuántas series de luces navideñas puedo conectar?', 'La CPSC dice que no conecte más de tres series de luces incandescentes. Siga también el límite que dice el paquete.'),
    ('¿Cada cuánto se debe revisar la chimenea?', 'La Administración de Incendios de EE. UU. dice que un profesional limpie y revise la chimenea y la calefacción cada año.'),
   ],
   'cta': '¿Prefiere no subirse a la escalera? Downstreet le consigue un profesional local para limpiar canaletas o poner luces, gratis para dueños de casa.',
   'cta_btn': 'Pedir un profesional'}},
]

INDEX = {
 'en': {'route': 'guides/', 'title': 'Seasonal home guides for Fort Worth homeowners · Downstreet',
        'heading': 'Seasonal home guides', 'desc': 'Short, sourced guides for Dallas-Fort Worth homeowners: hail and roofs in spring, foundations in summer, gutters and lights in fall, frozen pipes in winter.',
        'lede': 'What to check around the house each season in Dallas-Fort Worth, with sources for every tip.'},
 'es': {'route': 'es/guias/', 'title': 'Guías de temporada para dueños de casa en Fort Worth · Downstreet',
        'heading': 'Guías de temporada para la casa', 'desc': 'Guías cortas y con fuentes para dueños de casa en Dallas-Fort Worth: granizo y techos en primavera, cimientos en verano, canaletas y luces en otoño, tuberías en invierno.',
        'lede': 'Qué revisar en la casa en cada temporada en Dallas-Fort Worth, con fuentes para cada consejo.'},
}

LABELS = {
 'en': {'season': 'Season', 'updated': 'Updated', 'sources': 'Sources', 'faq': 'Common questions', 'guides': 'Home guides',
        'note': 'General information, not professional advice. Check with your insurer, city or a licensed pro for your home.'},
 'es': {'season': 'Temporada', 'updated': 'Actualizado', 'sources': 'Fuentes', 'faq': 'Preguntas comunes', 'guides': 'Guías para la casa',
        'note': 'Información general, no consejo profesional. Consulte con su aseguradora, su ciudad o un profesional con licencia.'},
}


# ---------------------------------------------------------------------------
# DIY how-tos (homeowner side). Same rules as the guides: every step from a source,
# checked Dec 25, 2026. Each ends with a hand-off to a pro for anyone who gets stuck.
# Parts lists link to a store search; set AFFILIATE below once a program approves the site.

# Store for the parts links. While 'tag' is empty the links are plain store links with no
# disclosure. Once Amazon Associates approves the site, put the store ID in 'tag' (for example
# 'downstreet-20') and rebuild: links get ?tag=, rel="sponsored", and the disclosure shows
# next to each parts list, as Amazon's Operating Agreement and the FTC require.
AFFILIATE = {'store': 'amazon', 'tag': ''}
STORE_SEARCH = {'amazon': 'https://www.amazon.com/s?k={q}',
                'homedepot': 'https://www.homedepot.com/s/{q}',
                'lowes': 'https://www.lowes.com/search?searchTerm={q}'}
STORE_NAME = {'amazon': 'Amazon', 'homedepot': 'The Home Depot', 'lowes': 'Lowe’s'}
DISCLOSURE = {'amazon': {'en': 'As an Amazon Associate I earn from qualifying purchases. Parts links are paid links.',
                         'es': 'Como Asociado de Amazon, gano por compras que califican. Los enlaces de piezas son enlaces pagados.'}}

SOURCES.update({
    'fw-pipes': SOURCES['fw-pipes'],
    'fw-news-meter': ('City of Fort Worth, Tips to protect water pipes (Jan 2026)', 'https://www.fortworthtexas.gov/news/2026/1/frozen-pipes'),
    'illinois-flood': ('University of Illinois Extension, Flooding and electrical safety', 'https://extension.illinois.edu/energy/flooding'),
    'epa-mold': ('U.S. EPA, A brief guide to mold, moisture and your home', 'https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home'),
    'tdi-water': ('Texas Department of Insurance, When are water damage and mold covered?', 'https://www.tdi.texas.gov/tips/when-are-water-damage-and-mold-covered-by-insurance.html'),
    'agrilife-dryout': ('Texas A&M AgriLife Extension, Dry out before rebuilding', 'https://agrilifeextension.tamu.edu/wp-content/uploads/2025/04/dry-out-before-rebuilding.pdf'),
    'tsbpe-law': ('Texas State Board of Plumbing Examiners, Plumbing License Law', 'https://tsbpe.texas.gov/wp-content/uploads/documents/TSBPE_PlumbingLicenseLaw(PlainView)_Sept2025.pdf'),
    'occ-1301-051': ('Texas Occupations Code §1301.051', 'https://law.justia.com/codes/texas/occupations-code/title-8/chapter-1301/subchapter-b/section-1301-051'),
    'epa-fixaleak': ('EPA WaterSense, Fix a Leak Week', 'https://www.epa.gov/watersense/fix-leak-week'),
    'epa-indoor': ('EPA WaterSense, Indoor water use fact sheet', 'https://www.epa.gov/sites/default/files/2017-03/documents/ws-facthseet-indoor-water-use-in-the-us.pdf'),
    'epa-leakguide': ('EPA WaterSense, Leak detection guide', 'https://www.epa.gov/system/files/documents/2026-02/ws-products-leak-flow-guide.pdf'),
    'saws-flapper': ('San Antonio Water System, Replacing your flapper', 'https://www.saws.org/service/do-it-yourself-repairs/toilet-leak/replacing-your-flapper/'),
    'saws-faucet': ('San Antonio Water System, Tighten up indoor leaks', 'https://www.saws.org/service/do-it-yourself-repairs/tighten-up-indoor-leaks/'),
    'calgary-faucet': ('City of Calgary, Faucet leaks and repair guide', 'https://www.calgary.ca/UEP/Water/Documents/Water-Documents/Homeowner%20Water%20Guides/Faucet-Leaks-and-Repair-Guide.pdf'),
    'usg-repair': ('USG Sheetrock brand, Drywall repair guide', 'https://pdf.lowes.com/productdocuments/a8f612fa-e370-489a-b4ea-215bee3368a3/05251471.pdf'),
    'ufl-holes': ('University of Florida IFAS Extension, Holes in the wall', 'https://journals.flvc.org/edis/article/download/115345/113636/164196'),
    'adfors-kit': ('Saint-Gobain ADFORS, Wall repair kit', 'https://www.adfors.com/sites/hps-mac3-adfors-us/files/2023-02/FibaTape%20Wall%20Repair%20Kit%20Brochure.pdf'),
    'adfors-large': ('Saint-Gobain ADFORS, Large hole repair', 'https://www.adfors.com/sites/hps-mac3-adfors-us/files/2024-05/fibatape_large%20hole_instructions.pdf'),
    'epa-lead-diy': ('U.S. EPA, Lead-safe renovations for do-it-yourselfers', 'https://epa.gov/lead/renovation-repair-and-painting-program-do-it-yourselfers'),
    'niosh-dust': ('NIOSH, Control of drywall sanding dust', 'https://www.govinfo.gov/content/pkg/GOVPUB-HE20_7000-PURL-LPS125074/pdf/GOVPUB-HE20_7000-PURL-LPS125074.pdf'),
})

PLUMB_NOTE = {'en': ('In Texas, plumbing work needs a licensed plumber, but a homeowner may do plumbing in their own homestead.', 'occ-1301-051'),
              'es': ('En Texas, el trabajo de plomería requiere un plomero con licencia, pero el dueño puede hacer plomería en su propia casa (homestead).', 'occ-1301-051')}

# section kinds: 'ol' numbered steps, 'ul' bullet points. need: (label, store search words).
HOWTOS = [
 {'id': 'pipe-leak', 'job': '', 'plumbing': True, 'see': {'en': ('guides/freeze-proof-pipes/', 'Before the next freeze, see how to freeze-proof your pipes.'), 'es': ('es/guias/proteger-tuberias-de-la-helada/', 'Antes de la próxima helada, vea cómo proteger sus tuberías.')},
  'en': {'route': 'how-to/leaking-or-burst-pipe/',
   'title': 'What to do when a pipe leaks or bursts',
   'desc': 'Stop the water, stay safe around electricity, dry things out within 24 to 48 hours and file an insurance claim. Steps from Fort Worth Water, EPA and Texas Department of Insurance.',
   'lede': 'A leaking or burst pipe can soak a house fast. The first few minutes matter most: stop the water, stay clear of electricity, then dry out and document the damage.',
   'need': [('Pipe wrench or adjustable wrench', 'adjustable wrench'), ('Shop vacuum (wet/dry)', 'wet dry shop vacuum'), ('Box fan or air mover', 'air mover fan'), ('Dehumidifier', 'dehumidifier'), ('Buckets and old towels', 'utility bucket')],
   'sections': [
    ('Stop the water', 'ol', [
      ('Close your main water shut-off. In Fort Worth it’s the gate valve on your side of the meter box. Fort Worth Water also says customers may shut off water at the meter.', 'fw-pipes'),
      ('Make sure everyone at home knows where that valve is, and check now that it works, before you need it.', 'fw-pipes'),
    ]),
    ('Stay safe around electricity', 'ul', [
      ('Never step into a room where water may be touching outlets, appliances or cords.', 'illinois-flood'),
      ('Don’t turn off the breaker if you’d have to stand in water to reach it. Call your electric utility to shut off power at the meter instead.', 'illinois-flood'),
      ('Have a pro check any electrical appliance that got wet before you use it.', 'illinois-flood'),
    ]),
    ('Dry out and document', 'ol', [
      ('Take photos or video of the damage before you fix anything.', 'tdi-water'),
      ('Remove standing water and start drying. Dry wet areas and items within 24 to 48 hours, which in most cases keeps mold from growing.', 'epa-mold'),
      ('Run fans to move air over wet surfaces. Ventilation is usually the best way to dry things out.', 'agrilife-dryout'),
      ('Tell your insurance company as soon as you can, and keep receipts for what you buy. Most home policies cover sudden water damage like a burst pipe, but usually not slow leaks.', 'tdi-water'),
    ]),
   ],
   'pro': [
      ('Call a professional if there’s a lot of water damage, mold over about 10 square feet, or if the water was sewage.', 'epa-mold'),
      ('Fort Worth Water says calling a plumber is the safest way to handle a frozen pipe, since it may already be cracked.', 'fw-pipes'),
   ],
   'faq': [
    ('What should I do first when a pipe bursts?', 'Close your main water shut-off valve. In Fort Worth it’s the gate valve on your side of the meter box. Stay out of any water that may be touching outlets or cords.'),
    ('How fast do I need to dry things out after a leak?', 'The EPA says to dry water-damaged areas and items within 24 to 48 hours. In most cases mold won’t grow if things dry that fast.'),
    ('Does homeowners insurance cover a burst pipe in Texas?', 'The Texas Department of Insurance says most home policies cover sudden and accidental water damage, such as a burst pipe, but usually not damage from slow leaks.'),
   ],
   'cta': 'Couldn’t stop it or can’t find the leak? Get a pro. Tell us what happened, pick “Something else,” and we’ll find a licensed pro near you or tell you if we don’t have one yet. If the leak damaged walls or ceilings, pick Drywall for the repair.',
   'cta_btn': 'Get a pro'},
  'es': {'route': 'es/como-hacer/tuberia-con-fuga-o-reventada/',
   'title': 'Qué hacer cuando una tubería gotea o revienta',
   'desc': 'Corte el agua, cuídese de la electricidad, seque todo en 24 a 48 horas y haga un reclamo al seguro. Pasos de Fort Worth Water, la EPA y el Departamento de Seguros de Texas.',
   'lede': 'Una tubería que gotea o revienta puede mojar la casa muy rápido. Los primeros minutos son los que más importan: corte el agua, aléjese de la electricidad, y después seque y documente los daños.',
   'need': [('Llave de tubo o llave ajustable', 'adjustable wrench'), ('Aspiradora para agua (wet/dry)', 'wet dry shop vacuum'), ('Ventilador o secador de aire', 'air mover fan'), ('Deshumidificador', 'dehumidifier'), ('Cubetas y toallas viejas', 'utility bucket')],
   'sections': [
    ('Corte el agua', 'ol', [
      ('Cierre la llave de paso principal. En Fort Worth es la válvula de compuerta de su lado de la caja del medidor. Fort Worth Water también dice que los clientes pueden cerrar el agua en el medidor.', 'fw-pipes'),
      ('Asegúrese de que todos en casa sepan dónde está esa llave, y revise ahora que funcione, antes de necesitarla.', 'fw-pipes'),
    ]),
    ('Cuídese de la electricidad', 'ul', [
      ('Nunca entre a un cuarto donde el agua pueda estar tocando enchufes, aparatos o cables.', 'illinois-flood'),
      ('No apague el interruptor si tiene que pararse en el agua para llegar. Mejor llame a la compañía de luz para que corte la electricidad en el medidor.', 'illinois-flood'),
      ('Pida a un profesional que revise cualquier aparato eléctrico que se haya mojado antes de usarlo.', 'illinois-flood'),
    ]),
    ('Seque y documente', 'ol', [
      ('Tome fotos o video de los daños antes de arreglar algo.', 'tdi-water'),
      ('Saque el agua estancada y empiece a secar. Seque las áreas y cosas mojadas en 24 a 48 horas, así en la mayoría de los casos no sale moho.', 'epa-mold'),
      ('Use ventiladores para mover aire sobre las superficies mojadas. La ventilación suele ser la mejor forma de secar.', 'agrilife-dryout'),
      ('Avise a su aseguradora lo antes posible y guarde los recibos de lo que compre. La mayoría de las pólizas cubren daños repentinos por agua, como una tubería reventada, pero casi nunca fugas lentas.', 'tdi-water'),
    ]),
   ],
   'pro': [
      ('Llame a un profesional si hay mucho daño por agua, moho en más de unos 10 pies cuadrados, o si el agua era de drenaje.', 'epa-mold'),
      ('Fort Worth Water dice que llamar a un plomero es lo más seguro con una tubería congelada, porque puede estar rota.', 'fw-pipes'),
   ],
   'faq': [
    ('¿Qué hago primero cuando revienta una tubería?', 'Cierre la llave de paso principal. En Fort Worth es la válvula de compuerta de su lado de la caja del medidor. No se meta al agua si puede estar tocando enchufes o cables.'),
    ('¿Qué tan rápido debo secar todo después de una fuga?', 'La EPA dice que seque las áreas y cosas mojadas en 24 a 48 horas. En la mayoría de los casos no sale moho si se seca así de rápido.'),
    ('¿El seguro de casa cubre una tubería reventada en Texas?', 'El Departamento de Seguros de Texas dice que la mayoría de las pólizas cubren daños repentinos por agua, como una tubería reventada, pero casi nunca los de fugas lentas.'),
   ],
   'cta': '¿No pudo pararla o no encuentra la fuga? Pida un profesional. Cuéntenos qué pasó, elija “Otro”, y le buscamos un profesional con licencia cerca, o le avisamos si todavía no tenemos uno. Si la fuga dañó paredes o techos, elija Drywall para la reparación.',
   'cta_btn': 'Pedir un profesional'}},

 {'id': 'toilet', 'job': '', 'plumbing': True,
  'en': {'route': 'how-to/fix-running-toilet/',
   'title': 'How to find and fix a running or leaking toilet',
   'desc': 'A leaky toilet can waste about 200 gallons a day. Do the food coloring test, then replace a worn flapper in five steps, from EPA WaterSense and San Antonio Water System.',
   'lede': 'A leaky toilet can waste about 200 gallons of water a day, and most leaks come from a worn flapper or a fill valve that won’t shut off. Here’s how to check yours and fix the most common cause.',
   'lede_src': 'epa-indoor',
   'need': [('Food coloring or toilet dye tablets', 'toilet leak dye tablets'), ('Replacement flapper (match your toilet model)', 'toilet flapper'), ('Sponge and towel', 'cellulose sponge')],
   'sections': [
    ('Check for a leak', 'ol', [
      ('Put a few drops of food coloring in the tank and don’t flush. If color shows up in the bowl after 10 minutes, the toilet leaks.', 'epa-fixaleak'),
      ('Most toilet leaks come from a worn-out flapper or a fill valve that isn’t working right.', 'epa-leakguide'),
      ('If the fill valve leaks, the tank overfills and water runs down the overflow pipe into the bowl. If the flapper doesn’t seal, tank water drains into the bowl.', 'saws-flapper'),
    ]),
    ('Replace the flapper', 'ol', [
      ('Turn off the water to the tank.', 'saws-flapper'),
      ('Flush to empty the tank, and note how long the chain from the flapper to the handle is.', 'saws-flapper'),
      ('Take off the old flapper and write down the toilet’s model number.', 'saws-flapper'),
      ('Buy the matching flapper. The wrong or a generic one can make the toilet use much more water.', 'saws-flapper'),
      ('Put in the new flapper, set the chain the same length, turn the water back on and test flush. Adjust the chain or water level if needed.', 'saws-flapper'),
    ]),
    ('Keep it from coming back', 'ul', [
      ('Check the flapper now and then, and replace it at least every five years.', 'epa-fixaleak'),
    ]),
   ],
   'pro': [
      ('A stuck fill valve can waste 4,300 gallons a day, so if the water won’t stop after a new flapper, get it fixed soon.', 'epa-leakguide'),
   ],
   'faq': [
    ('How do I know if my toilet is leaking?', 'Put a few drops of food coloring in the tank and wait 10 minutes without flushing. If color shows up in the bowl, it leaks.'),
    ('How much water does a running toilet waste?', 'The EPA says a leaky toilet can waste about 200 gallons a day, and a stuck fill valve can waste 4,300 gallons a day.'),
    ('Can I use any toilet flapper?', 'San Antonio Water System says to match the flapper to your toilet model, because the wrong or a generic one can make the toilet use much more water.'),
   ],
   'cta': 'Still running after a new flapper, or not sure what’s wrong? Get a pro. Tell us what’s going on, pick “Something else,” and we’ll find a licensed pro near you or tell you if we don’t have one yet.',
   'cta_btn': 'Get a pro'},
  'es': {'route': 'es/como-hacer/arreglar-inodoro-que-gotea/',
   'title': 'Cómo encontrar y arreglar un inodoro que gotea o no para de llenarse',
   'desc': 'Un inodoro con fuga puede desperdiciar unos 200 galones al día. Haga la prueba del colorante y cambie el sapito (flapper) en cinco pasos, según EPA WaterSense y San Antonio Water System.',
   'lede': 'Un inodoro con fuga puede desperdiciar unos 200 galones de agua al día, y casi siempre la causa es un sapito (flapper) gastado o una válvula de llenado que no cierra. Así puede revisar el suyo y arreglar la causa más común.',
   'lede_src': 'epa-indoor',
   'need': [('Colorante de comida o pastillas de tinte', 'toilet leak dye tablets'), ('Sapito (flapper) de repuesto para su modelo', 'toilet flapper'), ('Esponja y toalla', 'cellulose sponge')],
   'sections': [
    ('Revise si hay fuga', 'ol', [
      ('Ponga unas gotas de colorante en el tanque y no jale la cadena. Si después de 10 minutos aparece color en la taza, el inodoro tiene fuga.', 'epa-fixaleak'),
      ('La mayoría de las fugas vienen de un sapito gastado o de una válvula de llenado que no funciona bien.', 'epa-leakguide'),
      ('Si la válvula de llenado falla, el tanque se llena de más y el agua baja por el tubo de rebose a la taza. Si el sapito no sella, el agua del tanque se va a la taza.', 'saws-flapper'),
    ]),
    ('Cambie el sapito', 'ol', [
      ('Cierre el agua del tanque.', 'saws-flapper'),
      ('Jale para vaciar el tanque y fíjese qué tan larga es la cadena del sapito a la manija.', 'saws-flapper'),
      ('Quite el sapito viejo y anote el número de modelo del inodoro.', 'saws-flapper'),
      ('Compre el sapito que le corresponde. Uno equivocado o genérico puede hacer que el inodoro gaste mucha más agua.', 'saws-flapper'),
      ('Ponga el sapito nuevo, deje la cadena del mismo largo, abra el agua y pruebe. Ajuste la cadena o el nivel de agua si hace falta.', 'saws-flapper'),
    ]),
    ('Que no vuelva a pasar', 'ul', [
      ('Revise el sapito de vez en cuando y cámbielo por lo menos cada cinco años.', 'epa-fixaleak'),
    ]),
   ],
   'pro': [
      ('Una válvula de llenado atorada puede desperdiciar 4,300 galones al día, así que si el agua no para después del sapito nuevo, arréglela pronto.', 'epa-leakguide'),
   ],
   'faq': [
    ('¿Cómo sé si mi inodoro tiene fuga?', 'Ponga unas gotas de colorante en el tanque y espere 10 minutos sin jalar. Si aparece color en la taza, tiene fuga.'),
    ('¿Cuánta agua desperdicia un inodoro que no para?', 'La EPA dice que un inodoro con fuga puede desperdiciar unos 200 galones al día, y una válvula de llenado atorada 4,300 galones al día.'),
    ('¿Sirve cualquier sapito?', 'San Antonio Water System dice que use el sapito de su modelo, porque uno equivocado o genérico puede hacer que el inodoro gaste mucha más agua.'),
   ],
   'cta': '¿Sigue corriendo el agua con el sapito nuevo, o no sabe qué tiene? Pida un profesional. Cuéntenos qué pasa, elija “Otro”, y le buscamos un profesional con licencia cerca, o le avisamos si todavía no tenemos uno.',
   'cta_btn': 'Pedir un profesional'}},

 {'id': 'faucet', 'job': '', 'plumbing': True,
  'en': {'route': 'how-to/fix-dripping-faucet/',
   'title': 'How to fix a dripping faucet',
   'desc': 'A faucet dripping once a second wastes over 3,000 gallons a year. Find your faucet type and replace the washer, O-ring or cartridge, with steps from water utilities and EPA WaterSense.',
   'lede': 'A faucet dripping once a second can waste more than 3,000 gallons a year. Most drips come from a worn washer, O-ring or cartridge, and you can often swap it yourself.',
   'lede_src': 'epa-fixaleak',
   'need': [('Adjustable wrench', 'adjustable wrench'), ('Screwdriver set', 'screwdriver set'), ('Faucet washer and O-ring kit', 'faucet washer o-ring assortment'), ('Replacement cartridge (match your faucet brand)', 'faucet cartridge')],
   'sections': [
    ('Get ready', 'ol', [
      ('Shut off the water and open the taps to drain them. Tubs and showers usually have no valve of their own, so turn off the main house valve for those.', 'calgary-faucet'),
      ('Put in the drain plug or lay a towel in the sink so small parts don’t fall down the drain.', 'calgary-faucet'),
    ]),
    ('Find your faucet type', 'ul', [
      ('Compression faucets have separate hot and cold handles. Ball faucets have one lever on a ball. Disc faucets have a ceramic disc in a cartridge. Cartridge faucets have a narrow cartridge inside.', 'calgary-faucet'),
    ]),
    ('Replace the worn part', 'ol', [
      ('Take off the handle screw and handle, remove the packing and stem nuts, and unscrew the stem by hand.', 'saws-faucet'),
      ('On a compression faucet, replace the rubber washer on the bottom of the stem and the stem O-ring.', 'calgary-faucet'),
      ('On a ball faucet with a leak at the base, replace the O-rings on the faucet body. On a disc faucet, replace the inlet seals, then the cartridge if it still drips. On a cartridge faucet, replace worn O-rings on the cartridge.', 'calgary-faucet'),
      ('Check the stem threads and the seat, replace worn parts, put it back together, turn the water on and check for leaks.', 'saws-faucet'),
    ]),
   ],
   'pro': [
      ('Read your water meter before and after two hours of no water use. If it moves at all, you probably have a leak somewhere else too.', 'epa-fixaleak'),
   ],
   'faq': [
    ('How much water does a dripping faucet waste?', 'The EPA says a faucet dripping once a second can waste more than 3,000 gallons a year.'),
    ('Why does my faucet keep dripping?', 'Usually a worn washer, O-ring or cartridge. Which one depends on your faucet type: compression, ball, disc or cartridge.'),
    ('Do I need a plumber to fix a faucet in Texas?', 'Texas lets a homeowner do plumbing in their own homestead. Other plumbing work needs a licensed plumber.'),
   ],
   'cta': 'Still dripping, or the parts won’t come apart? Get a pro. Tell us about it, pick “Something else,” and we’ll find a licensed pro near you or tell you if we don’t have one yet.',
   'cta_btn': 'Get a pro'},
  'es': {'route': 'es/como-hacer/arreglar-llave-que-gotea/',
   'title': 'Cómo arreglar una llave que gotea',
   'desc': 'Una llave que gotea una vez por segundo desperdicia más de 3,000 galones al año. Identifique su tipo de llave y cambie el empaque, el O-ring o el cartucho, con pasos de compañías de agua y EPA WaterSense.',
   'lede': 'Una llave que gotea una vez por segundo puede desperdiciar más de 3,000 galones al año. Casi siempre es un empaque, un O-ring o un cartucho gastado, y muchas veces lo puede cambiar usted.',
   'lede_src': 'epa-fixaleak',
   'need': [('Llave ajustable', 'adjustable wrench'), ('Juego de desarmadores', 'screwdriver set'), ('Juego de empaques y O-rings', 'faucet washer o-ring assortment'), ('Cartucho de repuesto (de la marca de su llave)', 'faucet cartridge')],
   'sections': [
    ('Prepárese', 'ol', [
      ('Cierre el agua y abra las llaves para que se vacíen. Las tinas y regaderas casi nunca tienen llave propia, así que para esas cierre la llave principal de la casa.', 'calgary-faucet'),
      ('Ponga el tapón o una toalla en el lavabo para que no se vayan las piezas chiquitas por el desagüe.', 'calgary-faucet'),
    ]),
    ('Identifique su tipo de llave', 'ul', [
      ('Las de compresión tienen manijas separadas de agua fría y caliente. Las de bola tienen una palanca sobre una bola. Las de disco tienen un disco de cerámica en un cartucho. Las de cartucho tienen un cartucho delgado adentro.', 'calgary-faucet'),
    ]),
    ('Cambie la pieza gastada', 'ol', [
      ('Quite el tornillo y la manija, saque las tuercas del empaque y del vástago, y destornille el vástago con la mano.', 'saws-faucet'),
      ('En una llave de compresión, cambie el empaque de hule de abajo del vástago y el O-ring del vástago.', 'calgary-faucet'),
      ('En una de bola con fuga en la base, cambie los O-rings del cuerpo. En una de disco, cambie los sellos de entrada, y el cartucho si sigue goteando. En una de cartucho, cambie los O-rings gastados del cartucho.', 'calgary-faucet'),
      ('Revise la rosca del vástago y el asiento, cambie lo gastado, arme todo, abra el agua y revise que no gotee.', 'saws-faucet'),
    ]),
   ],
   'pro': [
      ('Lea el medidor de agua antes y después de dos horas sin usar agua. Si se movió, probablemente hay otra fuga en la casa.', 'epa-fixaleak'),
   ],
   'faq': [
    ('¿Cuánta agua desperdicia una llave que gotea?', 'La EPA dice que una llave que gotea una vez por segundo puede desperdiciar más de 3,000 galones al año.'),
    ('¿Por qué sigue goteando mi llave?', 'Casi siempre es un empaque, un O-ring o un cartucho gastado. Cuál depende de su tipo de llave: compresión, bola, disco o cartucho.'),
    ('¿Necesito un plomero para arreglar una llave en Texas?', 'Texas permite que el dueño haga plomería en su propia casa (homestead). Otro trabajo de plomería requiere un plomero con licencia.'),
   ],
   'cta': '¿Sigue goteando o las piezas no salen? Pida un profesional. Cuéntenos, elija “Otro”, y le buscamos un profesional con licencia cerca, o le avisamos si todavía no tenemos uno.',
   'cta_btn': 'Pedir un profesional'}},

 {'id': 'drywall', 'job': 'drywall', 'plumbing': False,
  'en': {'route': 'how-to/patch-hole-in-drywall/',
   'title': 'How to patch a small hole in drywall',
   'desc': 'Fill nail holes with joint compound, cover holes up to 3 inches with a self-adhesive patch, then sand and prime. Steps from USG, ADFORS and EPA lead-safe guidance.',
   'lede': 'Nail holes, dents and holes up to a few inches are a good first DIY repair. You’ll need joint compound or spackle, a putty knife and some patience while it dries.',
   'need': [('Joint compound or spackle', 'lightweight spackle'), ('Putty knife', 'putty knife'), ('Self-adhesive wall patch (for holes up to 3 inches)', 'drywall repair patch kit'), ('150-grit sandpaper or sanding sponge', '150 grit sanding sponge'), ('Primer', 'drywall primer'), ('Dust mask and safety glasses', 'dust mask safety glasses')],
   'sections': [
    ('Small holes and cracks', 'ol', [
      ('Wipe the area clean, then fill the hole with joint compound using a putty knife.', 'usg-repair'),
      ('For deeper holes, fill in layers and let each layer dry before adding the next.', 'ufl-holes'),
      ('Sand and prime once it’s dry.', 'usg-repair'),
    ]),
    ('Holes up to about 3 inches', 'ol', [
      ('Center a self-adhesive patch over the hole.', 'adfors-kit'),
      ('Spread spackle over the patch, and sand it smooth once it’s dry.', 'adfors-kit'),
      ('Let compound dry as the label says before sanding or adding another coat, and feather the edges a few inches past the patch so it blends in.', 'adfors-large'),
    ]),
    ('Stay safe', 'ul', [
      ('Wear a dust mask. Dust from sanding joint compound can irritate your eyes, nose, throat and lungs.', 'niosh-dust'),
      ('If your home was built before 1978, it may have lead paint. Mist the area before sanding, cover the floor with plastic, and clean up with a HEPA vacuum and wet cloths.', 'epa-lead-diy'),
    ]),
   ],
   'pro': [
      ('Bigger holes need a new piece of drywall cut in, which ADFORS rates as an advanced DIY job.', 'adfors-large'),
      ('If the wall was wet or moldy, mold may be hiding on the back of the drywall. Call a pro for mold over about 10 square feet.', 'epa-mold'),
   ],
   'faq': [
    ('How do I fix a nail hole in drywall?', 'Wipe it clean, fill it with joint compound or spackle using a putty knife, let it dry, then sand and prime.'),
    ('How big a hole can a patch kit fix?', 'ADFORS’s self-adhesive wall repair kit is made for holes up to 3 inches. Bigger holes need a new piece of drywall.'),
    ('Is it safe to sand drywall in an older house?', 'If your home was built before 1978 it may have lead paint. The EPA says to mist before sanding, cover the floor with plastic and clean up with a HEPA vacuum and wet cloths.'),
   ],
   'cta': 'Patch still showing, or the hole is bigger than your hand? Get a pro. Downstreet finds a local drywall pro, free for homeowners.',
   'cta_btn': 'Get a drywall pro'},
  'es': {'route': 'es/como-hacer/parchar-hoyo-en-drywall/',
   'title': 'Cómo parchar un hoyo chico en la pared de drywall',
   'desc': 'Rellene hoyos de clavo con compuesto, tape hoyos de hasta 3 pulgadas con un parche adhesivo, y después lije y ponga primer. Pasos de USG, ADFORS y la EPA.',
   'lede': 'Los hoyos de clavo, golpes y hoyos de unas pocas pulgadas son una buena primera reparación. Necesita compuesto o masilla, una espátula y paciencia mientras seca.',
   'need': [('Compuesto o masilla para paredes', 'lightweight spackle'), ('Espátula', 'putty knife'), ('Parche adhesivo para pared (hoyos de hasta 3 pulgadas)', 'drywall repair patch kit'), ('Lija o esponja de lija grano 150', '150 grit sanding sponge'), ('Primer', 'drywall primer'), ('Mascarilla y lentes de seguridad', 'dust mask safety glasses')],
   'sections': [
    ('Hoyos chicos y grietas', 'ol', [
      ('Limpie el área y rellene el hoyo con compuesto usando una espátula.', 'usg-repair'),
      ('En hoyos más hondos, rellene por capas y deje secar cada capa antes de la siguiente.', 'ufl-holes'),
      ('Lije y ponga primer cuando esté seco.', 'usg-repair'),
    ]),
    ('Hoyos de hasta unas 3 pulgadas', 'ol', [
      ('Centre un parche adhesivo sobre el hoyo.', 'adfors-kit'),
      ('Unte masilla sobre el parche y lije cuando esté seco.', 'adfors-kit'),
      ('Deje secar el compuesto como dice la etiqueta antes de lijar o poner otra capa, y extienda las orillas unas pulgadas más allá del parche para que no se note.', 'adfors-large'),
    ]),
    ('Cuídese', 'ul', [
      ('Use mascarilla. El polvo de lijar el compuesto puede irritar los ojos, la nariz, la garganta y los pulmones.', 'niosh-dust'),
      ('Si su casa es de antes de 1978, puede tener pintura con plomo. Rocíe agua antes de lijar, cubra el piso con plástico y limpie con una aspiradora HEPA y trapos mojados.', 'epa-lead-diy'),
    ]),
   ],
   'pro': [
      ('Los hoyos grandes necesitan cortar y poner un pedazo nuevo de drywall, que ADFORS considera trabajo avanzado.', 'adfors-large'),
      ('Si la pared estuvo mojada o con moho, el moho puede estar escondido detrás del drywall. Llame a un profesional si el moho pasa de unos 10 pies cuadrados.', 'epa-mold'),
   ],
   'faq': [
    ('¿Cómo arreglo un hoyo de clavo en el drywall?', 'Límpielo, rellénelo con compuesto o masilla con una espátula, déjelo secar, y después lije y ponga primer.'),
    ('¿Qué tan grande puede ser el hoyo para un parche?', 'El kit de parche adhesivo de ADFORS es para hoyos de hasta 3 pulgadas. Los más grandes necesitan un pedazo nuevo de drywall.'),
    ('¿Es seguro lijar drywall en una casa vieja?', 'Si su casa es de antes de 1978 puede tener pintura con plomo. La EPA dice que rocíe agua antes de lijar, cubra el piso con plástico y limpie con una aspiradora HEPA y trapos mojados.'),
   ],
   'cta': '¿Se sigue notando el parche, o el hoyo es más grande que su mano? Pida un profesional. Downstreet le consigue un profesional de drywall local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un profesional de drywall'}},
]

HOWTO_INDEX = {
 'en': {'route': 'how-to/', 'title': 'DIY home repair how-tos for Fort Worth homeowners · Downstreet',
        'heading': 'DIY home fixes', 'desc': 'Step-by-step home repairs with sourced steps and a parts list: leaking pipes, running toilets, dripping faucets and drywall holes. Stuck? Get a local pro.',
        'lede': 'Simple fixes you can try yourself, with every step from a trusted source. If you get stuck, we’ll find you a pro.'},
 'es': {'route': 'es/como-hacer/', 'title': 'Reparaciones caseras paso a paso para dueños de casa en Fort Worth · Downstreet',
        'heading': 'Arréglelo usted mismo', 'desc': 'Reparaciones paso a paso con fuentes y lista de piezas: tuberías con fuga, inodoros que no paran, llaves que gotean y hoyos en el drywall. ¿Se atoró? Pida un profesional.',
        'lede': 'Arreglos sencillos que puede intentar usted, con cada paso de una fuente confiable. Si se atora, le conseguimos un profesional.'},
}
HOWTO_LABELS = {
 'en': {'need': 'What you’ll need', 'pro': 'When to call a pro', 'howto': 'DIY fixes', 'kind': 'DIY'},
 'es': {'need': 'Lo que va a necesitar', 'pro': 'Cuándo llamar a un profesional', 'howto': 'Arréglelo usted mismo', 'kind': 'Hágalo usted'},
}


# --- More DIY how-tos (Dec 25, 2026) ---
SOURCES.update({
    'tampa-drains': ('City of Tampa Wastewater, Prevent blocked drains', 'https://www.tampa.gov/wastewater/programs/collections/prevent-blocked-drains'),
    'osu-plumbing': ('Oregon State University Extension, Home plumbing', 'https://ir.library.oregonstate.edu/xmlui/bitstream/handle/1957/19404/192HomePlumbing.pdf?sequence=1'),
    'fw-grease': ('Fort Worth Water, Grease traps', 'https://www.fortworthtexas.gov/departments/water/wastewater/grease-traps'),
    'tceq-fog': ('Texas Commission on Environmental Quality, Fats, oils and grease at home', 'https://www.tceq.texas.gov/assistance/water/wastewater/fog/home_fog.html'),
    'austin-flush': ('Austin Water, Only flush toilet paper', 'https://www.austintexas.gov/water/only-flush-toilet-paper'),
    'poison-drain': ('Poison Control, What’s in drain cleaner', 'https://poison.org/articles/whats-in-drain-cleaner'),
    'cpsc-gfci': ('U.S. Consumer Product Safety Commission, What is a GFCI?', 'https://www.cpsc.gov/s3fs-public/099_0.pdf'),
    'cpsc-gfci-test': ('U.S. Consumer Product Safety Commission, GFCI receptacles report', 'https://www.cpsc.gov/s3fs-public/gfci.pdf'),
    'esfi-gfci': ('Electrical Safety Foundation International, How to use GFCIs', 'https://www.esfi.org/wp-content/uploads/2026/01/How-to-Use-GFCIs.pdf'),
    'cpsc-wiring': ('U.S. Consumer Product Safety Commission, Guide to home wiring hazards', 'https://www.cpsc.gov/s3fs-public/518.pdf'),
    'uw-breakers': ('University of Washington EH&S, Resetting circuit breakers', 'https://ehs.washington.edu/system/files/resources/resetting-circuit-breakers.pdf'),
    'cpsc-elec-signs': ('U.S. Consumer Product Safety Commission, Electrical safety warning signs', 'https://www.cpsc.gov/s3fs-public/elecsafety.pdf'),
    'tdlr-exempt': ('Texas Department of Licensing and Regulation, Exemptions to electrician licensing', 'https://www.tdlr.texas.gov/ELECTRICIANS/exemptions.htm'),
    'usfa-appliance': ('U.S. Fire Administration, Appliance and electrical fire safety', 'https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/appliance-and-electrical/'),
    'usfa-dryer': ('U.S. Fire Administration, Clothes dryer fire safety', 'https://www.usfa.fema.gov/downloads/pdf/publications/clothes_dryer_fire_safety_flyer.pdf'),
    'nfpa-dryer': ('NFPA, Clothes dryer safety tips (via U.S. Department of Energy)', 'https://www.energy.gov/sites/prod/files/2016/06/f32/NFPA_DryerWasherSafetyTips.pdf'),
    'whirlpool-vent': ('Whirlpool, How to clean a dryer vent', 'https://www.whirlpool.com/blog/washers-and-dryers/how-to-clean-a-dryer-vent.html'),
    'cpsc-dryer': ('U.S. Consumer Product Safety Commission, Clothes dryer safety', 'https://www.cpsc.gov/s3fs-public/5022.pdf'),
    'ge-recaulk': ('GE Sealants, How to recaulk your bathtub', 'https://gesealants.com/projects-howtos/how-to-recaulk-your-bathtub-for-a-fresh-mold-free-finish/'),
    'ge-faq': ('GE Sealants, Frequently asked questions', 'https://gesealants.com/?p=14513'),
})
ELEC_NOTE = {'en': ('In Texas, electrical work needs a licensed electrician, but a person who owns and lives in the home may do work there unless a city ordinance regulates it.', 'tdlr-exempt'),
             'es': ('En Texas, el trabajo eléctrico requiere un electricista con licencia, pero quien es dueño y vive en la casa puede hacer trabajo ahí, salvo que una ordenanza de la ciudad lo regule.', 'tdlr-exempt')}

HOWTOS += [
 {'id': 'drain', 'job': '', 'plumbing': True,
  'en': {'route': 'how-to/unclog-a-drain/',
   'title': 'How to unclog a drain',
   'desc': 'Clear a slow or clogged sink, tub or toilet with a plunger, the trap and a drain snake, use drain cleaner safely, and keep grease out of your pipes. Steps from extension services and Texas water agencies.',
   'lede': 'Hair, cooking grease, food bits and wipes cause most slow or blocked drains. A plunger clears many clogs, and a drain snake handles most of the rest.',
   'lede_src': 'tampa-drains',
   'need': [('Cup plunger (sinks and tubs)', 'sink plunger'), ('Flange plunger (toilets)', 'toilet flange plunger'), ('Drain snake (hand auger)', 'drain snake auger'), ('Bucket and rubber gloves', 'rubber gloves'), ('Sink drain strainer', 'sink drain strainer')],
   'sections': [
    ('Start with a plunger', 'ol', [
      ('Stop running water into the drain until the clog is cleared, so the mess stays small.', 'tampa-drains'),
      ('Put some water in the sink or toilet bowl and set the plunger cup over the drain opening.', 'osu-plumbing'),
      ('Keep pumping until the clog pushes down or pulls up.', 'osu-plumbing'),
    ]),
    ('Clean the trap, then try a snake', 'ol', [
      ('If plunging doesn’t clear a sink, take off the trap under it and clean it out.', 'osu-plumbing'),
      ('Still clogged? Feed a drain snake in through the trap opening, since the cable usually won’t fit down the sink drain.', 'osu-plumbing'),
      ('Push the cable down the pipe while twisting it. When water flows again, pull it out, put the trap back on and flush with plenty of cold water.', 'osu-plumbing'),
    ]),
    ('If you use a drain cleaner', 'ul', [
      ('Chemical drain cleaners are a strong caustic or acid. Don’t use one on a drain that’s completely blocked, never plunge after pouring one in, and never mix two cleaners.', 'osu-plumbing'),
      ('Wear goggles and rubber gloves and pour slowly so it doesn’t splash. If someone swallows it or gets it on their skin, call Poison Control at 1-800-222-1222.', 'poison-drain'),
    ]),
    ('Keep drains clear', 'ul', [
      ('Don’t pour grease, fats or oils down the drain. They harden and narrow the pipe. Put household grease in the trash and use sink strainers.', 'fw-grease'),
      ('A garbage disposal doesn’t get rid of grease. It only grinds it smaller. Rinse greasy pans with cold water.', 'tceq-fog'),
      ('Only flush pee, poop and toilet paper. Wipes go in the trash, even ones labeled flushable.', 'austin-flush'),
    ]),
   ],
   'pro': [
      ('A clog far down the drain line may need a plumber to find and clear it.', 'tampa-drains'),
   ],
   'faq': [
    ('What’s the best way to unclog a sink?', 'Start with a plunger. If that fails, clean out the trap under the sink, then run a drain snake through the trap opening.'),
    ('Can I plunge after using drain cleaner?', 'No. Oregon State University Extension says never to use a plunger after drain cleaner is in the pipes, and never to mix two cleaners.'),
    ('Does a garbage disposal get rid of grease?', 'No. The Texas Commission on Environmental Quality says a disposal only grinds grease into smaller pieces. Put grease in the trash instead.'),
   ],
   'cta': 'Still clogged, or more than one drain is backing up? Get a pro. Tell us what’s happening, pick “Something else,” and we’ll find a licensed pro near you or tell you if we don’t have one yet.',
   'cta_btn': 'Get a pro'},
  'es': {'route': 'es/como-hacer/destapar-un-desague/',
   'title': 'Cómo destapar un desagüe',
   'desc': 'Destape un lavabo, tina o inodoro con un destapador, el sifón y una serpiente, use destapacaños con cuidado y no tire grasa al desagüe. Pasos de servicios de extensión y agencias de agua de Texas.',
   'lede': 'El pelo, la grasa de cocina, los restos de comida y las toallitas causan la mayoría de los desagües lentos o tapados. Un destapador quita muchas tapaduras, y una serpiente quita casi todas las demás.',
   'lede_src': 'tampa-drains',
   'need': [('Destapador de copa (lavabos y tinas)', 'sink plunger'), ('Destapador de brida (inodoros)', 'toilet flange plunger'), ('Serpiente para desagüe (manual)', 'drain snake auger'), ('Cubeta y guantes de hule', 'rubber gloves'), ('Coladera para lavabo', 'sink drain strainer')],
   'sections': [
    ('Empiece con el destapador', 'ol', [
      ('No eche más agua al desagüe hasta quitar la tapadura, así el problema no crece.', 'tampa-drains'),
      ('Ponga un poco de agua en el lavabo o la taza y coloque la copa del destapador sobre la boca del desagüe.', 'osu-plumbing'),
      ('Bombee hasta que la tapadura baje o suba.', 'osu-plumbing'),
    ]),
    ('Limpie el sifón y luego use la serpiente', 'ol', [
      ('Si el destapador no funciona en un lavabo, quite el sifón de abajo y límpielo.', 'osu-plumbing'),
      ('¿Sigue tapado? Meta la serpiente por la abertura del sifón, porque el cable casi nunca cabe por el desagüe del lavabo.', 'osu-plumbing'),
      ('Empuje el cable por el tubo mientras lo gira. Cuando el agua corra, sáquelo, vuelva a poner el sifón y eche bastante agua fría.', 'osu-plumbing'),
    ]),
    ('Si usa destapacaños', 'ul', [
      ('Los destapacaños químicos son cáusticos o ácidos fuertes. No los use en un desagüe totalmente tapado, nunca use el destapador después de echarlos y nunca mezcle dos productos.', 'osu-plumbing'),
      ('Use lentes y guantes de hule y vierta despacio para que no salpique. Si alguien se lo traga o le cae en la piel, llame a Control de Envenenamientos al 1-800-222-1222.', 'poison-drain'),
    ]),
    ('Mantenga los desagües limpios', 'ul', [
      ('No tire grasa, manteca ni aceite al desagüe. Se endurecen y cierran el tubo. Tire la grasa a la basura y use coladeras.', 'fw-grease'),
      ('El triturador de basura no quita la grasa, solo la hace más chiquita. Enjuague los sartenes grasosos con agua fría.', 'tceq-fog'),
      ('Solo tire al inodoro pipí, popó y papel de baño. Las toallitas van a la basura, aunque digan que se pueden tirar.', 'austin-flush'),
    ]),
   ],
   'pro': [
      ('Una tapadura muy adentro de la línea de drenaje puede necesitar un plomero para encontrarla y quitarla.', 'tampa-drains'),
   ],
   'faq': [
    ('¿Cuál es la mejor forma de destapar un lavabo?', 'Empiece con un destapador. Si no funciona, limpie el sifón de abajo y luego meta una serpiente por la abertura del sifón.'),
    ('¿Puedo usar el destapador después de un destapacaños?', 'No. La Extensión de la Universidad Estatal de Oregón dice que nunca use un destapador después de echar destapacaños, y que nunca mezcle dos productos.'),
    ('¿El triturador de basura quita la grasa?', 'No. La Comisión de Calidad Ambiental de Texas dice que el triturador solo hace la grasa más chiquita. Mejor tírela a la basura.'),
   ],
   'cta': '¿Sigue tapado o se regresa el agua en más de un desagüe? Pida un profesional. Cuéntenos qué pasa, elija “Otro”, y le buscamos un profesional con licencia cerca, o le avisamos si todavía no tenemos uno.',
   'cta_btn': 'Pedir un profesional'}},

 {'id': 'outlet', 'job': '', 'electrical': True,
  'en': {'route': 'how-to/reset-gfci-outlet-or-breaker/',
   'title': 'How to reset a tripped GFCI outlet or circuit breaker',
   'desc': 'Outlets went dead? Find and reset the GFCI, test it monthly, and reset a tripped breaker safely. Steps from the CPSC and ESFI, with the warning signs that mean calling an electrician.',
   'lede': 'When outlets suddenly go dead, the cause is often a tripped GFCI outlet or a tripped breaker. Both are quick to reset, but a breaker that keeps tripping is a warning sign.',
   'need': [('Night-light or small lamp (for testing)', 'plug in night light'), ('Flashlight', 'led flashlight'), ('GFCI outlet tester', 'gfci outlet tester')],
   'sections': [
    ('Reset a GFCI outlet', 'ol', [
      ('A GFCI cuts power when it senses a ground fault, which can happen if something gets wet.', 'esfi-gfci'),
      ('One GFCI also protects other outlets further down the same circuit. If outlets are dead, look for a GFCI nearby, like in a bathroom, kitchen, garage or outside, and press RESET.', 'cpsc-gfci'),
    ]),
    ('Test it once a month', 'ol', [
      ('Plug in a night-light and turn it on, then press TEST. The RESET button should pop out and the light should go off.', 'cpsc-gfci-test'),
      ('Press RESET to bring the power back.', 'cpsc-gfci-test'),
      ('If RESET doesn’t pop out when you press TEST, or the test or reset doesn’t work, the GFCI needs replacing.', 'esfi-gfci'),
    ]),
    ('Reset a tripped breaker', 'ol', [
      ('First find what overloaded the circuit, for example by unplugging what was running. Stand to the side of the panel and use one hand.', 'uw-breakers'),
      ('Some breakers just go back to ON. Others have to be pushed all the way to OFF first, then to ON.', 'cpsc-wiring'),
      ('Don’t keep resetting a breaker that trips again. Repeated resets can cause an arc flash or a fire.', 'uw-breakers'),
    ]),
   ],
   'pro': [
      ('Stop and get help if the panel is wet, wires show behind the breaker, more than one breaker tripped, or it keeps tripping.', 'uw-breakers'),
      ('Have a licensed electrician check your home if breakers trip often, switch plates or outlets feel hot, you smell hot plastic, or you see sparks.', 'cpsc-elec-signs'),
      ('If an outlet or switch cover is uncomfortably hot, stop using it right away.', 'cpsc-wiring'),
   ],
   'faq': [
    ('Why did half my outlets stop working?', 'Often a GFCI outlet tripped. One GFCI protects other outlets further down the same circuit, so find the GFCI nearby and press RESET.'),
    ('How often should I test a GFCI outlet?', 'The CPSC and ESFI say to test GFCIs once a month.'),
    ('What if my breaker keeps tripping?', 'Don’t keep resetting it. Repeated resets can cause an arc flash or a fire. Have a licensed electrician check it.'),
   ],
   'cta': 'Breaker keeps tripping, or an outlet is hot or sparking? Get a pro. Tell us what’s happening, pick “Something else,” and we’ll find a licensed electrician near you or tell you if we don’t have one yet.',
   'cta_btn': 'Get a pro'},
  'es': {'route': 'es/como-hacer/restablecer-enchufe-gfci-o-breaker/',
   'title': 'Cómo restablecer un enchufe GFCI o un breaker que se botó',
   'desc': '¿Se quedaron sin luz los enchufes? Encuentre y restablezca el GFCI, pruébelo cada mes y suba un breaker con seguridad. Pasos de la CPSC y ESFI, con las señales de que necesita un electricista.',
   'lede': 'Cuando los enchufes se quedan sin luz de repente, muchas veces se botó un enchufe GFCI o un breaker. Los dos se restablecen rápido, pero un breaker que se bota una y otra vez es una señal de alerta.',
   'need': [('Lamparita de noche o lámpara chica (para probar)', 'plug in night light'), ('Linterna', 'led flashlight'), ('Probador de enchufes GFCI', 'gfci outlet tester')],
   'sections': [
    ('Restablezca un enchufe GFCI', 'ol', [
      ('Un GFCI corta la luz cuando detecta una falla a tierra, que puede pasar si algo se moja.', 'esfi-gfci'),
      ('Un GFCI también protege otros enchufes más adelante en el mismo circuito. Si hay enchufes sin luz, busque un GFCI cerca, en el baño, la cocina, la cochera o afuera, y apriete RESET.', 'cpsc-gfci'),
    ]),
    ('Pruébelo una vez al mes', 'ol', [
      ('Conecte una lamparita y préndala, y apriete TEST. El botón RESET debe salir y la luz debe apagarse.', 'cpsc-gfci-test'),
      ('Apriete RESET para que regrese la luz.', 'cpsc-gfci-test'),
      ('Si RESET no sale al apretar TEST, o la prueba o el reset no funcionan, hay que cambiar el GFCI.', 'esfi-gfci'),
    ]),
    ('Suba un breaker que se botó', 'ol', [
      ('Primero encuentre qué sobrecargó el circuito, por ejemplo desconectando lo que estaba prendido. Párese a un lado del panel y use una sola mano.', 'uw-breakers'),
      ('Algunos breakers solo regresan a ON. Otros hay que bajarlos hasta OFF primero y luego subirlos a ON.', 'cpsc-wiring'),
      ('No siga subiendo un breaker que se vuelve a botar. Hacerlo una y otra vez puede causar un arco eléctrico o un incendio.', 'uw-breakers'),
    ]),
   ],
   'pro': [
      ('Pare y pida ayuda si el panel está mojado, se ven cables detrás del breaker, se botó más de uno o se sigue botando.', 'uw-breakers'),
      ('Pida a un electricista con licencia que revise su casa si los breakers se botan seguido, las tapas de enchufes o apagadores están calientes, huele a plástico quemado o ve chispas.', 'cpsc-elec-signs'),
      ('Si la tapa de un enchufe o apagador está muy caliente, deje de usarlo de inmediato.', 'cpsc-wiring'),
   ],
   'faq': [
    ('¿Por qué dejaron de funcionar la mitad de mis enchufes?', 'Muchas veces se botó un enchufe GFCI. Un GFCI protege otros enchufes más adelante en el mismo circuito, así que busque el GFCI cercano y apriete RESET.'),
    ('¿Cada cuánto debo probar un enchufe GFCI?', 'La CPSC y ESFI dicen que pruebe los GFCI una vez al mes.'),
    ('¿Qué hago si el breaker se sigue botando?', 'No lo siga subiendo. Hacerlo una y otra vez puede causar un arco eléctrico o un incendio. Pida a un electricista con licencia que lo revise.'),
   ],
   'cta': '¿El breaker se sigue botando, o un enchufe está caliente o echa chispas? Pida un profesional. Cuéntenos qué pasa, elija “Otro”, y le buscamos un electricista con licencia cerca, o le avisamos si todavía no tenemos uno.',
   'cta_btn': 'Pedir un profesional'}},

 {'id': 'dryer', 'job': 'appliance-repair',
  'en': {'route': 'how-to/clean-dryer-vent/',
   'title': 'How to clean your dryer vent and lint trap',
   'desc': 'Failure to clean is the leading cause of home dryer fires. Clean the lint filter every load and the vent at least once a year, with steps from the U.S. Fire Administration, NFPA, CPSC and Whirlpool.',
   'lede': 'Failure to clean was the leading factor in home clothes dryer fires from 2018 to 2020. Cleaning the lint filter every load and the vent once a year cuts that risk, and your clothes dry faster too.',
   'lede_src': 'usfa-appliance',
   'need': [('Dryer vent cleaning brush kit', 'dryer vent cleaning kit'), ('Vacuum with hose attachment', 'shop vacuum hose attachment'), ('Foil tape or hose clamps', 'dryer vent clamp'), ('Rigid or semi-rigid metal vent duct', 'semi rigid aluminum dryer duct')],
   'sections': [
    ('Every load', 'ul', [
      ('Never run the dryer without its lint filter, and clean the filter before or after every load.', 'usfa-dryer'),
      ('Clean out lint that builds up at the back of the dryer too.', 'usfa-dryer'),
    ]),
    ('Clean the vent', 'ol', [
      ('Unplug the dryer. On a gas dryer, close the gas shut-off valve first. Whirlpool suggests a pro for gas models.', 'whirlpool-vent'),
      ('Pull the dryer about a foot from the wall, take off the clamps or tape holding the vent hose, and brush and vacuum lint out of both ends.', 'whirlpool-vent'),
      ('Outside, take off the vent cover, brush and vacuum the duct, and put the cover back.', 'whirlpool-vent'),
      ('Reconnect the hose, plug the dryer back in, and run an empty cycle for 10 to 15 minutes to blow out leftover dust.', 'whirlpool-vent'),
      ('Make sure the outside vent flap opens while the dryer runs, and the duct behind it isn’t crushed or kinked.', 'usfa-dryer'),
    ]),
    ('Signs it’s clogged', 'ul', [
      ('Clothes take longer to dry, the dryer gets hot to the touch, or you smell burning.', 'whirlpool-vent'),
      ('Little or no air comes out of the outside vent while the dryer runs.', 'cpsc-dryer'),
    ]),
    ('Keep it safe', 'ul', [
      ('Replace plastic or foil accordion duct with rigid or semi-rigid metal duct, which traps less lint and doesn’t crush as easily.', 'cpsc-dryer'),
      ('Clean the vent pipe at least once a year, and don’t leave the dryer running when you leave home or go to bed.', 'nfpa-dryer'),
      ('Plug the dryer straight into a wall outlet, never an extension cord.', 'usfa-appliance'),
    ]),
   ],
   'pro': [
      ('On a gas dryer, have a professional check that the gas line and connections aren’t leaking.', 'nfpa-dryer'),
      ('NFPA says you can also hire a lint removal service to clean the vent.', 'nfpa-dryer'),
   ],
   'faq': [
    ('How often should I clean my dryer vent?', 'NFPA says to clean the vent pipe at least once a year, and sooner if drying takes noticeably longer. Clean the lint filter every load.'),
    ('What’s the leading cause of dryer fires?', 'Failure to clean. The U.S. Fire Administration says it was the leading factor in home clothes dryer fires from 2018 to 2020.'),
    ('Is foil dryer duct safe?', 'The CPSC recommends rigid or semi-rigid metal duct instead of plastic or foil accordion duct, which traps lint and crushes more easily.'),
   ],
   'cta': 'Still slow to dry after cleaning, or it’s a gas dryer? Get a pro. Downstreet finds a local appliance repair pro, free for homeowners.',
   'cta_btn': 'Get an appliance pro'},
  'es': {'route': 'es/como-hacer/limpiar-ducto-de-secadora/',
   'title': 'Cómo limpiar el ducto y el filtro de pelusa de la secadora',
   'desc': 'No limpiarla es la causa principal de incendios de secadoras en casa. Limpie el filtro en cada carga y el ducto por lo menos una vez al año, con pasos de la Administración de Incendios de EE. UU., NFPA, CPSC y Whirlpool.',
   'lede': 'No limpiarla fue el factor principal en los incendios de secadoras en casas de 2018 a 2020. Limpiar el filtro de pelusa en cada carga y el ducto una vez al año baja ese riesgo, y la ropa seca más rápido.',
   'lede_src': 'usfa-appliance',
   'need': [('Kit de cepillos para ducto de secadora', 'dryer vent cleaning kit'), ('Aspiradora con manguera', 'shop vacuum hose attachment'), ('Cinta de aluminio o abrazaderas', 'dryer vent clamp'), ('Ducto de metal rígido o semirrígido', 'semi rigid aluminum dryer duct')],
   'sections': [
    ('En cada carga', 'ul', [
      ('Nunca use la secadora sin el filtro de pelusa, y límpielo antes o después de cada carga.', 'usfa-dryer'),
      ('Limpie también la pelusa que se junta atrás de la secadora.', 'usfa-dryer'),
    ]),
    ('Limpie el ducto', 'ol', [
      ('Desconecte la secadora. Si es de gas, cierre primero la llave del gas. Whirlpool sugiere un profesional para las de gas.', 'whirlpool-vent'),
      ('Separe la secadora como un pie de la pared, quite las abrazaderas o la cinta de la manguera, y cepille y aspire la pelusa de los dos lados.', 'whirlpool-vent'),
      ('Afuera, quite la tapa del ducto, cepille y aspire, y vuelva a poner la tapa.', 'whirlpool-vent'),
      ('Conecte la manguera, enchufe la secadora y córrala vacía de 10 a 15 minutos para sacar el polvo que quedó.', 'whirlpool-vent'),
      ('Revise que la tapa de afuera se abra con la secadora prendida y que el ducto de atrás no esté aplastado ni doblado.', 'usfa-dryer'),
    ]),
    ('Señales de que está tapado', 'ul', [
      ('La ropa tarda más en secar, la secadora se calienta por fuera o huele a quemado.', 'whirlpool-vent'),
      ('Sale poco o nada de aire por el ducto de afuera con la secadora prendida.', 'cpsc-dryer'),
    ]),
    ('Úsela con seguridad', 'ul', [
      ('Cambie el ducto de plástico o aluminio tipo acordeón por uno de metal rígido o semirrígido, que junta menos pelusa y no se aplasta tan fácil.', 'cpsc-dryer'),
      ('Limpie el tubo del ducto por lo menos una vez al año, y no deje la secadora prendida cuando salga o se vaya a dormir.', 'nfpa-dryer'),
      ('Conecte la secadora directo a la pared, nunca a una extensión.', 'usfa-appliance'),
    ]),
   ],
   'pro': [
      ('Si su secadora es de gas, pida a un profesional que revise que la línea y las conexiones de gas no tengan fugas.', 'nfpa-dryer'),
      ('NFPA dice que también puede contratar un servicio para limpiar la pelusa del ducto.', 'nfpa-dryer'),
   ],
   'faq': [
    ('¿Cada cuánto debo limpiar el ducto de la secadora?', 'NFPA dice que limpie el tubo del ducto por lo menos una vez al año, y antes si la ropa tarda más en secar. Limpie el filtro en cada carga.'),
    ('¿Cuál es la causa principal de incendios de secadoras?', 'No limpiarla. La Administración de Incendios de EE. UU. dice que fue el factor principal en los incendios de secadoras en casas de 2018 a 2020.'),
    ('¿Es seguro el ducto de aluminio tipo acordeón?', 'La CPSC recomienda ducto de metal rígido o semirrígido en lugar de plástico o aluminio tipo acordeón, que junta pelusa y se aplasta más fácil.'),
   ],
   'cta': '¿Sigue tardando en secar después de limpiarla, o es de gas? Pida un profesional. Downstreet le consigue un técnico de electrodomésticos local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un técnico'}},

 {'id': 'caulk', 'job': 'handyman',
  'en': {'route': 'how-to/recaulk-tub-or-shower/',
   'title': 'How to re-caulk a tub or shower',
   'desc': 'Remove old caulk, clean off mold, lay a new bead of silicone and let it cure 24 hours. Steps from GE Sealants and EPA mold guidance.',
   'lede': 'Cracked or moldy caulk lets water behind your tub and tile. Re-caulking takes an afternoon plus a day for the caulk to cure.',
   'need': [('Caulk removal tool or utility knife', 'caulk removal tool'), ('100% silicone kitchen and bath caulk', 'silicone kitchen bath caulk'), ('Caulk gun', 'caulk gun'), ('Painter’s tape', 'painters tape'), ('Rubbing alcohol and clean rags', 'isopropyl alcohol')],
   'sections': [
    ('Take out the old caulk', 'ol', [
      ('Cut along both edges of the old caulk and lift the whole bead out. A caulk removal tool helps.', 'ge-recaulk'),
      ('Get all of the old caulk out before you put on new caulk.', 'ge-faq'),
    ]),
    ('Clean and dry the joint', 'ol', [
      ('Don’t caulk over mold. Scrub mold off hard surfaces with detergent and water, and let them dry completely.', 'epa-mold'),
      ('Wipe the joint with rubbing alcohol or a mold-resistant cleaner, then let it dry fully.', 'ge-recaulk'),
      ('Mold-resistant caulk helps stop new growth, but it won’t kill mold that’s already there.', 'ge-faq'),
    ]),
    ('Lay the new bead', 'ol', [
      ('Use 100% silicone kitchen-and-bath sealant, which flexes with movement.', 'ge-recaulk'),
      ('For neat lines, press painter’s tape about 1/8 inch from each side of the joint.', 'ge-recaulk'),
      ('Squeeze out one steady, continuous bead along the joint, then smooth it with a tool or gloved fingertip within a few minutes.', 'ge-recaulk'),
      ('Don’t touch it or get it wet for 24 hours.', 'ge-recaulk'),
    ]),
    ('Keep mold away', 'ul', [
      ('Run the bathroom fan or open a window when you shower.', 'epa-mold'),
    ]),
   ],
   'pro': [
      ('Call a pro if mold covers more than about 10 square feet or there’s a lot of water damage.', 'epa-mold'),
   ],
   'faq': [
    ('What caulk should I use around a tub?', 'GE Sealants recommends 100% silicone kitchen-and-bath sealant, which flexes with movement.'),
    ('Can I caulk over old caulk or mold?', 'No. Remove all the old caulk, and the EPA says not to caulk over mold. Scrub it off and let the surface dry first.'),
    ('How long before I can shower after caulking?', 'GE says not to touch the new caulk or get it wet for 24 hours.'),
   ],
   'cta': 'Caulk keeps cracking, or the wall behind the tile feels soft? Get a pro. Downstreet finds a local handyman, free for homeowners.',
   'cta_btn': 'Get a handyman'},
  'es': {'route': 'es/como-hacer/cambiar-sellador-tina-o-regadera/',
   'title': 'Cómo cambiar el sellador de la tina o la regadera',
   'desc': 'Quite el sellador viejo, limpie el moho, ponga una línea nueva de silicón y déjelo curar 24 horas. Pasos de GE Sealants y la guía de moho de la EPA.',
   'lede': 'El sellador agrietado o con moho deja pasar agua detrás de la tina y los azulejos. Cambiarlo toma una tarde más un día para que cure.',
   'need': [('Herramienta para quitar sellador o navaja', 'caulk removal tool'), ('Silicón 100% para cocina y baño', 'silicone kitchen bath caulk'), ('Pistola para sellador', 'caulk gun'), ('Cinta de pintor', 'painters tape'), ('Alcohol y trapos limpios', 'isopropyl alcohol')],
   'sections': [
    ('Quite el sellador viejo', 'ol', [
      ('Corte por las dos orillas del sellador viejo y saque toda la línea. Una herramienta para quitar sellador ayuda.', 'ge-recaulk'),
      ('Quite todo el sellador viejo antes de poner el nuevo.', 'ge-faq'),
    ]),
    ('Limpie y seque la junta', 'ol', [
      ('No selle encima del moho. Talle el moho de las superficies duras con detergente y agua, y déjelas secar por completo.', 'epa-mold'),
      ('Limpie la junta con alcohol o un limpiador contra moho, y déjela secar bien.', 'ge-recaulk'),
      ('El sellador resistente al moho ayuda a que no salga más, pero no mata el moho que ya está.', 'ge-faq'),
    ]),
    ('Ponga la línea nueva', 'ol', [
      ('Use sellador 100% silicón para cocina y baño, que se flexiona con el movimiento.', 'ge-recaulk'),
      ('Para líneas parejas, pegue cinta de pintor a 1/8 de pulgada de cada lado de la junta.', 'ge-recaulk'),
      ('Saque una línea pareja y continua a lo largo de la junta, y alísela con una herramienta o un dedo con guante en pocos minutos.', 'ge-recaulk'),
      ('No lo toque ni lo moje por 24 horas.', 'ge-recaulk'),
    ]),
    ('Que no regrese el moho', 'ul', [
      ('Prenda el extractor del baño o abra una ventana cuando se bañe.', 'epa-mold'),
    ]),
   ],
   'pro': [
      ('Llame a un profesional si el moho pasa de unos 10 pies cuadrados o hay mucho daño por agua.', 'epa-mold'),
   ],
   'faq': [
    ('¿Qué sellador uso alrededor de la tina?', 'GE Sealants recomienda sellador 100% silicón para cocina y baño, que se flexiona con el movimiento.'),
    ('¿Puedo sellar encima del sellador viejo o del moho?', 'No. Quite todo el sellador viejo, y la EPA dice que no selle encima del moho. Tállelo y deje secar la superficie primero.'),
    ('¿Cuánto tengo que esperar para bañarme después de sellar?', 'GE dice que no toque ni moje el sellador nuevo por 24 horas.'),
   ],
   'cta': '¿El sellador se sigue agrietando, o la pared detrás del azulejo se siente blanda? Pida un profesional. Downstreet le consigue un handyman local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un handyman'}},
]
HOWTO_INDEX['en']['desc'] = 'Step-by-step home repairs with sourced steps and parts lists: leaking pipes, clogged drains, running toilets, dripping faucets, dead outlets, dryer vents, caulking and drywall holes. Stuck? Get a local pro.'
HOWTO_INDEX['es']['desc'] = 'Reparaciones paso a paso con fuentes y lista de piezas: tuberías con fuga, desagües tapados, inodoros, llaves que gotean, enchufes sin luz, ductos de secadora, sellador y hoyos en el drywall. ¿Se atoró? Pida un profesional.'
