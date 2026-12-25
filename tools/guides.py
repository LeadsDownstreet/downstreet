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

 {'id': 'freeze', 'lede_src': 'nws-2021', 'job': 'insulation', 'season': {'en': 'Winter', 'es': 'Invierno'},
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
