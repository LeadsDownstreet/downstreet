# -*- coding: utf-8 -*-
"""The "How we check pros" page, English and Spanish. tools/build.py turns it into a static page.

List only checks Downstreet really does for every pro. State sources checked on Dec 29, 2026.
"""

SOURCES = {
    'tda': ('Texas Department of Agriculture, Structural pest control for consumers', 'https://texasagriculture.gov/Regulatory-Programs/Pesticides/Structural-Pest-Control-Service/Structural-Pest-Control-Consumer-Information'),
    'ossf': ('Texas Commission on Environmental Quality, On-site sewage facility licenses', 'https://www.tceq.texas.gov/licensing/licenses/ossflic'),
    'wts': ('Texas Commission on Environmental Quality, Water treatment specialist license', 'https://www.tceq.texas.gov/licensing/licenses/wtslic'),
}
UPDATED = {'en': 'December 29, 2026', 'es': '29 de diciembre de 2026'}

PAGE = {
 'en': {'route': 'how-we-check-pros/', 'title': 'How we check pros · Downstreet',
  'heading': 'How we check pros', 'link': 'How we check pros',
  'desc': 'The four checks every contractor goes through before getting a job from Downstreet, what gets a pro dropped, and how to look up a Texas license yourself.',
  'lede': 'Every pro goes through four checks before their first job from us. Downstreet is new and still signing its first pros, and these checks apply from the very first one.',
  'steps': [
    ('We talk with the owner', 'We call the person who owns the business and go over the work they do and the cities they cover.'),
    ('State license', 'If Texas requires a license for the work, we get the number and check it with the state. Roofing, fencing, foundation repair and remodeling have no state license, so for those the other three checks matter more.'),
    ('Insurance', 'We ask for a current certificate of liability insurance before the first job.'),
    ('Public reviews', 'We read what past customers have said about them online.'),
  ],
  'sections': [
    ('What gets a pro dropped', [
      ('They’re slow to call homeowners back.', None),
      ('Homeowners tell us about problems.', None),
      ('Their license or insurance runs out.', None),
    ]),
    ('What we don’t do', [
      ('Those four are all the checks we do. We don’t inspect the finished work.', None),
      ('Your contract and warranty are with the pro, so get the quote and the warranty in writing.', None),
    ]),
    ('Look up a license yourself', [
      ('Electrical and air conditioning: the license search at tdlr.texas.gov.', None),
      ('Plumbing: tsbpe.texas.gov.', None),
      ('Pest control: the Texas Department of Agriculture.', 'tda'),
      ('Septic system installers: the Texas Commission on Environmental Quality.', 'ossf'),
      ('Water softener installers: the same state commission, unless they’re a licensed plumber.', 'wts'),
    ]),
  ],
  'cta': 'Tell us about your job. We’ll call you within 24 hours, and it’s free for homeowners.', 'cta_btn': 'Get a pro'},
 'es': {'route': 'es/como-revisamos/', 'title': 'Cómo revisamos a los profesionales · Downstreet',
  'heading': 'Cómo revisamos a los profesionales', 'link': 'Cómo los revisamos',
  'desc': 'Las cuatro revisiones por las que pasa cada contratista antes de recibir un trabajo de Downstreet, por qué dejamos de trabajar con alguien y cómo verificar una licencia de Texas.',
  'lede': 'Cada profesional pasa por cuatro revisiones antes de su primer trabajo con nosotros. Downstreet es nuevo y todavía está firmando con sus primeros profesionales, y estas revisiones aplican desde el primero.',
  'steps': [
    ('Hablamos con el dueño', 'Llamamos a la persona dueña del negocio y repasamos los trabajos que hace y las ciudades que cubre.'),
    ('Licencia estatal', 'Si Texas exige licencia para el trabajo, pedimos el número y lo verificamos con el estado. Techos, cercas, reparación de cimientos y remodelaciones no tienen licencia estatal, así que ahí pesan más las otras tres revisiones.'),
    ('Seguro', 'Pedimos un certificado vigente de seguro de responsabilidad civil antes del primer trabajo.'),
    ('Reseñas públicas', 'Leemos lo que sus clientes anteriores han dicho en internet.'),
  ],
  'sections': [
    ('Por qué dejamos de trabajar con alguien', [
      ('Tarda en devolverles la llamada a los dueños de casa.', None),
      ('Los dueños de casa nos reportan problemas.', None),
      ('Se le vence la licencia o el seguro.', None),
    ]),
    ('Lo que no hacemos', [
      ('Esas cuatro son todas nuestras revisiones. No inspeccionamos el trabajo terminado.', None),
      ('Su contrato y su garantía son con el profesional, así que pida el presupuesto y la garantía por escrito.', None),
    ]),
    ('Verifique una licencia usted mismo', [
      ('Electricidad y aire acondicionado: la búsqueda de licencias en tdlr.texas.gov.', None),
      ('Plomería: tsbpe.texas.gov.', None),
      ('Control de plagas: el Departamento de Agricultura de Texas.', 'tda'),
      ('Instaladores de sistemas sépticos: la Comisión de Calidad Ambiental de Texas (TCEQ).', 'ossf'),
      ('Instaladores de suavizadores de agua: la misma comisión, salvo que sean plomeros con licencia.', 'wts'),
    ]),
  ],
  'cta': 'Cuéntenos su trabajo. Le llamamos en menos de 24 horas, y es gratis para dueños de casa.', 'cta_btn': 'Pedir un profesional'},
}
