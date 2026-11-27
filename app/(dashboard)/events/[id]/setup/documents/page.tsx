import { EventDocuments } from '@/components/event-documents'

export default async function EventSetupDocumentsPage({
	params,
	searchParams,
}: PageProps<'/events/[id]/setup/documents'>) {
	return <EventDocuments id={(await params).id} page={(await searchParams).page} setup />
}
