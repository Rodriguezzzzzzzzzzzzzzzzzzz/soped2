import ProgramaDetalle from '@/components/programas/ProgramaDetalle'
import { programas } from '@/data/programas'

const programa = programas.find((p) => p.slug === 'oratoria-workshop')!

export default function OratoriaPage() {
  return <ProgramaDetalle programa={programa} disenoCompacto />
}
