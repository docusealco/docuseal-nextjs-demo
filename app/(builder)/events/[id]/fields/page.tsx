import { EventFields } from '@/components/event-fields'

export default async function EventFieldsPage({ params }: PageProps<'/events/[id]/fields'>) {
	return <EventFields id={(await params).id} />
}
