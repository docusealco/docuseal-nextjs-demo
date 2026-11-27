import { EventDocuments } from '@/components/event-documents'

export default async function EventDocumentsPage({ params, searchParams }: PageProps<'/events/[id]/documents'>) {
	return <EventDocuments id={(await params).id} page={(await searchParams).page} />
}
