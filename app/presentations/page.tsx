import type { Metadata } from 'next'
import PresentationLibrary from '@/components/presentations/PresentationLibrary'

export const metadata: Metadata = {
  title: 'Presentations',
  description:
    'Upload a PowerPoint deck and preach from it with fullscreen slides, speaker notes, thumbnails, and keyboard controls.',
}

export default function PresentationsPage() {
  return <PresentationLibrary />
}
