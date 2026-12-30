# -*- coding: utf-8 -*-
"""Homeowner service pages for Downstreet: one page per trade, English and Spanish.

These answer searches like "roofer Fort Worth" with a page made for homeowners (the Pro site's
trade pages are for contractors). Only trades with sourced, trade-specific advice elsewhere on
the site get a page, so no page is filler. Facts reuse sources already checked (guides.py,
local.py). Keep Downstreet's promises to what the site says: free for homeowners, a call
within 24 hours, four checks on every pro, and no signed pros or reviews claimed yet.
tools/build.py turns these into static pages under /services/<slug>/ and /es/servicios/<slug>/.
"""

# key = trade key in src/trades.json; job = the ?job= word; extra = more related pages (en, es routes)
SERVICES = [
 {'key': 'roof', 'job': 'roofing',
  'en': {'route': 'services/roofing/', 'title': 'Find a roofer in Fort Worth, TX',
   'desc': 'Roof repair or a new roof in Fort Worth and nearby cities. Tell Downstreet about the job, we call you within 24 hours, free for homeowners.',
   'lede': 'Storm damage, leaks or a roof that’s just worn out: tell us what’s going on and we’ll look for a local roofer who fits the job.',
   'before': [
     ('It’s illegal in Texas for a roofer to offer to waive, rebate or pay your deductible.', 'tdi-roofscam'),
     ('A roofer can’t act as your public insurance adjuster on a claim for work they’re doing.', 'tdi-roofing-law'),
     ('Hire local, get written bids, check references, never sign a contract with blank spaces, and don’t pay a large down payment.', 'tdi-scams')],
   'faq': [('Can a roofer pay my insurance deductible in Texas?', 'No. Texas law makes it illegal for a roofer to offer to waive, rebate or pay your deductible.')]},
  'es': {'route': 'es/servicios/techos/', 'title': 'Encuentre un techador en Fort Worth, TX',
   'desc': 'Reparación o techo nuevo en Fort Worth y ciudades cercanas. Cuéntele a Downstreet del trabajo y le llamamos en 24 horas, gratis para dueños de casa.',
   'lede': 'Daños por tormenta, goteras o un techo que ya está gastado: cuéntenos qué pasa y buscamos un techador local que le sirva para el trabajo.',
   'before': [
     ('En Texas es ilegal que un techador le ofrezca perdonarle, devolverle o pagarle el deducible.', 'tdi-roofscam'),
     ('Un techador no puede actuar como su ajustador público en un reclamo por el trabajo que él mismo va a hacer.', 'tdi-roofing-law'),
     ('Contrate a alguien local, pida presupuestos por escrito, revise referencias, nunca firme un contrato con espacios en blanco y no dé un anticipo grande.', 'tdi-scams')],
   'faq': [('¿Un techador puede pagarme el deducible en Texas?', 'No. La ley de Texas prohíbe que un techador le ofrezca perdonar, devolver o pagar su deducible.')]}},

 {'key': 'found', 'job': 'foundation',
  'en': {'route': 'services/foundation-repair/', 'title': 'Find a foundation repair company in Fort Worth, TX',
   'desc': 'Cracks, sticking doors or a settling slab in Fort Worth and nearby cities. Tell Downstreet about it, we call you within 24 hours, free for homeowners.',
   'lede': 'Cracks in the brick or doors that start to stick can mean the foundation is moving. Tell us what you’re seeing and we’ll look for a local foundation pro.',
   'before': [
     ('Warning signs include stair-step cracks in brick, doors and windows that stick, cracks above doors and windows, and floor cracks 1/16 inch wide or wider.', 'asce-shrink'),
     ('Every foundation repair on a house in Fort Worth needs a building permit and engineered plans.', 'fw-res-permits'),
     ('Most Texas home policies don’t cover earth movement. Foundation coverage is usually a paid add-on, so check your policy.', 'tdi-home')],
   'faq': [('Does homeowners insurance cover foundation repair in Texas?', 'Usually not. Most Texas home policies don’t cover earth movement, and foundation coverage is usually a paid add-on.')]},
  'es': {'route': 'es/servicios/reparacion-de-cimientos/', 'title': 'Encuentre quien repare cimientos en Fort Worth, TX',
   'desc': 'Grietas, puertas que se atoran o un piso que se asienta en Fort Worth y ciudades cercanas. Cuéntele a Downstreet y le llamamos en 24 horas, gratis.',
   'lede': 'Las grietas en el ladrillo o las puertas que empiezan a atorarse pueden ser señal de que los cimientos se mueven. Cuéntenos qué ve y buscamos un experto local.',
   'before': [
     ('Las señales incluyen grietas en escalera en el ladrillo, puertas y ventanas que se atoran, grietas arriba de puertas y ventanas, y grietas en el piso de 1/16 de pulgada o más.', 'asce-shrink'),
     ('Toda reparación de cimientos de una casa en Fort Worth necesita permiso de construcción y planos de ingeniero.', 'fw-res-permits'),
     ('La mayoría de las pólizas de casa en Texas no cubren el movimiento de tierra. La cobertura de cimientos suele ser un extra pagado, así que revise su póliza.', 'tdi-home')],
   'faq': [('¿El seguro de casa cubre la reparación de cimientos en Texas?', 'Normalmente no. La mayoría de las pólizas de casa en Texas no cubren el movimiento de tierra, y la cobertura de cimientos suele ser un extra pagado.')]}},

 {'key': 'fence', 'job': 'fence',
  'en': {'route': 'services/fencing/', 'title': 'Find a fence company in Fort Worth, TX',
   'desc': 'A new fence, a gate or storm repairs in Fort Worth and nearby cities. Tell Downstreet about the job, we call you within 24 hours, free for homeowners.',
   'lede': 'Wood privacy fences, iron fences, gates and repairs after high winds: tell us about your yard and we’ll look for a local fence pro.',
   'before': [
     ('Texas811 lists building or repairing a fence as a reason to call before you dig. It’s free, and it’s the contractor’s job if a contractor digs.', 'texas811'),
     ('In Fort Worth, a front-yard fence can be no more than 4 feet tall.', 'fw-res-permits'),
     ('In Arlington, fences need a permit, but replacing less than half of one side doesn’t.', 'arl-diy-permits')],
   'faq': [('Do I have to call 811 before a fence goes in?', 'Yes. Texas811 asks you to contact 811 two business days before digging, for free. If a contractor digs, calling is the contractor’s job.')]},
  'es': {'route': 'es/servicios/cercas/', 'title': 'Encuentre una compañía de cercas en Fort Worth, TX',
   'desc': 'Una cerca nueva, un portón o reparaciones después de una tormenta en Fort Worth y ciudades cercanas. Le llamamos en 24 horas, gratis para dueños de casa.',
   'lede': 'Cercas de madera, cercas de hierro, portones y reparaciones después de vientos fuertes: cuéntenos de su patio y buscamos un experto local en cercas.',
   'before': [
     ('Texas811 incluye construir o reparar una cerca como motivo para llamar antes de cavar. Es gratis, y si cava un contratista, le toca a él.', 'texas811'),
     ('En Fort Worth, una cerca en el jardín del frente no puede medir más de 4 pies.', 'fw-res-permits'),
     ('En Arlington las cercas necesitan permiso, pero cambiar menos de la mitad de un lado no.', 'arl-diy-permits')],
   'faq': [('¿Tengo que llamar al 811 antes de poner una cerca?', 'Sí. Texas811 pide comunicarse con el 811 dos días hábiles antes de cavar, gratis. Si cava un contratista, llamar le toca al contratista.')]}},

 {'key': 'water', 'job': 'water-softeners',
  'en': {'route': 'services/water-softeners/', 'title': 'Find a water softener installer in Fort Worth, TX',
   'desc': 'Water softeners, whole-house filters and reverse osmosis in Fort Worth and nearby cities. Tell Downstreet about it, we call you within 24 hours, free.',
   'lede': 'Spots on dishes, soap scum or scale on fixtures can point to hard water. Tell us what you want to fix and we’ll look for a local water treatment pro.',
   'before': [
     ('Anyone who installs a water softener under a contract in Texas needs a state water treatment specialist license, unless they’re a licensed plumber.', 'tceq-wts'),
     ('The U.S. Geological Survey calls 61 to 120 mg/L moderately hard and 121 to 180 mg/L hard. Your city’s yearly water quality report lists yours.', 'usgs-hardness'),
     ('Heating hard water forms scale, which can shorten a water heater’s life and raise heating costs.', 'usgs-hardness')],
   'faq': [('Does a water softener installer need a license in Texas?', 'Yes, a state water treatment specialist license for work under a contract, unless they’re a licensed plumber.')]},
  'es': {'route': 'es/servicios/suavizadores-de-agua/', 'title': 'Encuentre quien instale suavizadores de agua en Fort Worth, TX',
   'desc': 'Suavizadores de agua, filtros para toda la casa y ósmosis inversa en Fort Worth y ciudades cercanas. Le llamamos en 24 horas, gratis para dueños de casa.',
   'lede': 'Las manchas en los platos, las natas de jabón o el sarro en las llaves pueden ser señal de agua dura. Cuéntenos qué quiere arreglar y buscamos un experto local.',
   'before': [
     ('Quien instala un suavizador bajo contrato en Texas necesita una licencia estatal de especialista en tratamiento de agua, salvo que sea plomero con licencia.', 'tceq-wts'),
     ('El USGS llama moderadamente dura al agua de 61 a 120 mg/L, y dura a la de 121 a 180 mg/L. El reporte anual de calidad del agua de su ciudad dice cuál es la suya.', 'usgs-hardness'),
     ('Al calentarse, el agua dura forma sarro, que puede acortar la vida del calentador y subir el costo de calentar.', 'usgs-hardness')],
   'faq': [('¿Quien instala un suavizador necesita licencia en Texas?', 'Sí, una licencia estatal de especialista en tratamiento de agua para trabajos bajo contrato, salvo que sea plomero con licencia.')]}},

 {'key': 'gutter', 'job': 'gutters',
  'en': {'route': 'services/gutters/', 'title': 'Find gutter cleaning and repair in Fort Worth, TX',
   'desc': 'Gutter cleaning, repairs and new gutters in Fort Worth and nearby cities. Tell Downstreet about the job, we call you within 24 hours, free for homeowners.',
   'lede': 'Clogged or sagging gutters send water where it shouldn’t go. Tell us what your gutters need and we’ll look for a local pro.',
   'before': [
     ('Clean gutters at least twice a year, in late spring and late fall, and more often if trees hang over the roof.', 'nps-gutters'),
     ('Without good drainage, roof runoff can soak the soil around the house and seep through the foundation. Downspouts should carry water to ground that slopes away, more than 5 feet out.', 'doe-downspouts'),
     ('If you climb up yourself, keep 3 points of contact on the ladder.', 'osha-ladder')],
   'faq': [('How often should gutters be cleaned?', 'At least twice a year, in late spring and late fall, and more often if trees hang over the roof.')]},
  'es': {'route': 'es/servicios/canaletas/', 'title': 'Encuentre limpieza y reparación de canaletas en Fort Worth, TX',
   'desc': 'Limpieza, reparación y canaletas nuevas en Fort Worth y ciudades cercanas. Cuéntele a Downstreet del trabajo y le llamamos en 24 horas, gratis.',
   'lede': 'Las canaletas tapadas o caídas mandan el agua a donde no debe ir. Cuéntenos qué necesitan las suyas y buscamos un experto local.',
   'before': [
     ('Limpie las canaletas por lo menos dos veces al año, a finales de la primavera y del otoño, y más seguido si hay árboles sobre el techo.', 'nps-gutters'),
     ('Sin buen desagüe, el agua del techo puede empapar la tierra alrededor de la casa y filtrarse por los cimientos. Los bajantes deben llevar el agua a tierra con pendiente, a más de 5 pies.', 'doe-downspouts'),
     ('Si usted mismo se sube, mantenga 3 puntos de apoyo en la escalera.', 'osha-ladder')],
   'faq': [('¿Cada cuánto hay que limpiar las canaletas?', 'Por lo menos dos veces al año, a finales de la primavera y del otoño, y más seguido si hay árboles sobre el techo.')]}},

 {'key': 'insul', 'job': 'insulation',
  'en': {'route': 'services/insulation/', 'title': 'Find an insulation contractor in Fort Worth, TX',
   'desc': 'Attic insulation and pipe insulation in Fort Worth and nearby cities. Tell Downstreet about the job, we call you within 24 hours, free for homeowners.',
   'lede': 'A hot attic in summer or pipes in unheated spaces in winter: tell us what you want insulated and we’ll look for a local pro.',
   'before': [
     ('Pipes in unheated spaces freeze most often: attics, garages, crawl spaces, kitchen cabinets and along outside walls.', 'redcross-pipes'),
     ('Fort Worth Water says to insulate pipes outside and in unheated parts of the house, like the attic and under cabinets.', 'fw-pipes')],
   'faq': [('Which pipes freeze first?', 'Pipes in unheated spaces: attics, garages, crawl spaces, kitchen cabinets and along outside walls.')]},
  'es': {'route': 'es/servicios/aislamiento/', 'title': 'Encuentre quien ponga aislamiento en Fort Worth, TX',
   'desc': 'Aislamiento del ático y de tuberías en Fort Worth y ciudades cercanas. Cuéntele a Downstreet del trabajo y le llamamos en 24 horas, gratis.',
   'lede': 'Un ático caliente en verano o tuberías en lugares sin calefacción en invierno: cuéntenos qué quiere aislar y buscamos un experto local.',
   'before': [
     ('Las tuberías en lugares sin calefacción son las que más se congelan: el ático, la cochera, el espacio bajo la casa, los gabinetes de la cocina y junto a paredes exteriores.', 'redcross-pipes'),
     ('Fort Worth Water dice que hay que aislar las tuberías de afuera y las de partes de la casa sin calefacción, como el ático y debajo de los gabinetes.', 'fw-pipes')],
   'faq': [('¿Qué tuberías se congelan primero?', 'Las de lugares sin calefacción: el ático, la cochera, el espacio bajo la casa, los gabinetes de la cocina y junto a paredes exteriores.')]}},

 {'key': 'drywall', 'job': 'drywall',
  'en': {'route': 'services/drywall-repair/', 'title': 'Find drywall repair in Fort Worth, TX',
   'desc': 'Holes, cracks and water-damaged drywall in Fort Worth and nearby cities. Tell Downstreet about the job, we call you within 24 hours, free for homeowners.',
   'lede': 'A doorknob hole, a crack or a ceiling stain after a leak: tell us what happened and we’ll look for a local drywall pro.',
   'before': [
     ('If your home was built before 1978, it may have lead paint, so sanding needs care.', 'epa-lead-diy'),
     ('Dust from sanding joint compound can irritate your eyes, nose, throat and lungs.', 'niosh-dust')],
   'faq': [('Is sanding drywall safe in an older house?', 'If your home was built before 1978, it may have lead paint. The EPA says to mist the area before sanding, cover the floor with plastic and clean up with a HEPA vacuum.')]},
  'es': {'route': 'es/servicios/reparacion-de-drywall/', 'title': 'Encuentre quien repare drywall en Fort Worth, TX',
   'desc': 'Hoyos, grietas y drywall dañado por agua en Fort Worth y ciudades cercanas. Cuéntele a Downstreet del trabajo y le llamamos en 24 horas, gratis.',
   'lede': 'Un hoyo de la perilla, una grieta o una mancha en el techo después de una gotera: cuéntenos qué pasó y buscamos un experto local en drywall.',
   'before': [
     ('Si su casa es de antes de 1978, puede tener pintura con plomo, así que hay que lijar con cuidado.', 'epa-lead-diy'),
     ('El polvo de lijar la pasta para drywall puede irritar los ojos, la nariz, la garganta y los pulmones.', 'niosh-dust')],
   'faq': [('¿Es seguro lijar drywall en una casa vieja?', 'Si su casa es de antes de 1978, puede tener pintura con plomo. La EPA dice que hay que rociar agua antes de lijar, cubrir el piso con plástico y limpiar con una aspiradora HEPA.')]}},

 {'key': 'appliance', 'job': 'appliance-repair',
  'en': {'route': 'services/appliance-repair/', 'title': 'Find appliance repair in Fort Worth, TX',
   'desc': 'Washer, dryer, fridge and oven repair in Fort Worth and nearby cities. Tell Downstreet about it, we call you within 24 hours, free for homeowners.',
   'lede': 'A dryer that takes forever, a washer that won’t drain or a fridge that won’t cool: tell us what’s wrong and we’ll look for a local repair pro.',
   'before': [
     ('If clothes take longer to dry, little or no air may be coming out of the outside vent.', 'cpsc-dryer'),
     ('Clean the dryer vent pipe at least once a year.', 'nfpa-dryer'),
     ('On a gas dryer, have a professional check that the gas line and connections aren’t leaking.', 'nfpa-dryer')],
   'faq': [('How often should a dryer vent be cleaned?', 'At least once a year, says the National Fire Protection Association.')]},
  'es': {'route': 'es/servicios/reparacion-de-electrodomesticos/', 'title': 'Encuentre reparación de electrodomésticos en Fort Worth, TX',
   'desc': 'Reparación de lavadoras, secadoras, refrigeradores y hornos en Fort Worth y ciudades cercanas. Le llamamos en 24 horas, gratis para dueños de casa.',
   'lede': 'Una secadora que tarda mucho, una lavadora que no desagua o un refrigerador que no enfría: cuéntenos qué falla y buscamos un experto local.',
   'before': [
     ('Si la ropa tarda más en secarse, puede que salga poco o nada de aire por el ducto de afuera.', 'cpsc-dryer'),
     ('Limpie el tubo del ducto de la secadora por lo menos una vez al año.', 'nfpa-dryer'),
     ('Si su secadora es de gas, pida a un profesional que revise que la línea y las conexiones de gas no tengan fugas.', 'nfpa-dryer')],
   'faq': [('¿Cada cuánto hay que limpiar el ducto de la secadora?', 'Por lo menos una vez al año, según la Asociación Nacional de Protección contra Incendios (NFPA).')]}},

 {'key': 'handy', 'job': 'handyman',
  'en': {'route': 'services/handyman/', 'title': 'Find a handyman in Fort Worth, TX',
   'desc': 'Small repairs and odd jobs around the house in Fort Worth and nearby cities. Tell Downstreet about them, we call you within 24 hours, free for homeowners.',
   'lede': 'A list of small fixes you keep putting off: tell us what’s on it and we’ll look for a local handyman.',
   'before': [
     ('Hire local, get written bids, check references, never sign a contract with blank spaces, and don’t pay a large down payment.', 'tdi-scams'),
     ('In Arlington, anyone you hire under a contract, written or spoken, must be registered with the city as a contractor.', 'arl-roofer-tips')],
   'faq': [('What should I check before I hire a handyman?', 'Get written bids, check references, never sign a contract with blank spaces, and don’t pay a large down payment.')]},
  'es': {'route': 'es/servicios/reparaciones-generales/', 'title': 'Encuentre un handyman en Fort Worth, TX',
   'desc': 'Reparaciones pequeñas y trabajos varios en la casa en Fort Worth y ciudades cercanas. Le llamamos en 24 horas, gratis para dueños de casa.',
   'lede': 'Una lista de arreglos pequeños que sigue dejando para después: cuéntenos qué tiene y buscamos un handyman local.',
   'before': [
     ('Contrate a alguien local, pida presupuestos por escrito, revise referencias, nunca firme un contrato con espacios en blanco y no dé un anticipo grande.', 'tdi-scams'),
     ('En Arlington, cualquier persona que contrate, por escrito o de palabra, debe estar registrada con la ciudad como contratista.', 'arl-roofer-tips')],
   'faq': [('¿Qué debo revisar antes de contratar un handyman?', 'Pida presupuestos por escrito, revise referencias, nunca firme un contrato con espacios en blanco y no dé un anticipo grande.')]}},

 {'key': 'lights', 'job': 'christmas-lights', 'extra': [('guides/fall-home-checklist/', 'es/guias/lista-de-otono-para-la-casa/')],
  'en': {'route': 'services/christmas-lights/', 'title': 'Find Christmas light installers in Fort Worth, TX',
   'desc': 'Roofline, tree and yard Christmas lights, plus take-down, in Fort Worth and nearby cities. Tell Downstreet about it, we call you within 24 hours.',
   'lede': 'Roofline lights, trees out front, and someone to take it all down in January: tell us what you have in mind and we’ll look for a local installer.',
   'before': [
     ('Outside, use only lights and cords marked for outdoor use, and check them for damage.', 'esfi-outdoor'),
     ('Plug outdoor decorations into GFCI-protected outlets and don’t overload them.', 'esfi-outdoor'),
     ('About 14,900 people went to the ER for holiday decorating injuries in the 2022-23 season, and nearly half involved falls.', 'cpsc-holiday')],
   'faq': [('Do outdoor Christmas lights need a special outlet?', 'Plug outdoor decorations into GFCI-protected outlets and don’t overload them.')]},
  'es': {'route': 'es/servicios/luces-de-navidad/', 'title': 'Encuentre quien instale luces de Navidad en Fort Worth, TX',
   'desc': 'Luces de Navidad en el techo, los árboles y el jardín, y quitarlas después, en Fort Worth y ciudades cercanas. Le llamamos en 24 horas.',
   'lede': 'Luces en el techo, en los árboles del frente, y alguien que las quite en enero: cuéntenos qué tiene en mente y buscamos un instalador local.',
   'before': [
     ('Afuera, use solo luces y cables que digan que son para exterior, y revise que no estén dañados.', 'esfi-outdoor'),
     ('Conecte las decoraciones de afuera a enchufes con protección GFCI y no los sobrecargue.', 'esfi-outdoor'),
     ('Unas 14,900 personas fueron a emergencias por lesiones al decorar en la temporada 2022-23, y casi la mitad fueron por caídas.', 'cpsc-holiday')],
   'faq': [('¿Las luces de Navidad de afuera necesitan un enchufe especial?', 'Conecte las decoraciones de afuera a enchufes con protección GFCI y no los sobrecargue.')]}},
]

# Shared parts of every service page. Keep these to what the live site promises.
COMMON = {
 'en': {'asks': 'What homeowners ask for', 'how': 'How Downstreet works',
  'steps': ['Tell us about the job. It’s free for homeowners.', 'We call you within 24 hours to go over it.',
            'If we have a pro near you who passed our checks, we connect you. If we don’t have one yet, we tell you.'],
  'new': 'Downstreet is new and still signing its first pros.', 'checks': 'See how we check pros',
  'cities': 'Cities we cover', 'more': 'More to read', 'before': 'Before you hire',
  'faq_how': ('How much does Downstreet cost?', 'It’s free for homeowners. Tell us about the job and we call you within 24 hours.'),
  'cta_btn': 'Get a pro', 'cta': 'Tell us about your job. We’ll call you within 24 hours, and it’s free for homeowners.',
  'index': 'Services'},
 'es': {'asks': 'Lo que piden los dueños de casa', 'how': 'Cómo funciona Downstreet',
  'steps': ['Cuéntenos del trabajo. Es gratis para dueños de casa.', 'Le llamamos en 24 horas para hablarlo.',
            'Si tenemos cerca un profesional que pasó nuestras revisiones, los ponemos en contacto. Si todavía no tenemos, se lo decimos.'],
  'new': 'Downstreet es nuevo y todavía está firmando a sus primeros profesionales.', 'checks': 'Vea cómo revisamos a los profesionales',
  'cities': 'Ciudades donde trabajamos', 'more': 'Para leer más', 'before': 'Antes de contratar',
  'faq_how': ('¿Cuánto cuesta Downstreet?', 'Es gratis para dueños de casa. Cuéntenos del trabajo y le llamamos en 24 horas.'),
  'cta_btn': 'Pedir un profesional', 'cta': 'Cuéntenos de su trabajo. Le llamamos en 24 horas, y es gratis para dueños de casa.',
  'index': 'Servicios'},
}
UPDATED = {'en': 'December 30, 2026', 'es': '30 de diciembre de 2026'}
