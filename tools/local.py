# -*- coding: utf-8 -*-
"""Local service pages for Downstreet (homeowner side): one trade in one city, English and Spanish.

Each page carries that city's own rules or conditions, tied to a source checked on Dec 25, 2026,
so the pages aren't copies of each other. Cost figures carry their own source, date and area. tools/build.py turns these into static pages under
/local/ and /es/local/, with Service, BreadcrumbList and FAQPage structured data, and links each
one from its city card and its trade page. Keep Downstreet's promises to what the site says.
"""

SOURCES = {
    'arl-reroof': ('City of Arlington, Roofing replacement permits and inspections', 'https://www.arlingtontx.gov/files/assets/city/v/2/planning-and-development-services/documents/permitting-amp-inspections/roofing-replacement-permits-inspections.pdf'),
    'arl-roofer-tips': ('City of Arlington, Who’s on your roof?', 'https://arlingtontx.gov/city_hall/departments/planning_development_services/information_center/tips_for_choosing_a_roofing_contractor'),
    'nws-arl-2012': ('National Weather Service Fort Worth, Kennedale-Arlington tornado', 'https://www.weather.gov/fwd/april32012kennedalearlington'),
    'nws-mayfest': ('National Weather Service Fort Worth, 1995 Mayfest storm', 'https://www.weather.gov/fwd/mayfest15'),
    'fw-roof-faq': ('City of Fort Worth, Residential re-roofing FAQ', 'https://www.fortworthtexas.gov/files/assets/public/development-services/documents/roofing-faq.pdf'),
    'fw-res-permits': ('City of Fort Worth, Residential permitting', 'https://fortworthtexas.gov/departments/development-services/permits/residential-information'),
    'fw-waterways': ('City of Fort Worth, Waterways and climate', 'https://www.fortworthtexas.gov/files/assets/public/development-services/documents/historic/resources/waterways-and-climate.pdf'),
    'texas811': ('Texas811, Homeowners', 'https://texas811.org/homeowner'),
    'arl-diy-permits': ('City of Arlington, Do I need a permit? A DIY guide', 'https://arlingtontx.gov/news/my_arlington_t_x/news_stories/diy_permit_guide'),
    'arl-permit-list': ('City of Arlington, Do I need a permit?', 'https://arlingtontx.gov/files/assets/city/v/1/code-compliance/documents/get-involved-code-compliance/do-i-need-a-permit.pdf'),
    'gv-wqr': ('City of Grapevine 2024 Water Quality Report', 'https://grapevinetexas.gov/DocumentCenter/View/11501/Water-Quality-Report-24-Final'),
    'usgs-hardness': ('U.S. Geological Survey, Hardness of water', 'https://www.usgs.gov/water-science-school/science/hardness-water'),
    'angi-roof-new': ('Angi, Roof replacement cost in Dallas, updated August 4, 2026', 'https://www.angi.com/articles/how-much-does-roof-replacement-cost/tx/dallas'),
    'angi-roof-fix': ('Angi, Roof repair cost in Dallas, updated July 9, 2026', 'https://www.angi.com/articles/roof-repair-cost/tx/dallas'),
    'nw-fence': ('NerdWallet, Cost to install a fence, updated July 10, 2025', 'https://www.nerdwallet.com/article/mortgages/cost-to-install-a-fence'),
    'nw-found': ('NerdWallet, Foundation repair cost, updated February 25, 2026', 'https://www.nerdwallet.com/home-ownership/home-improvement/learn/foundation-repair-cost'),
    'tceq-wts': ('Texas Commission on Environmental Quality, Water treatment specialist license', 'https://www.tceq.texas.gov/licensing/licenses/wtslic'),
}

# city must match a city in src/cities.json; trade is the key in src/trades.json; job is the ?job= word.
LOCAL = [
 {'id': 'roof-arlington', 'city': 'Arlington', 'trade': 'roof', 'job': 'roofing', 'lede_src': 'nws-arl-2012',
  'en': {'route': 'local/roof-repair-arlington-tx/',
   'title': 'Roof repair and replacement in Arlington, TX',
   'desc': 'What Arlington homeowners should know before a re-roof: when the city needs a permit, who can pull it, inspections and the city’s tips on hiring a roofer.',
   'lede': 'Storms are part of life in Arlington. In April 2012 an EF-2 tornado ran from Kennedale into Arlington and damaged homes. Here’s what the city’s rules say before your roof gets fixed or replaced.',
   'sections': [
    ('When Arlington needs a permit', [
      ('Replacing roof covering needs a building permit, unless the replacement is 10 percent or less of the roof.', 'arl-reroof'),
      ('Even a re-roof that doesn’t need a permit has to meet code.', 'arl-reroof'),
      ('The owner, a contractor or an authorized agent can apply, and every contractor must be registered with the city.', 'arl-reroof'),
      ('The permit has to be issued and posted at the house before work starts.', 'arl-reroof'),
    ]),
    ('What the city checks', [
      ('Old layers usually come off down to the sheathing. A new layer can’t go over a roof that’s water-soaked, worn out or already has two or more layers.', 'arl-reroof'),
      ('Damaged decking must be replaced, and the contractor decides how much is damaged.', 'arl-reroof'),
      ('For the final inspection, the city can inspect from the attic, or the contractor can upload a notarized final roof inspection affidavit.', 'arl-reroof'),
    ]),
    ('Hiring a roofer in Arlington', [
      ('Make sure your roofer gets the permit and posts it on the front of the house.', 'arl-roofer-tips'),
      ('Be careful if a roofer asks you to pull the permit yourself as an owner-builder, or says skipping the permit saves money.', 'arl-roofer-tips'),
      ('Ask for lien releases from the roofer’s subcontractors and suppliers.', 'arl-roofer-tips'),
      ('It’s illegal in Texas for a roofer to offer to waive, rebate or pay your deductible.', 'tdi-roofscam'),
    ]),
   ],
   'faq': [
    ('Do I need a permit to replace my roof in Arlington, TX?', 'Yes, unless the replacement is 10 percent or less of the roof. The permit has to be posted at the house before work starts.'),
    ('Who can pull a roofing permit in Arlington?', 'The owner, a contractor or an authorized agent can apply. Every contractor must be registered with the City of Arlington.'),
    ('Can new shingles go over my old roof in Arlington?', 'Usually not. Old layers come off down to the sheathing, and a new layer can’t go over a roof that’s water-soaked, worn out or already has two or more layers.'),
   ],
   'cta': 'Need a roofer in Arlington? Downstreet finds a local one for you, free for homeowners.',
   'cta_btn': 'Get a roofer'},
  'es': {'route': 'es/local/reparacion-de-techos-arlington-tx/',
   'title': 'Reparación y cambio de techos en Arlington, TX',
   'desc': 'Lo que los dueños de casa en Arlington deben saber antes de cambiar el techo: cuándo pide permiso la ciudad, quién lo saca, inspecciones y consejos para contratar.',
   'lede': 'Las tormentas son parte de la vida en Arlington. En abril de 2012 un tornado EF-2 pasó de Kennedale a Arlington y dañó casas. Esto dicen las reglas de la ciudad antes de reparar o cambiar su techo.',
   'sections': [
    ('Cuándo pide permiso Arlington', [
      ('Cambiar el material del techo necesita permiso de construcción, salvo que el cambio sea del 10 por ciento del techo o menos.', 'arl-reroof'),
      ('Aun sin permiso, el trabajo tiene que cumplir el código.', 'arl-reroof'),
      ('Puede pedirlo el dueño, un contratista o un agente autorizado, y todo contratista debe estar registrado con la ciudad.', 'arl-reroof'),
      ('El permiso tiene que estar emitido y puesto en la casa antes de empezar.', 'arl-reroof'),
    ]),
    ('Lo que revisa la ciudad', [
      ('Las capas viejas normalmente se quitan hasta la base de madera. No se puede poner una capa nueva sobre un techo mojado, deteriorado o que ya tiene dos capas o más.', 'arl-reroof'),
      ('La madera dañada se tiene que cambiar, y el contratista decide cuánta está dañada.', 'arl-reroof'),
      ('Para la inspección final, la ciudad puede revisar desde el ático, o el contratista puede subir una declaración notariada de inspección final del techo.', 'arl-reroof'),
    ]),
    ('Cómo contratar un techador en Arlington', [
      ('Asegúrese de que el techador saque el permiso y lo ponga al frente de la casa.', 'arl-roofer-tips'),
      ('Tenga cuidado si un techador le pide que usted saque el permiso como dueño-constructor, o le dice que sin permiso sale más barato.', 'arl-roofer-tips'),
      ('Pida liberaciones de gravamen de los subcontratistas y proveedores del techador.', 'arl-roofer-tips'),
      ('En Texas es ilegal que un techador le ofrezca perdonarle, devolverle o pagarle el deducible.', 'tdi-roofscam'),
    ]),
   ],
   'faq': [
    ('¿Necesito permiso para cambiar el techo en Arlington, TX?', 'Sí, salvo que el cambio sea del 10 por ciento del techo o menos. El permiso tiene que estar puesto en la casa antes de empezar.'),
    ('¿Quién puede sacar un permiso de techo en Arlington?', 'El dueño, un contratista o un agente autorizado. Todo contratista debe estar registrado con la ciudad de Arlington.'),
    ('¿Se pueden poner tejas nuevas sobre el techo viejo en Arlington?', 'Normalmente no. Las capas viejas se quitan hasta la base de madera, y no se puede poner una capa nueva sobre un techo mojado, deteriorado o que ya tiene dos capas o más.'),
   ],
   'cta': '¿Necesita un techador en Arlington? Downstreet le consigue uno local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un techador'}},

 {'id': 'roof-fort-worth', 'city': 'Fort Worth', 'trade': 'roof', 'job': 'roofing', 'lede_src': 'nws-mayfest',
  'en': {'route': 'local/roof-repair-fort-worth-tx/',
   'title': 'Roof repair and replacement in Fort Worth, TX',
   'desc': 'Fort Worth’s re-roofing rules in plain words: when shingles need no permit, when decking does, drip edges, crickets and who can pull the permit.',
   'lede': 'Fort Worth knows hail. The 1995 Mayfest storm dropped hail up to softball size on the city. Here’s what Fort Worth’s rules say about re-roofing a house.',
   'sections': [
    ('When Fort Worth needs a permit', [
      ('Replacing only the shingles on a one- or two-family house, with no decking replaced, doesn’t need a permit.', 'fw-roof-faq'),
      ('Replacing any decking, sheathing boards or rafters does need a building permit.', 'fw-res-permits'),
      ('Shingle work still has a limit on how many layers a roof can have.', 'fw-res-permits'),
      ('To pull a permit, you need to be a registered building contractor or qualify for a homestead permit on the home you own and live in.', 'fw-res-permits'),
    ]),
    ('What a Fort Worth re-roof has to include', [
      ('Crickets and drip edges are required when re-roofing, even if the old roof didn’t have them.', 'fw-roof-faq'),
      ('A new layer of decking can’t go on top of old decking.', 'fw-roof-faq'),
      ('Sheathing in good condition doesn’t have to be replaced just because the code changed.', 'fw-roof-faq'),
      ('Fort Worth doesn’t require an ice barrier underlayment.', 'fw-roof-faq'),
    ]),
    ('After a hail storm', [
      ('File your insurance claim as soon as you can, and take photos and video of the damage.', 'tdi-hail'),
      ('It’s illegal in Texas for a roofer to offer to waive, rebate or pay your deductible.', 'tdi-roofscam'),
    ]),
   ],
   'faq': [
    ('Do I need a permit to replace shingles in Fort Worth?', 'Not if you replace only the shingles on a one- or two-family house. Replacing any decking needs a building permit.'),
    ('Does Fort Worth require drip edge on a new roof?', 'Yes. Fort Worth requires drip edges and crickets when re-roofing, even if the old roof didn’t have them.'),
    ('Can a homeowner pull a roofing permit in Fort Worth?', 'Yes, with a homestead permit for the home you own and live in. Otherwise the applicant must be a registered building contractor.'),
   ],
   'cta': 'Need a roofer in Fort Worth? Downstreet finds a local one for you, free for homeowners.',
   'cta_btn': 'Get a roofer'},
  'es': {'route': 'es/local/reparacion-de-techos-fort-worth-tx/',
   'title': 'Reparación y cambio de techos en Fort Worth, TX',
   'desc': 'Las reglas de Fort Worth para cambiar techos en palabras claras: cuándo las tejas no necesitan permiso, cuándo la madera sí, bordes de goteo, crickets y quién saca el permiso.',
   'lede': 'Fort Worth conoce el granizo. La tormenta de Mayfest de 1995 dejó caer granizo del tamaño de una pelota de softbol en la ciudad. Esto dicen las reglas de Fort Worth sobre cambiar el techo de una casa.',
   'sections': [
    ('Cuándo pide permiso Fort Worth', [
      ('Cambiar solo las tejas de una casa para una o dos familias, sin cambiar la madera, no necesita permiso.', 'fw-roof-faq'),
      ('Cambiar cualquier parte de la madera del techo, tablas o vigas sí necesita permiso de construcción.', 'fw-res-permits'),
      ('Aun cambiando solo tejas, hay un límite de cuántas capas puede tener el techo.', 'fw-res-permits'),
      ('Para sacar un permiso, tiene que ser contratista registrado o calificar para un permiso de homestead en la casa que es suya y donde vive.', 'fw-res-permits'),
    ]),
    ('Lo que debe incluir un techo nuevo en Fort Worth', [
      ('Al cambiar el techo se exigen crickets y bordes de goteo, aunque el techo viejo no los tuviera.', 'fw-roof-faq'),
      ('No se puede poner una capa nueva de madera encima de la vieja.', 'fw-roof-faq'),
      ('La madera en buen estado no se tiene que cambiar solo porque cambió el código.', 'fw-roof-faq'),
      ('Fort Worth no exige una barrera contra hielo debajo de las tejas.', 'fw-roof-faq'),
    ]),
    ('Después de una granizada', [
      ('Haga su reclamo al seguro lo antes posible, y tome fotos y video de los daños.', 'tdi-hail'),
      ('En Texas es ilegal que un techador le ofrezca perdonarle, devolverle o pagarle el deducible.', 'tdi-roofscam'),
    ]),
   ],
   'faq': [
    ('¿Necesito permiso para cambiar tejas en Fort Worth?', 'No, si solo cambia las tejas de una casa para una o dos familias. Cambiar cualquier parte de la madera necesita permiso de construcción.'),
    ('¿Fort Worth exige borde de goteo en un techo nuevo?', 'Sí. Fort Worth exige bordes de goteo y crickets al cambiar el techo, aunque el techo viejo no los tuviera.'),
    ('¿Un dueño de casa puede sacar un permiso de techo en Fort Worth?', 'Sí, con un permiso de homestead para la casa que es suya y donde vive. Si no, tiene que ser un contratista registrado.'),
   ],
   'cta': '¿Necesita un techador en Fort Worth? Downstreet le consigue uno local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un techador'}},

 {'id': 'foundation-fort-worth', 'city': 'Fort Worth', 'trade': 'found', 'job': 'foundation', 'lede_src': 'fw-waterways',
  'en': {'route': 'local/foundation-repair-fort-worth-tx/',
   'title': 'Foundation repair in Fort Worth, TX',
   'desc': 'Why Fort Worth foundations move, the warning signs, and the city’s rule that every residential foundation repair needs a permit and engineered plans.',
   'lede': 'West Fort Worth sits on heavy, dark prairie soil over hard limestone, and the east side has lighter, stony, sandy soil. Here’s what that means for foundations and what the city requires before a repair.',
   'sections': [
    ('Why Fort Worth foundations move', [
      ('Expansive clay sits under most Dallas-Fort Worth homes. When it dries out and shrinks, foundations can settle.', 'dmn-clay'),
      ('When the soil under a foundation gets wet again, it swells. Those ups and downs can damage foundations and walls.', 'asce-shrink'),
      ('Watch for stair-step cracks in brick, doors and windows that stick, cracks above doors and windows, and floor cracks 1/16 inch wide or wider.', 'asce-shrink'),
    ]),
    ('Fort Worth’s permit rule', [
      ('Every foundation repair on a house in Fort Worth needs a building permit and engineered plans.', 'fw-res-permits'),
      ('To pull it, you need to be a registered building contractor or qualify for a homestead permit on the home you own and live in.', 'fw-res-permits'),
      ('Ask any foundation company whether it will get the permit and who the engineer is before you sign.', 'fw-res-permits'),
    ]),
    ('Keeping soil moisture even', [
      ('Fort Worth allows hand watering any time, and its drip irrigation rules are meant in part to protect foundations. Sprinklers can’t run from 10 a.m. to 6 p.m.', 'fw-watering'),
      ('Most Texas home policies don’t cover earth movement. Foundation coverage is usually a paid add-on, so check your policy.', 'tdi-home'),
    ]),
   ],
   'faq': [
    ('Do I need a permit for foundation repair in Fort Worth?', 'Yes. Fort Worth requires a building permit and engineered plans for every foundation repair on a house.'),
    ('Why do foundations crack in Fort Worth?', 'Expansive clay under most Dallas-Fort Worth homes shrinks when it dries and swells when it gets wet, and that movement can crack foundations and walls.'),
    ('Can I water my foundation during Fort Worth watering limits?', 'Yes. Hand watering is allowed any time, and the city’s drip irrigation rules are meant in part to protect foundations.'),
   ],
   'cta': 'Seeing cracks or sticking doors in Fort Worth? Downstreet finds a local foundation pro, free for homeowners.',
   'cta_btn': 'Get a foundation pro'},
  'es': {'route': 'es/local/reparacion-de-cimientos-fort-worth-tx/',
   'title': 'Reparación de cimientos en Fort Worth, TX',
   'desc': 'Por qué se mueven los cimientos en Fort Worth, las señales de alerta y la regla de la ciudad: toda reparación de cimientos de casa necesita permiso y planos de ingeniero.',
   'lede': 'El oeste de Fort Worth está sobre suelo de pradera pesado y oscuro encima de roca caliza dura, y el este tiene suelo más ligero, pedregoso y arenoso. Esto significa para los cimientos, y esto pide la ciudad antes de una reparación.',
   'sections': [
    ('Por qué se mueven los cimientos en Fort Worth', [
      ('Bajo la mayoría de las casas de Dallas-Fort Worth hay arcilla expansiva. Cuando se seca y se encoge, los cimientos pueden asentarse.', 'dmn-clay'),
      ('Cuando el suelo bajo los cimientos se vuelve a mojar, se hincha. Esos cambios pueden dañar cimientos y paredes.', 'asce-shrink'),
      ('Fíjese en grietas en escalera en el ladrillo, puertas y ventanas que se atoran, grietas arriba de puertas y ventanas, y grietas en el piso de 1/16 de pulgada o más.', 'asce-shrink'),
    ]),
    ('La regla de permisos de Fort Worth', [
      ('Toda reparación de cimientos de una casa en Fort Worth necesita permiso de construcción y planos de ingeniero.', 'fw-res-permits'),
      ('Para sacarlo, tiene que ser contratista registrado o calificar para un permiso de homestead en la casa que es suya y donde vive.', 'fw-res-permits'),
      ('Antes de firmar, pregúntele a la compañía si va a sacar el permiso y quién es el ingeniero.', 'fw-res-permits'),
    ]),
    ('Mantener pareja la humedad del suelo', [
      ('Fort Worth permite regar a mano a cualquier hora, y sus reglas de riego por goteo buscan en parte proteger los cimientos. Los aspersores no pueden funcionar de 10 a.m. a 6 p.m.', 'fw-watering'),
      ('La mayoría de las pólizas de casa en Texas no cubren el movimiento de tierra. La cobertura de cimientos suele ser un extra pagado, así que revise su póliza.', 'tdi-home'),
    ]),
   ],
   'faq': [
    ('¿Necesito permiso para reparar cimientos en Fort Worth?', 'Sí. Fort Worth pide permiso de construcción y planos de ingeniero para toda reparación de cimientos de una casa.'),
    ('¿Por qué se agrietan los cimientos en Fort Worth?', 'La arcilla expansiva bajo la mayoría de las casas de Dallas-Fort Worth se encoge cuando se seca y se hincha cuando se moja, y ese movimiento puede agrietar cimientos y paredes.'),
    ('¿Puedo regar los cimientos con las limitaciones de riego de Fort Worth?', 'Sí. Regar a mano está permitido a cualquier hora, y las reglas de riego por goteo de la ciudad buscan en parte proteger los cimientos.'),
   ],
   'cta': '¿Ve grietas o puertas que se atoran en Fort Worth? Downstreet le consigue un experto en cimientos local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un experto en cimientos'}},

 {'id': 'fence-fort-worth', 'city': 'Fort Worth', 'trade': 'fence', 'job': 'fence', 'lede_src': 'fw-res-permits',
  'en': {'route': 'local/fence-installation-fort-worth-tx/',
   'title': 'Fence installation and repair in Fort Worth, TX',
   'desc': 'Fort Worth fence rules: how tall a front-yard fence can be, when a fence needs a permit, and the free 811 call that has to happen before anyone digs post holes.',
   'lede': 'Fort Worth has clear limits on fence height, and Texas has a rule about digging post holes. Here’s what to know before a new fence or a big repair.',
   'sections': [
    ('How tall a Fort Worth fence can be', [
      ('Fences in the front yard, or the area in line with it, can be no more than 4 feet tall.', 'fw-res-permits'),
      ('A solid fence taller than 7 feet needs a building permit, and so does an open fence taller than 8 feet.', 'fw-res-permits'),
      ('To pull a permit, you need to be a registered building contractor or qualify for a homestead permit on the home you own and live in.', 'fw-res-permits'),
    ]),
    ('Call 811 before digging', [
      ('Texas811 lists building or repairing a fence as a reason to call before you dig.', 'texas811'),
      ('Contact 811 two business days before digging, not counting weekends and holidays. It’s free.', 'texas811'),
      ('If a contractor does the work, calling 811 is the contractor’s job. You can ask for the ticket number.', 'texas811'),
    ]),
   ],
   'faq': [
    ('How tall can a front-yard fence be in Fort Worth?', 'No more than 4 feet tall, in the front yard or the area in line with it.'),
    ('Do I need a permit for a fence in Fort Worth?', 'Only for a solid fence taller than 7 feet or an open fence taller than 8 feet.'),
    ('Do I have to call 811 before putting in fence posts?', 'Yes. Texas811 asks you to contact 811 two business days before digging, for free. If a contractor digs, calling is the contractor’s job.'),
   ],
   'cta': 'Need a fence built or fixed in Fort Worth? Downstreet finds a local fence pro, free for homeowners.',
   'cta_btn': 'Get a fence pro'},
  'es': {'route': 'es/local/instalacion-de-cercas-fort-worth-tx/',
   'title': 'Instalación y reparación de cercas en Fort Worth, TX',
   'desc': 'Reglas de cercas en Fort Worth: qué tan alta puede ser una cerca al frente, cuándo necesita permiso y la llamada gratis al 811 antes de cavar hoyos para postes.',
   'lede': 'Fort Worth tiene límites claros de altura para las cercas, y Texas tiene una regla sobre cavar hoyos para postes. Esto debe saber antes de una cerca nueva o una reparación grande.',
   'sections': [
    ('Qué tan alta puede ser una cerca en Fort Worth', [
      ('Las cercas en el jardín del frente, o en la zona alineada con él, no pueden medir más de 4 pies.', 'fw-res-permits'),
      ('Una cerca sólida de más de 7 pies necesita permiso de construcción, y también una cerca abierta de más de 8 pies.', 'fw-res-permits'),
      ('Para sacar un permiso, tiene que ser contratista registrado o calificar para un permiso de homestead en la casa que es suya y donde vive.', 'fw-res-permits'),
    ]),
    ('Llame al 811 antes de cavar', [
      ('Texas811 incluye construir o reparar una cerca como motivo para llamar antes de cavar.', 'texas811'),
      ('Comuníquese con el 811 dos días hábiles antes de cavar, sin contar fines de semana ni feriados. Es gratis.', 'texas811'),
      ('Si un contratista hace el trabajo, llamar al 811 le toca al contratista. Usted puede pedirle el número de ticket.', 'texas811'),
    ]),
   ],
   'faq': [
    ('¿Qué tan alta puede ser una cerca al frente en Fort Worth?', 'No más de 4 pies, en el jardín del frente o en la zona alineada con él.'),
    ('¿Necesito permiso para una cerca en Fort Worth?', 'Solo para una cerca sólida de más de 7 pies o una cerca abierta de más de 8 pies.'),
    ('¿Tengo que llamar al 811 antes de poner postes?', 'Sí. Texas811 pide comunicarse con el 811 dos días hábiles antes de cavar, gratis. Si cava un contratista, llamar le toca al contratista.'),
   ],
   'cta': '¿Necesita construir o arreglar una cerca en Fort Worth? Downstreet le consigue un experto local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un experto en cercas'}},

 {'id': 'fence-arlington', 'city': 'Arlington', 'trade': 'fence', 'job': 'fence', 'lede_src': 'arl-diy-permits',
  'en': {'route': 'local/fence-installation-arlington-tx/',
   'title': 'Fence installation and repair in Arlington, TX',
   'desc': 'Arlington fence rules: when a fence needs a city permit, the small repairs that don’t, setbacks, contractor registration and the free 811 call before digging.',
   'lede': 'Arlington lets you make many small repairs around the house without a permit, but a new fence is different. Here’s what the city and Texas811 say.',
   'sections': [
    ('When Arlington needs a fence permit', [
      ('Fences are on the city’s list of projects that need a permit.', 'arl-permit-list'),
      ('Replacing less than half of one side of a fence doesn’t need a permit.', 'arl-diy-permits'),
      ('The city doesn’t allow structures within setbacks, so check the zoning map or call the city before you build.', 'arl-diy-permits'),
      ('Anyone you hire under a contract, written or spoken, must be registered with the City of Arlington as a contractor.', 'arl-roofer-tips'),
    ]),
    ('Call 811 before digging', [
      ('Texas811 lists building or repairing a fence as a reason to call before you dig.', 'texas811'),
      ('Contact 811 two business days before digging, not counting weekends and holidays. It’s free.', 'texas811'),
      ('If a contractor does the work, calling 811 is the contractor’s job. You can ask for the ticket number.', 'texas811'),
    ]),
   ],
   'faq': [
    ('Do I need a permit to build a fence in Arlington, TX?', 'Yes, fences are on Arlington’s list of projects that need a permit. Replacing less than half of one side doesn’t need one.'),
    ('Does a fence contractor need to be registered in Arlington?', 'Yes. Anyone you hire under a contract, written or spoken, must be registered with the City of Arlington as a contractor.'),
    ('Do I have to call 811 before putting in fence posts?', 'Yes. Texas811 asks you to contact 811 two business days before digging, for free. If a contractor digs, calling is the contractor’s job.'),
   ],
   'cta': 'Need a fence built or fixed in Arlington? Downstreet finds a local fence pro, free for homeowners.',
   'cta_btn': 'Get a fence pro'},
  'es': {'route': 'es/local/instalacion-de-cercas-arlington-tx/',
   'title': 'Instalación y reparación de cercas en Arlington, TX',
   'desc': 'Reglas de cercas en Arlington: cuándo necesita permiso de la ciudad, las reparaciones pequeñas que no, retiros, registro de contratistas y la llamada gratis al 811.',
   'lede': 'Arlington deja hacer muchas reparaciones pequeñas en la casa sin permiso, pero una cerca nueva es distinto. Esto dicen la ciudad y Texas811.',
   'sections': [
    ('Cuándo pide permiso Arlington para una cerca', [
      ('Las cercas están en la lista de proyectos de la ciudad que necesitan permiso.', 'arl-permit-list'),
      ('Cambiar menos de la mitad de un lado de la cerca no necesita permiso.', 'arl-diy-permits'),
      ('La ciudad no permite estructuras dentro de los retiros, así que revise el mapa de zonificación o llame a la ciudad antes de construir.', 'arl-diy-permits'),
      ('Cualquier persona que contrate, por escrito o de palabra, debe estar registrada con la ciudad de Arlington como contratista.', 'arl-roofer-tips'),
    ]),
    ('Llame al 811 antes de cavar', [
      ('Texas811 incluye construir o reparar una cerca como motivo para llamar antes de cavar.', 'texas811'),
      ('Comuníquese con el 811 dos días hábiles antes de cavar, sin contar fines de semana ni feriados. Es gratis.', 'texas811'),
      ('Si un contratista hace el trabajo, llamar al 811 le toca al contratista. Usted puede pedirle el número de ticket.', 'texas811'),
    ]),
   ],
   'faq': [
    ('¿Necesito permiso para construir una cerca en Arlington, TX?', 'Sí, las cercas están en la lista de proyectos de Arlington que necesitan permiso. Cambiar menos de la mitad de un lado no lo necesita.'),
    ('¿Un contratista de cercas tiene que estar registrado en Arlington?', 'Sí. Cualquier persona que contrate, por escrito o de palabra, debe estar registrada con la ciudad de Arlington como contratista.'),
    ('¿Tengo que llamar al 811 antes de poner postes?', 'Sí. Texas811 pide comunicarse con el 811 dos días hábiles antes de cavar, gratis. Si cava un contratista, llamar le toca al contratista.'),
   ],
   'cta': '¿Necesita construir o arreglar una cerca en Arlington? Downstreet le consigue un experto local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un experto en cercas'}},

 {'id': 'water-grapevine', 'city': 'Grapevine', 'trade': 'water', 'job': 'water-softeners', 'lede_src': 'gv-wqr',
  'en': {'route': 'local/water-softeners-grapevine-tx/',
   'title': 'Water softeners in Grapevine, TX',
   'desc': 'How hard Grapevine’s tap water is, what hard water does to a home, and the Texas license a water softener installer needs.',
   'lede': 'Grapevine treats water from Lake Grapevine and also buys water from the Trinity River Authority. The city’s 2024 report put its hardness at 117 mg/L. Here’s what that means and what to know before you add a softener.',
   'sections': [
    ('How hard Grapevine’s water is', [
      ('Grapevine’s own water measured 117 mg/L of hardness in 2024, and the water it buys from the Trinity River Authority measured 135 mg/L.', 'gv-wqr'),
      ('The U.S. Geological Survey calls 61 to 120 mg/L moderately hard and 121 to 180 mg/L hard.', 'usgs-hardness'),
    ]),
    ('What hard water does in a home', [
      ('Hard water makes soap scum, so you need more soap and detergent, and it can leave spots on dishes.', 'usgs-hardness'),
      ('Heating hard water forms scale, which can shorten a water heater’s life, raise heating costs and clog pipes.', 'usgs-hardness'),
      ('The USGS calls hardness a nuisance, not a health concern.', 'usgs-hardness'),
    ]),
    ('Who can install a softener in Texas', [
      ('Anyone who installs, connects or services water treatment equipment like a softener under a contract needs a Texas water treatment specialist license.', 'tceq-wts'),
      ('Licensed plumbers are exempt from that license.', 'tceq-wts'),
    ]),
   ],
   'faq': [
    ('How hard is Grapevine’s water?', 'Grapevine’s 2024 report lists 117 mg/L for its own water and 135 mg/L for water bought from the Trinity River Authority. The USGS calls 61 to 120 mg/L moderately hard and 121 to 180 mg/L hard.'),
    ('Does a water softener installer need a license in Texas?', 'Yes. Anyone who installs water treatment equipment under a contract needs a Texas water treatment specialist license, unless they’re a licensed plumber.'),
    ('Is hard water bad for my health?', 'The USGS calls hardness a nuisance, not a health concern. It mostly means soap scum, spots and scale.'),
   ],
   'cta': 'Want a water softener in Grapevine? Downstreet finds a local pro, free for homeowners.',
   'cta_btn': 'Get a water pro'},
  'es': {'route': 'es/local/suavizadores-de-agua-grapevine-tx/',
   'title': 'Suavizadores de agua en Grapevine, TX',
   'desc': 'Qué tan dura es el agua de la llave en Grapevine, qué le hace el agua dura a una casa y la licencia de Texas que necesita quien instala un suavizador.',
   'lede': 'Grapevine trata agua de Lake Grapevine y también compra agua a la Trinity River Authority. El reporte de 2024 de la ciudad marcó una dureza de 117 mg/L. Esto significa, y esto debe saber antes de poner un suavizador.',
   'sections': [
    ('Qué tan dura es el agua de Grapevine', [
      ('El agua propia de Grapevine marcó una dureza de 117 mg/L en 2024, y el agua que compra a la Trinity River Authority marcó 135 mg/L.', 'gv-wqr'),
      ('El Servicio Geológico de EE. UU. (USGS) llama moderadamente dura al agua de 61 a 120 mg/L, y dura a la de 121 a 180 mg/L.', 'usgs-hardness'),
    ]),
    ('Lo que hace el agua dura en una casa', [
      ('El agua dura forma natas de jabón, así que se necesita más jabón y detergente, y puede dejar manchas en los platos.', 'usgs-hardness'),
      ('Al calentarse, el agua dura forma sarro, que puede acortar la vida del calentador, subir el costo de calentar y tapar tuberías.', 'usgs-hardness'),
      ('El USGS dice que la dureza es una molestia, no un problema de salud.', 'usgs-hardness'),
    ]),
    ('Quién puede instalar un suavizador en Texas', [
      ('Quien instala, conecta o da servicio a equipo de tratamiento de agua, como un suavizador, bajo contrato necesita una licencia de especialista en tratamiento de agua de Texas.', 'tceq-wts'),
      ('Los plomeros con licencia no necesitan esa licencia.', 'tceq-wts'),
    ]),
   ],
   'faq': [
    ('¿Qué tan dura es el agua de Grapevine?', 'El reporte de 2024 de Grapevine marca 117 mg/L para su propia agua y 135 mg/L para el agua que compra a la Trinity River Authority. El USGS llama moderadamente dura al agua de 61 a 120 mg/L, y dura a la de 121 a 180 mg/L.'),
    ('¿Quien instala un suavizador necesita licencia en Texas?', 'Sí. Quien instala equipo de tratamiento de agua bajo contrato necesita una licencia de especialista en tratamiento de agua de Texas, salvo que sea plomero con licencia.'),
    ('¿El agua dura hace daño a la salud?', 'El USGS dice que la dureza es una molestia, no un problema de salud. Sobre todo causa natas de jabón, manchas y sarro.'),
   ],
   'cta': '¿Quiere un suavizador de agua en Grapevine? Downstreet le consigue un experto local, gratis para dueños de casa.',
   'cta_btn': 'Pedir un experto en agua'}},
]

INDEX = {
 'en': {'route': 'local/', 'title': 'Local home services around Fort Worth, TX · Downstreet',
        'heading': 'Local home services', 'desc': 'City-by-city pages for Fort Worth-area homeowners: roofing, foundations, fences and water softeners, with each city’s permit rules and local conditions.',
        'lede': 'What each city’s rules say before you hire a pro, with sources for every point.'},
 'es': {'route': 'es/local/', 'title': 'Servicios para la casa por ciudad cerca de Fort Worth, TX · Downstreet',
        'heading': 'Servicios para la casa por ciudad', 'desc': 'Páginas por ciudad para dueños de casa cerca de Fort Worth: techos, cimientos, cercas y suavizadores de agua, con las reglas de permisos y condiciones de cada ciudad.',
        'lede': 'Lo que dicen las reglas de cada ciudad antes de contratar a un profesional, con fuentes para cada punto.'},
}

LABELS = {
 'en': {'local': 'Local services', 'city': 'City', 'links': 'Local pages', 'trade_links': 'Local pages for homeowners'},
 'es': {'local': 'Servicios por ciudad', 'city': 'Ciudad', 'links': 'Páginas locales', 'trade_links': 'Páginas locales para dueños de casa'},
}

# "What it usually costs", by trade. Always someone else's published range with its date and area, never a Downstreet price.
# A line with no source is our own advice. Trades with no dated source have no section.
COSTS = {
 'roof': {
  'en': ('What a roof usually costs', [
    ('Dallas, new roof: most run $5,960 to $14,203, and the average is $10,054 (Angi, August 2026).', 'angi-roof-new'),
    ('Dallas, repair: most run $262 to $1,081, and the average is $657 (Angi, July 2026).', 'angi-roof-fix'),
    ('The size of the damage, the roofing material and the kind of repair move the price most.', 'angi-roof-fix'),
    ('A written quote should list the shingles, tearing off the old roof, the price per sheet if decking has to be replaced, the permit, cleanup and the warranty.', None),
    ('These are Dallas figures from Angi, the closest we found. They aren’t Downstreet’s prices or a quote for your house.', None)]),
  'es': ('Cuánto suele costar un techo', [
    ('Dallas, techo nuevo: la mayoría cuesta de $5,960 a $14,203, y el promedio es $10,054 (Angi, agosto de 2026).', 'angi-roof-new'),
    ('Dallas, reparación: la mayoría cuesta de $262 a $1,081, y el promedio es $657 (Angi, julio de 2026).', 'angi-roof-fix'),
    ('Lo que más cambia el precio es el tamaño del daño, el material del techo y el tipo de reparación.', 'angi-roof-fix'),
    ('Un presupuesto por escrito debe incluir las tejas, quitar el techo viejo, el precio por hoja si hay que cambiar madera, el permiso, la limpieza y la garantía.', None),
    ('Son cifras de Angi para Dallas, las más cercanas que encontramos. No son precios de Downstreet ni un presupuesto para su casa.', None)])},
 'fence': {
  'en': ('What a fence usually costs', [
    ('National figures: most new fences run $2,000 to $5,000, or about $15 to $25 per linear foot (NerdWallet, July 2025).', 'nw-fence'),
    ('Length, height, material, gates and taking down the old fence all change the price.', None),
    ('A written quote should list the length and height, the wood or metal, the posts and concrete, gates, hauling off the old fence and the warranty.', None),
    ('We didn’t find a dated Fort Worth-area figure we trust, so these are national. They aren’t Downstreet’s prices or a quote for your yard.', None)]),
  'es': ('Cuánto suele costar una cerca', [
    ('Cifras nacionales: la mayoría de las cercas nuevas cuestan de $2,000 a $5,000, o unos $15 a $25 por pie lineal (NerdWallet, julio de 2025).', 'nw-fence'),
    ('El largo, la altura, el material, los portones y quitar la cerca vieja cambian el precio.', None),
    ('Un presupuesto por escrito debe incluir el largo y la altura, la madera o el metal, los postes y el concreto, los portones, llevarse la cerca vieja y la garantía.', None),
    ('No encontramos una cifra de la zona de Fort Worth con fecha y de confianza, así que estas son nacionales. No son precios de Downstreet ni un presupuesto para su casa.', None)])},
 'found': {
  'en': ('What foundation repair usually costs', [
    ('National figures: most repairs run $2,200 to $8,100, and the average is just over $5,000 (NerdWallet, February 2026).', 'nw-found'),
    ('Small crack repairs can be $250 to $800. Major structural work can start at $15,000.', 'nw-found'),
    ('Fort Worth asks for a permit and engineered plans on every repair, so ask if both are in the price.', 'fw-res-permits'),
    ('A written quote should list the number and kind of piers, the engineer, the permit, plumbing tests, and what the warranty covers if the house changes hands.', None),
    ('We didn’t find a dated Fort Worth-area figure we trust, so these are national. They aren’t Downstreet’s prices or a quote for your house.', None)]),
  'es': ('Cuánto suele costar reparar cimientos', [
    ('Cifras nacionales: la mayoría de las reparaciones cuestan de $2,200 a $8,100, y el promedio es un poco más de $5,000 (NerdWallet, febrero de 2026).', 'nw-found'),
    ('Reparar grietas pequeñas puede costar de $250 a $800. Un trabajo estructural grande puede empezar en $15,000.', 'nw-found'),
    ('Fort Worth pide permiso y planos de ingeniero en toda reparación, así que pregunte si los dos están en el precio.', 'fw-res-permits'),
    ('Un presupuesto por escrito debe incluir cuántos pilares y de qué tipo, el ingeniero, el permiso, las pruebas de plomería y qué cubre la garantía si la casa cambia de dueño.', None),
    ('No encontramos una cifra de la zona de Fort Worth con fecha y de confianza, así que estas son nacionales. No son precios de Downstreet ni un presupuesto para su casa.', None)])},
}
UPDATED = {'en': 'December 29, 2026', 'es': '29 de diciembre de 2026'}
