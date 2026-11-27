import type { Metadata } from 'next'
import { DownloadButton } from '@/components/download-button'
import { Header } from '@/components/header'
import { CheckIcon } from '@/components/icons'
import { JoinSteps } from '@/components/steps'
import { getSubmitter } from '@/lib/dal'
import { formatDate } from '@/lib/utils'

type Props = PageProps<'/sign/[slug]/done'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const submitter = await getSubmitter((await params).slug)

	return { title: submitter.attendee?.event.name ?? submitter.submission.template.name }
}

export default async function SignedPage({ params }: Props) {
	const submitter = await getSubmitter((await params).slug)
	const submission = submitter.submission
	const event = submitter.attendee?.event

	return (
		<>
			<Header brandHref={event ? `/join/${event.slug}` : `/sign/${submitter.slug}`}>
				{event && <JoinSteps current="Done" />}
			</Header>
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
				<div className="mx-auto max-w-xl text-center">
					<span className="mx-auto flex size-12 items-center justify-center rounded-full bg-black text-white">
						<CheckIcon className="size-6" />
					</span>
					{event ? (
						<>
							<h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
								You&apos;re registered, {submitter.name}
							</h1>
							<p className="mt-2 text-base text-neutral-500">
								Your signed documents for <span className="text-neutral-950">{event.name}</span> are with{' '}
								{event.account.name}. Keep a copy for yourself. See you on {formatDate(event.startsOn)}.
							</p>
						</>
					) : (
						<>
							<h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Thank you, {submitter.name}</h1>
							<p className="mt-2 text-base text-neutral-500">
								You signed <span className="text-neutral-950">{submission.template.name}</span> for{' '}
								{submission.account.name}. Keep a copy for yourself.
							</p>
						</>
					)}
					<DownloadButton
						href={`/api/submitters/${submitter.slug}/download`}
						label="Download signed copy"
						className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
					/>
				</div>
			</main>
		</>
	)
}
