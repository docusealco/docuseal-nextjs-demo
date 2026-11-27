import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { DownloadButton } from '@/components/download-button'
import { ArrowLeftIcon } from '@/components/icons'
import { SigningForm } from '@/components/signing-form'
import { getBaseUrl } from '@/lib/base-url'
import { getDocument } from '@/lib/dal'
import { EMBED_HOST, FORM_CSS, FORM_URL, documentPreviewToken } from '@/lib/docuseal'
import { isExpired } from '@/lib/status'
import { formatDate, formatList } from '@/lib/utils'

type Props = PageProps<'/documents/[id]'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return { title: (await getDocument((await params).id)).template.name }
}

export default async function DocumentPage({ params }: Props) {
	const document = await getDocument((await params).id)
	const submission = document.submission

	if (!submission) redirect(`/documents/${document.id}/edit`)

	const submitters = submission.submitters
	const event = document.attendee?.event

	return (
		<>
			<div className="border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1648px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
					<div className="min-w-0">
						<Link
							href={event ? `/events/${event.id}` : '/documents'}
							className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-950"
						>
							<ArrowLeftIcon className="size-4 shrink-0" />
							{event ? event.name : 'Documents'}
						</Link>
						<p className="truncate text-base">
							<span className="font-medium">{formatList(submitters.map(({ name }) => name))}</span>{' '}
							<span className="text-neutral-500">
								&middot; {document.template.name} &middot;{' '}
								{submission.completedAt
									? `Signed ${formatDate(submission.completedAt)}`
									: isExpired(submission)
										? 'Expired'
										: 'Not signed yet'}
								{document.archivedAt && ' · Archived'}
							</span>
						</p>
					</div>
					{submission.completedAt && (
						<div className="flex shrink-0 gap-2">
							<DownloadButton
								href={`/api/documents/${document.id}/audit-log`}
								label="Audit log"
								className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							/>
							<DownloadButton
								href={`/api/documents/${document.id}/download`}
								className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							/>
						</div>
					)}
				</div>
			</div>
			<div className="relative flex min-h-0 flex-1 flex-col">
				<SigningForm
					src={`${FORM_URL}/${submitters[0].slug}`}
					host={EMBED_HOST}
					customCss={FORM_CSS}
					logo={`${await getBaseUrl()}/icon.svg`}
					className="block min-h-0 flex-1 overflow-y-auto"
					token={await documentPreviewToken(submitters[0])}
					preview
				/>
			</div>
		</>
	)
}
