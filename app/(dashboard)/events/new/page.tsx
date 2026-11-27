import { createEvent } from '@/app/actions/events'
import { EventForm } from '@/components/event-form'
import { verifySession } from '@/lib/dal'
import { addMonths, toDateInputValue, today } from '@/lib/utils'

export default async function NewEventPage() {
	await verifySession()

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New event</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">Describe the event. Waivers and agreements come next.</p>
			<EventForm
				action={createEvent}
				event={{ name: '', kind: 'CONFERENCE', startsOn: toDateInputValue(addMonths(today(), 1)), description: '' }}
				minDate={toDateInputValue(today())}
				cancelHref="/events"
				submitLabel="Continue"
			/>
		</div>
	)
}
