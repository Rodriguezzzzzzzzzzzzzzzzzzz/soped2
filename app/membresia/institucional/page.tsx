import MembresiaDetalle from '@/components/membresia/MembresiaDetalle'

export default function MembresiaInstitucionalPage() {
  return (
    <MembresiaDetalle
      tipo="institucional"
      titulo="Membresía Institucional"
      descripcion="Para grupos, círculos, colegios y universidades que desean participar como delegaciones oficiales y representar a su institución en los programas de SoPeD."
      paraQuien="Instituciones educativas, círculos y grupos que buscan participar como delegación oficial."
      incluye={[
        'Representación oficial de tu institución',
        'Delegaciones completas en MUN',
        'Gestión centralizada de miembros',
        'Información y orientación sobre convocatorias y eventos',
        'Soporte directo del equipo SoPeD',
      ]}
    />
  )
}
