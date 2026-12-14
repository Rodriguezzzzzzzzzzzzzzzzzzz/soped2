import ProgramaDetalle from '@/components/programas/ProgramaDetalle'
import { programas } from '@/data/programas'

const programa = programas.find((p) => p.slug === 'argumentacion-y-persuasion')!

export default function ArgumentacionPage() {
  return <ProgramaDetalle programa={programa} disenoCompacto />
}
