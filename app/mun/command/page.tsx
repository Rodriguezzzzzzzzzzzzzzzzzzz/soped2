import type { Metadata } from 'next'
import CommandApp from '@/components/command/CommandApp'

export const metadata: Metadata = {
  title: 'SoPeD Command — Dirección de comités',
  description: 'Herramienta operativa de dirección de comités MUN SoPeD: sesiones, documentos, votaciones y evaluación.',
  robots: { index: false, follow: false },
}

export default function CommandPage() {
  return <CommandApp />
}
