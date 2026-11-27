import { EventFields } from '@/components/event-fields'

export default async function EventSetupFieldsPage({ params }: PageProps<'/events/[id]/setup/fields'>) {
	return <EventFields id={(await params).id} setup />
}
