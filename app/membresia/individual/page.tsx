import MembresiaDetalle from '@/components/membresia/MembresiaDetalle'

export default function MembresiaIndividualPage() {
  return (
    <MembresiaDetalle
      tipo="individual"
      titulo="Membresía Individual"
      descripcion="Para personas naturales que buscan desarrollarse en debate, diplomacia y pensamiento crítico como parte de la comunidad de SoPeD."
      paraQuien="Personas naturales interesadas en formarse y participar en la comunidad académica de SoPeD."
      incluye={[
        'Participación en programas académicos SoPeD, según convocatoria',
        'Participación en MUN y debate escolar',
        'Certificaciones por programa completado',
        'Comunidad estudiantil de SoPeD',
        'Orientación para participar en eventos y talleres',
      ]}
    />
  )
}
