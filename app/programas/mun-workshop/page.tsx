import ProgramaDetalle from '@/components/programas/ProgramaDetalle'
import { programas } from '@/data/programas'

const programa = programas.find((p) => p.slug === 'mun-workshop')!

export default function MUNWorkshopPage() {
  return <ProgramaDetalle programa={programa} disenoCompacto />
}
