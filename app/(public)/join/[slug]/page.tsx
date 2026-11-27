import type { Metadata } from 'next'
import Link from 'next/link'
import { register } from '@/app/actions/registrations'
import { RegistrationForm } from '@/app/(public)/join/[slug]/registration-form'
import { Description } from '@/components/description'
import { Header } from '@/components/header'
import { JoinSteps } from '@/components/steps'
import { getPublicEvent, getRegisteredAttendee } from '@/lib/dal'
import { EVENT_KINDS } from '@/lib/definitions'
import { getRegistration } from '@/lib/registrations'
import { isRegistrationOpen } from '@/lib/status'
import { formatDate, today } from '@/lib/utils'

type Props = PageProps<'/join/[slug]'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return { title: (await getPublicEvent((await params).slug)).name }
}

export default async function JoinPage({ params }: Props) {
	const event = await getPublicEvent((await params).slug)
	const registeredSlug = await getRegistration(event.id)
	const registered = registeredSlug ? await getRegisteredAttendee(event.id, registeredSlug) : null
	const completed = Boolean(registered?.submitter.completedAt)

	return (
		<>
			<Header brandHref={`/join/${event.slug}`}>
				<JoinSteps current="Register" />
			</Header>
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
				<div className="mx-auto max-w-xl">
					<p className="text-sm font-medium text-neutral-500">
						{EVENT_KINDS[event.kind]} &middot; {formatDate(event.startsOn)} &middot; {event.account.name}
					</p>
					<h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{event.name}</h1>
					<div className="mt-4 space-y-4 text-base/7 text-neutral-700">
						<Description text={event.description ?? ''} />
					</div>
					{registered && (
						<div className="mt-8 flex flex-col gap-3 rounded-xl border border-neutral-500 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
							<p className="text-base">
								You registered as <span className="font-medium">{registered.name}</span>.{' '}
								<span className="text-neutral-500">
									{completed ? 'Your documents are signed.' : 'Your documents are not signed yet.'}
								</span>
							</p>
							<Link
								href={`/sign/${registered.submitter.slug}`}
								className="inline-flex h-11 shrink-0 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							>
								{completed ? 'View confirmation' : 'Continue to signing'}
							</Link>
						</div>
					)}
					{event.template && isRegistrationOpen(event) ? (
						<RegistrationForm
							action={register.bind(null, event.slug)}
							registered={Boolean(registered)}
							templateName={event.template.name}
						/>
					) : (
						<p className="mt-8 rounded-lg border border-dashed border-neutral-300 p-5 text-center text-base text-neutral-500">
							{event.startsOn < today()
								? 'Registration is closed for this event.'
								: 'Registration is not open yet. Please check back later.'}
						</p>
					)}
				</div>
			</main>
		</>
	)
}
