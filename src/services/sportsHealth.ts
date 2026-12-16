// Opciones del prototipo de Deportes de MLZ (deportes-health-form.js).
export const sportsHealthGroups = [
  {
    "id": "health",
    "title": "Condiciones de salud",
    "desc": "Enfermedades o condiciones de salud que puedan influir en tu participación deportiva.",
    "options": [
      "Asma",
      "Hipertensión",
      "Diabetes",
      "Epilepsia",
      "Trastornos cardíacos",
      "Trastornos osteoarticulares",
      "Sobrepeso",
      "Hernias",
      "Hepatitis",
      "Diálisis"
    ],
    "other": "Otra condición",
    "detail": "Indicá si debemos tener algún cuidado particular.",
    "example": "Ej.: el asma se desencadena con el esfuerzo intenso."
  },
  {
    "id": "allergy",
    "title": "Alergias e intolerancias",
    "desc": "Alergias o intolerancias a medicamentos, alimentos, materiales u otras sustancias con las que podrías entrar en contacto.",
    "options": [
      "Medicamentos (penicilina, dipirona, ibuprofeno, etc.)",
      "Polvo y ácaros",
      "Polen",
      "Alimentos",
      "Picaduras de insectos",
      "Látex"
    ],
    "other": "Otra alergia o intolerancia",
    "detail": "Especificá qué sustancia te afecta y qué debemos tener en cuenta.",
    "example": "Ej.: alergia a la penicilina; evitar medicamentos que la contengan."
  },
  {
    "id": "surgery",
    "title": "Intervenciones quirúrgicas y lesiones",
    "desc": "Operaciones o lesiones anteriores que todavía requieran cuidados o adaptaciones durante la actividad.",
    "options": [
      "Rodilla, meniscos o ligamentos",
      "Columna",
      "Cadera",
      "Fracturas",
      "Intervenciones abdominales (vesícula, apéndice, cesárea, etc.)",
      "Intervenciones cardíacas"
    ],
    "other": "Otra intervención o lesión",
    "detail": "Indicá qué intervención o lesión tuviste y qué cuidados necesitás actualmente.",
    "example": "Ej.: operación de meniscos; necesito evitar saltos."
  },
  {
    "id": "medication",
    "title": "Medicación",
    "desc": "Medicamentos que el responsable de la actividad debería conocer para facilitar tu participación o actuar ante una emergencia.",
    "options": [
      "Medicación para la diabetes",
      "Medicación para la presión arterial",
      "Medicación respiratoria o inhaladores",
      "Medicación para afecciones cardíacas",
      "Anticoagulantes"
    ],
    "other": "Otra medicación relevante",
    "detail": "Indicá el nombre del medicamento y los cuidados que debemos conocer.",
    "example": "Ej.: llevo conmigo mi inhalador de rescate."
  },
  {
    "id": "restrictions",
    "title": "Indicaciones y cuidados médicos",
    "desc": "Recomendaciones o restricciones médicas que debamos respetar durante la actividad.",
    "options": [
      "Evitar ejercicios de alto impacto",
      "Evitar esfuerzos intensos",
      "Evitar levantar peso",
      "Adaptar determinados movimientos",
      "Realizar pausas adicionales"
    ],
    "other": "Otra indicación",
    "detail": "Detallá las indicaciones de tu profesional de salud.",
    "example": "Ej.: evitar saltos por indicación médica."
  },
  {
    "id": "support",
    "title": "Apoyos y adaptaciones",
    "desc": "Necesidades de asistencia o adaptaciones del espacio para facilitar tu participación.",
    "options": [
      "Asistencia para desplazarme",
      "Acceso sin escaleras",
      "Adaptación de ejercicios",
      "Apoyo para la comunicación",
      "Asistencia durante la actividad"
    ],
    "other": "Otro apoyo o adaptación",
    "detail": "Contanos qué necesitás para participar de la actividad.",
    "example": "Ej.: necesito acceder al espacio sin utilizar escaleras."
  }
] as const
