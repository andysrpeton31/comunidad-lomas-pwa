const base = import.meta.env.BASE_URL + 'brand/'
export function Brand({municipio = false, white = false, className = ''}: {municipio?: boolean; white?: boolean; className?: string}) {
  const name = municipio ? 'municipio' : 'comunidad'
  return <img className={'brand-logo ' + className} src={base + name + (white ? '-white' : '-blue') + '.png'} alt={municipio ? 'Municipio Lomas de Zamora — Gobierno de la Comunidad' : 'Comunidad Lomas'} />
}
