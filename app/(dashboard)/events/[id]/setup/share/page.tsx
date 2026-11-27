import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ShareLink } from '@/components/share-link'
import { getActiveEvent } from '@/lib/dal'
import { isRegistrationOpen } from '@/lib/status'

export default async function EventSharePage({ params }: PageProps<'/events/[id]/setup/share'>) {
	const event = await getActiveEvent((await params).id)

	if (!event.template) redirect(`/events/${event.id}/setup/documents`)

	const open = isRegistrationOpen(event)

	return (
		<div className="mx-auto max-w-xl text-center">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
				{event.name} {open ? 'is ready' : 'is closed'}
			</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				{open ? (
					<>
						Share the registration link. Attendees register and sign{' '}
						<span className="text-neutral-950">{event.template.name}</span> as the final step.
					</>
				) : (
					'The event date has passed, so the registration link no longer accepts attendees. Change the date to reopen it.'
				)}
			</p>
			<ShareLink event={event} />
			<Link
				href={`/events/${event.id}`}
				className="mt-8 inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
			>
				Go to event
			</Link>
		</div>
	)
}
