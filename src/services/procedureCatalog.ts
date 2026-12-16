// Inventario: Google Sheets 1naSqWWyJI0bO1khn0Ywyq8x_9vZMMXmVl3jrVFnaNU0, gid 1869062021, filas 2–29 (2026-12-09).
// Verde y amarillo son habilitados; blanco permanece visible y deshabilitado.
export type Procedure={title:string;description:string;type:'Agenda'|'Turnos'|'Cursos'|'';sourceColor:'green'|'yellow'|'white';enabled:boolean}
export const procedureItems:Record<string,Procedure[]>={
  "doc": [
    {
      "title": "DNI",
      "description": "Solicitá un turno para tramitar tu DNI.",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Pasaporte",
      "description": "Gestioná tu pasaporte.",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Licencia de conducir",
      "description": "Solicitá o renová tu licencia.",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "health": [
    {
      "title": "Turnos de salud",
      "description": "Solicitá atención en centros de salud.",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Tarjeta Azul",
      "description": "Consultá y gestioná tu Tarjeta Azul.",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Hospital de animales",
      "description": "Solicitá atención veterinaria.",
      "type": "Turnos",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Relevamiento de personas electrodependientes",
      "description": "Registrá información sobre electrodependencia.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Libreta sanitaria",
      "description": "Gestioná tu libreta sanitaria.",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "payments": [
    {
      "title": "Tasas",
      "description": "Consultá y pagá tus tasas municipales.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Automotor",
      "description": "Consultá tus obligaciones del automotor.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "sports": [
    {
      "title": "Cartelera teatral",
      "description": "Conocé las obras y funciones disponibles.",
      "type": "Agenda",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Reserva de cancha de pádel",
      "description": "Elegí un día y horario para jugar.",
      "type": "Turnos",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Inscripciones deportivas anuales",
      "description": "Inscribite a las actividades deportivas.",
      "type": "Cursos",
      "sourceColor": "yellow",
      "enabled": true
    }
  ],
  "education": [
    {
      "title": "Lomas contra el Bullying",
      "description": "Conocé las propuestas de prevención del bullying.",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Empleo Lomas",
      "description": "Encontrá oportunidades laborales.",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Aprender Lomas",
      "description": "Conocé las propuestas de formación.",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Jardines de la Comunidad",
      "description": "Informate sobre los jardines municipales.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Escuelas de formación superior del Municipio",
      "description": "Conocé las opciones de formación superior.",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Cursos de oficios",
      "description": "Aprendé un oficio y desarrollá habilidades.",
      "type": "Cursos",
      "sourceColor": "yellow",
      "enabled": true
    }
  ],
  "community": [
    {
      "title": "Reporte Vecinal",
      "description": "Informá situaciones que requieren atención municipal.",
      "type": "",
      "sourceColor": "white",
      "enabled": true
    },
    {
      "title": "Propuestas de la Comunidad",
      "description": "Compartí ideas para mejorar tu barrio.",
      "type": "Agenda",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Compartir Lomas",
      "description": "Conocé las iniciativas para compartir en comunidad.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Newsletter",
      "description": "Recibí novedades del Municipio.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Agenda de la Comunidad",
      "description": "Descubrí actividades y eventos en Lomas.",
      "type": "Agenda",
      "sourceColor": "yellow",
      "enabled": true
    }
  ],
  "commerce": [
    {
      "title": "Habilitaciones comerciales",
      "description": "Gestioná la habilitación de tu comercio.",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Declaraciones Juradas",
      "description": "Consultá y presentá tus declaraciones.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "consumer": [
    {
      "title": "Reporte por cortes de luz",
      "description": "Informá interrupciones del suministro eléctrico.",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "unclassified": []
}
export function isProcedureEnabled(title:string){return Object.values(procedureItems).flat().some(item=>item.title===title&&item.enabled)}

// Availability in the catalogue is distinct from an implemented prototype route.
export const procedureFlows: Readonly<Record<string,'reportIdentity'|'rules'|'agenda'|'castrationEntry'|'theaterEntry'|'sportEntry'|undefined>>={
  'Reporte Vecinal':'reportIdentity',
  'Reserva de cancha de pádel':'rules',
  'Agenda de la Comunidad':'agenda',
  'Cartelera teatral':'theaterEntry',
  'Inscripciones deportivas anuales':'sportEntry',
  'Hospital de animales':'castrationEntry',
}
