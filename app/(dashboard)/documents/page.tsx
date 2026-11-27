import Link from 'next/link'
import { archiveDocument } from '@/app/actions/documents'
import { ConfirmForm } from '@/components/confirm-form'
import { CopyButton } from '@/components/copy-button'
import { DownloadButton } from '@/components/download-button'
import { ArchiveIcon, CheckIcon, CopyIcon, EyeIcon, PencilIcon, PlusIcon } from '@/components/icons'
import { Pagination } from '@/components/pagination'
import { Spinner } from '@/components/spinner'
import { StatusBadge } from '@/components/status-badge'
import { SubmitButton } from '@/components/submit-button'
import { getBaseUrl } from '@/lib/base-url'
import { getDocuments } from '@/lib/dal'
import { documentStatus, isExpired } from '@/lib/status'
import { formatDate, formatShortDate } from '@/lib/utils'

const TABS = [
	{ tab: 'all', label: 'All' },
	{ tab: 'attendees', label: 'Event registrations' },
	{ tab: 'sent', label: 'One-off' },
	{ tab: 'archived', label: 'Archived' },
] as const
const EMPTY = {
	all: 'Nothing sent yet. Send a template or a PDF for signing, without an event.',
	attendees: 'No attendee has registered yet.',
	sent: 'Nothing sent yet. Send a template or a PDF for signing, without an event.',
	archived: 'No archived documents.',
}
const BUTTON =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9'

type Props = PageProps<'/documents'>

export default async function DocumentsPage({ searchParams }: Props) {
	const { page, tab: tabParam } = await searchParams
	const tab = TABS.find((item) => item.tab === tabParam)?.tab ?? 'all'
	const [{ documents, counts }, baseUrl] = await Promise.all([getDocuments(page, tab), getBaseUrl()])

	return (
		<>
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Documents</h1>
					<p className="mt-1 text-base text-neutral-500">
						Documents you sent for signing without an event, and the ones attendees sign when they register.
					</p>
				</div>
				<Link
					href="/documents/new"
					className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
				>
					<PlusIcon className="size-4 shrink-0" />
					New document
				</Link>
			</div>
			<nav className="mt-8 flex flex-wrap items-center gap-1 text-base font-medium">
				{TABS.map((item) => {
					const current = item.tab === tab

					if (item.tab === 'archived' && counts.archived === 0 && !current) return null

					return (
						<Link
							key={item.tab}
							href={item.tab === 'all' ? '/documents' : `/documents?tab=${item.tab}`}
							aria-current={current ? 'page' : undefined}
							className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 whitespace-nowrap ${current ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-500 hover:text-neutral-950'}`}
						>
							{item.label} <span className="font-normal text-neutral-500">{counts[item.tab]}</span>
						</Link>
					)
				})}
			</nav>
			{documents.items.length === 0 ? (
				<div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-8 text-center text-base text-neutral-500">
					{EMPTY[tab]}
				</div>
			) : (
				<div className="mt-3 rounded-xl border border-neutral-200 md:overflow-x-auto">
					<table className="w-full text-left text-base">
						<thead className="hidden border-b border-neutral-200 bg-neutral-50 text-xs tracking-wide text-neutral-600 uppercase md:table-header-group">
							<tr>
								<th className="px-6 py-3 font-medium">Signers</th>
								<th className="px-6 py-3 font-medium">Document</th>
								<th className="px-6 py-3 font-medium">Status</th>
								<th className="px-6 py-3"></th>
							</tr>
						</thead>
						<tbody className="block divide-y divide-neutral-200 md:table-row-group">
							{documents.items.map((document) => {
								const submission = document.submission
								const submitters = submission?.submitters ?? []
								const draft = !submission
								const completed = Boolean(submission?.completedAt)
								const expired = Boolean(submission && isExpired(submission))
								const viewable = !document.archivedAt || completed
								const href = draft ? `/documents/${document.id}/edit` : `/documents/${document.id}`

								return (
									<tr
										key={document.id}
										className={`relative block p-4 md:table-row md:p-0 ${viewable ? 'hover:bg-neutral-50' : ''}`}
									>
										<td className="block space-y-2 md:table-cell md:px-6 md:py-4">
											{draft && (
												<p className="font-medium">
													{viewable ? (
														<Link href={href} className="after:absolute after:inset-0">
															No signers yet
														</Link>
													) : (
														'No signers yet'
													)}
												</p>
											)}
											{submitters.map((submitter, index) => (
												<div key={submitter.id} className="flex items-center justify-between gap-4">
													<div className="min-w-0">
														<p className="font-medium">
															{index === 0 && viewable ? (
																<Link href={href} className="after:absolute after:inset-0">
																	{submitter.name}
																</Link>
															) : (
																submitter.name
															)}
														</p>
														<p className="truncate text-sm text-neutral-500">
															{[submitters.length > 1 ? submitter.role : null, submitter.email || 'No email']
																.filter(Boolean)
																.join(' · ')}
														</p>
													</div>
													{!(submitter.completedAt || expired || document.archivedAt) && (
														<CopyButton
															className="relative z-10 inline-block shrink-0"
															text={`${baseUrl}/sign/${submitter.slug}`}
															title={`Copy the signing link for ${submitter.name}`}
															buttonClassName="group inline-grid h-8 cursor-pointer items-center justify-items-center rounded-md border border-neutral-300 bg-white px-2.5 text-xs font-medium whitespace-nowrap text-neutral-700 hover:border-neutral-500 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
														>
															<span className="col-start-1 row-start-1 inline-flex items-center gap-1.5 group-data-copied:invisible">
																<CopyIcon className="size-3.5 shrink-0" />
																Copy link
															</span>
															<span className="invisible col-start-1 row-start-1 inline-flex items-center gap-1.5 group-data-copied:visible">
																<CheckIcon className="size-3.5 shrink-0" />
																Copied
															</span>
														</CopyButton>
													)}
												</div>
											))}
										</td>
										<td className="mt-2 block md:mt-0 md:table-cell md:px-6 md:py-4">
											<p>{document.template.name}</p>
											<p className="text-sm text-neutral-500">
												{document.attendee ? document.attendee.event.name : formatDate(document.createdAt)}
											</p>
										</td>
										<td className="mt-2 block md:mt-0 md:table-cell md:px-6 md:py-4">
											<StatusBadge status={documentStatus(document)} completedAt={submission?.completedAt} />
										</td>
										<td className="mt-3 block md:mt-0 md:table-cell md:px-6 md:py-4">
											<div className="relative z-10 flex gap-2 w-fit md:ml-auto">
												{viewable && (
													<Link href={href} className={BUTTON}>
														{draft ? (
															<PencilIcon className="size-4 shrink-0" />
														) : (
															<EyeIcon className="size-4 shrink-0" />
														)}
														{draft ? 'Continue' : 'View'}
													</Link>
												)}
												{completed && (
													<DownloadButton href={`/api/documents/${document.id}/download`} className={BUTTON} />
												)}
												{document.archivedAt ? (
													<span className="ml-3 inline-flex items-center text-sm whitespace-nowrap text-neutral-500">
														Archived {formatShortDate(document.archivedAt)}
													</span>
												) : (
													<ConfirmForm
														action={archiveDocument.bind(null, document.id)}
														message="Archive this document? Its signing links stop working. It stays listed under Archived."
													>
														<SubmitButton
															title="Archive"
															aria-label="Archive document"
															className="group inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-neutral-500 bg-white gap-2 px-3 md:w-9 md:px-0 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 md:h-9"
														>
															<Spinner />
															<ArchiveIcon className="size-4 shrink-0 group-disabled:hidden" />
															<span className="md:hidden">Archive</span>
														</SubmitButton>
													</ConfirmForm>
												)}
											</div>
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
			)}
			<Pagination
				page={documents.page}
				hasNext={documents.hasNext}
				pathname="/documents"
				query={{ tab: tab === 'all' ? undefined : tab }}
			/>
		</>
	)
}
