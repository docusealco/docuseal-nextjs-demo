import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Header } from '@/components/header'
import { SigningForm } from '@/components/signing-form'
import { JoinSteps } from '@/components/steps'
import { getBaseUrl } from '@/lib/base-url'
import { getSubmitter } from '@/lib/dal'
import { EMBED_HOST, FORM_CSS, FORM_URL } from '@/lib/docuseal'

type Props = PageProps<'/sign/[slug]'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const submitter = await getSubmitter((await params).slug)

	return { title: submitter.attendee?.event.name ?? submitter.submission.template.name }
}

export default async function SignPage({ params }: Props) {
	const submitter = await getSubmitter((await params).slug)
	const event = submitter.attendee?.event

	if (submitter.completedAt) redirect(`/sign/${submitter.slug}/done`)

	const baseUrl = await getBaseUrl()

	return (
		<div className="flex h-dvh flex-col overflow-hidden">
			<Header width="wide" brandHref={event ? `/join/${event.slug}` : `/sign/${submitter.slug}`}>
				{event && <JoinSteps current="Sign" />}
			</Header>
			<main className="flex min-h-0 flex-1 flex-col">
				<p className="border-b border-neutral-200 px-4 py-2 text-center text-sm text-neutral-500">
					<span className="font-medium text-neutral-950">{event?.name ?? submitter.submission.template.name}</span>{' '}
					&middot; Signing as {submitter.name}
				</p>
				<div className="relative flex min-h-0 flex-1 flex-col">
					<SigningForm
						src={`${FORM_URL}/${submitter.slug}`}
						host={EMBED_HOST}
						customCss={FORM_CSS}
						logo={`${baseUrl}/icon.svg`}
						className="block min-h-0 flex-1 overflow-y-auto"
						email={submitter.email ?? undefined}
						completedRedirectUrl={`${baseUrl}/sign/${submitter.slug}/done`}
					/>
				</div>
			</main>
		</div>
	)
}
