// Inventario: Google Sheets 1naSqWWyJI0bO1khn0Ywyq8x_9vZMMXmVl3jrVFnaNU0, gid 1869062021, filas 2–29 (2026-12-09).
// Verde y amarillo son habilitados; blanco permanece visible y deshabilitado.
export type Procedure={title:string;type:'Agenda'|'Turnos'|'Cursos'|'';sourceColor:'green'|'yellow'|'white';enabled:boolean}
export const procedureItems:Record<string,Procedure[]>={
  "doc": [
    {
      "title": "DNI",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Pasaporte",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Licencia de conducir",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "health": [
    {
      "title": "Turnos de salud",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Tarjeta Azul",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Hospital de animales",
      "type": "Turnos",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Relevamiento de personas electrodependientes",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Libreta sanitaria",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "payments": [
    {
      "title": "Tasas",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Automotor",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "sports": [
    {
      "title": "Cartelera teatral",
      "type": "Agenda",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Reserva de cancha de pádel",
      "type": "Turnos",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Inscripciones deportivas anuales",
      "type": "Cursos",
      "sourceColor": "yellow",
      "enabled": true
    }
  ],
  "education": [
    {
      "title": "Lomas contra el Bullying",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Empleo Lomas",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Aprender Lomas",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Jardines de la Comunidad",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Escuelas de formación superior del Municipio",
      "type": "Cursos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Cursos de oficios",
      "type": "Cursos",
      "sourceColor": "yellow",
      "enabled": true
    }
  ],
  "community": [
    {
      "title": "Propuestas de la Comunidad",
      "type": "Agenda",
      "sourceColor": "green",
      "enabled": true
    },
    {
      "title": "Compartir Lomas",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Newsletter",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Agenda de la Comunidad",
      "type": "Agenda",
      "sourceColor": "yellow",
      "enabled": true
    }
  ],
  "commerce": [
    {
      "title": "Habilitaciones comerciales",
      "type": "Turnos",
      "sourceColor": "white",
      "enabled": false
    },
    {
      "title": "Declaraciones Juradas",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "consumer": [
    {
      "title": "Reporte por cortes de luz",
      "type": "Agenda",
      "sourceColor": "white",
      "enabled": false
    }
  ],
  "unclassified": [
    {
      "title": "Reporte Vecinal",
      "type": "",
      "sourceColor": "white",
      "enabled": false
    }
  ]
}
export function isProcedureEnabled(title:string){return Object.values(procedureItems).flat().some(item=>item.title===title&&item.enabled)}
