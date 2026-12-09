import PresentationViewer from '@/components/presentations/PresentationViewer'

export default async function PresentationViewerPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <PresentationViewer presentationId={id} />
}
