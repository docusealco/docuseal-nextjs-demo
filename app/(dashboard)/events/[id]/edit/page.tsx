import { updateEvent } from '@/app/actions/events'
import { EventForm } from '@/components/event-form'
import { getActiveEvent } from '@/lib/dal'
import { toDateInputValue, today } from '@/lib/utils'

export default async function EditEventPage({ params }: PageProps<'/events/[id]/edit'>) {
	const event = await getActiveEvent((await params).id)

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="mb-8 text-2xl font-semibold tracking-tight sm:text-3xl">Edit event</h1>
			<EventForm
				action={updateEvent.bind(null, event.id)}
				event={{
					name: event.name,
					kind: event.kind,
					startsOn: toDateInputValue(event.startsOn),
					description: event.description ?? '',
				}}
				minDate={toDateInputValue(event.startsOn < today() ? event.startsOn : today())}
				cancelHref={`/events/${event.id}`}
				submitLabel="Save"
			/>
		</div>
	)
}
