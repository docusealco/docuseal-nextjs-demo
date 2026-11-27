import type { Metadata } from 'next'
import Link from 'next/link'
import { archiveEvent } from '@/app/actions/events'
import { ConfirmForm } from '@/components/confirm-form'
import { CopyButton } from '@/components/copy-button'
import { Description } from '@/components/description'
import { DownloadButton } from '@/components/download-button'
import { ArchiveIcon, ArrowLeftIcon, CheckIcon, CopyIcon, EyeIcon, PencilIcon, UsersIcon } from '@/components/icons'
import { Pagination } from '@/components/pagination'
import { ShareLink } from '@/components/share-link'
import { Spinner } from '@/components/spinner'
import { StatusBadge } from '@/components/status-badge'
import { SubmitButton } from '@/components/submit-button'
import { getBaseUrl } from '@/lib/base-url'
import { countAttendees, getAttendees, getEvent } from '@/lib/dal'
import { EVENT_KINDS } from '@/lib/definitions'
import { documentStatus, isExpired, isRegistrationOpen } from '@/lib/status'
import { formatDate, formatShortDate } from '@/lib/utils'

const BUTTON =
	'inline-flex h-11 items-center justify-center rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'
const ROW_BUTTON =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9'

type Props = PageProps<'/events/[id]'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return { title: (await getEvent((await params).id)).name }
}

export default async function EventPage({ params, searchParams }: Props) {
	const event = await getEvent((await params).id)
	const [attendees, attendeesCount, baseUrl] = await Promise.all([
		getAttendees(event.id, (await searchParams).page),
		countAttendees(event.id),
		getBaseUrl(),
	])

	return (
		<>
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<Link
						href={event.archivedAt ? '/events?archived=true' : '/events'}
						className="-mt-3 inline-flex h-11 items-center gap-1.5 text-base text-neutral-500 hover:text-neutral-950"
					>
						<ArrowLeftIcon className="size-4 shrink-0" />
						Events
					</Link>
					<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{event.name}</h1>
					<p className="mt-2 text-base text-neutral-500">
						{EVENT_KINDS[event.kind]} &middot; {formatDate(event.startsOn)}
						{event.archivedAt && ` · Archived ${formatDate(event.archivedAt)}`}
					</p>
				</div>
				{!event.archivedAt && (
					<div className="flex gap-2">
						<Link href={`/events/${event.id}/edit`} className={BUTTON}>
							Edit
						</Link>
						<ConfirmForm
							action={archiveEvent.bind(null, event.id)}
							message="Archive this event? Registration closes and the event leaves your list. Its documents stay in Documents."
						>
							<SubmitButton className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
								<Spinner />
								<ArchiveIcon className="size-4 shrink-0 group-disabled:hidden" />
								Archive
							</SubmitButton>
						</ConfirmForm>
					</div>
				)}
			</div>
			{event.description && (
				<div className="mt-6 max-w-prose space-y-4 text-base/7 text-neutral-700">
					<Description text={event.description} />
				</div>
			)}
			<section className="mt-10 rounded-xl border border-neutral-200 p-4 sm:p-6">
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div>
						<h2 className="text-lg font-semibold tracking-tight">Waivers and agreements</h2>
						<p className="text-base text-neutral-500">
							{event.template?.name ||
								(event.archivedAt ? 'No documents attached.' : 'Registration opens once documents are attached.')}
						</p>
					</div>
					{!event.archivedAt && (
						<div className="flex gap-2">
							{event.template ? (
								<>
									<Link href={`/events/${event.id}/fields`} className={`${BUTTON} gap-2`}>
										<PencilIcon className="size-4 shrink-0" />
										Edit fields
									</Link>
									<Link href={`/events/${event.id}/documents`} className={BUTTON}>
										Replace
									</Link>
								</>
							) : (
								<Link
									href={`/events/${event.id}/setup/documents`}
									className="inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
								>
									Add documents
								</Link>
							)}
						</div>
					)}
				</div>
				{event.template && !event.archivedAt && (
					<div className="mt-5 border-t border-neutral-200 pt-5">
						<h2 className="mb-1.5 text-sm font-medium">Registration link</h2>
						{!isRegistrationOpen(event) && (
							<p className="mb-3 text-sm text-neutral-500">Registration is closed because the event date has passed.</p>
						)}
						<ShareLink event={event} />
					</div>
				)}
			</section>
			<section className="mt-10">
				<h2 className="text-lg font-semibold tracking-tight">
					Attendees <span className="font-normal text-neutral-500">{attendeesCount}</span>
				</h2>
				{attendees.items.length === 0 ? (
					<div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-8 text-center text-base text-neutral-500">
						<UsersIcon className="mx-auto mb-3 size-8 text-neutral-500" />
						No registrations yet.
					</div>
				) : (
					<div className="mt-3 rounded-xl border border-neutral-200 md:overflow-x-auto">
						<table className="w-full text-left text-base">
							<thead className="hidden border-b border-neutral-200 bg-neutral-50 text-xs tracking-wide text-neutral-600 uppercase md:table-header-group">
								<tr>
									<th className="px-6 py-3 font-medium">Name</th>
									<th className="px-6 py-3 font-medium">Email</th>
									<th className="px-6 py-3 font-medium">Registered</th>
									<th className="px-6 py-3 font-medium">Status</th>
									<th className="px-6 py-3"></th>
								</tr>
							</thead>
							<tbody className="block divide-y divide-neutral-200 md:table-row-group">
								{attendees.items.map((attendee) => {
									const { document, submitter } = attendee

									if (!document) return null

									const viewable = !document.archivedAt || Boolean(submitter.completedAt)

									return (
										<tr
											key={attendee.id}
											className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-4 hover:bg-neutral-50 md:table-row md:p-0"
										>
											<td className="block font-medium md:table-cell md:px-6 md:py-4">
												{viewable ? (
													<Link href={`/documents/${document.id}`} className="after:absolute after:inset-0">
														{attendee.name}
													</Link>
												) : (
													attendee.name
												)}
											</td>
											<td className="col-start-1 row-start-2 block truncate text-sm text-neutral-500 md:table-cell md:px-6 md:py-4 md:text-base">
												{attendee.email}
											</td>
											<td className="hidden text-neutral-500 md:table-cell md:px-6 md:py-4">
												{formatShortDate(attendee.createdAt)}
											</td>
											<td className="col-start-2 row-start-1 block justify-self-end md:table-cell md:px-6 md:py-4">
												<StatusBadge status={documentStatus(document)} completedAt={submitter.completedAt} />
											</td>
											<td className="col-span-2 row-start-3 block md:table-cell md:px-6 md:py-4 md:text-right">
												<div className="relative z-10 flex gap-2 w-fit md:ml-auto">
													{viewable ? (
														<Link href={`/documents/${document.id}`} className={ROW_BUTTON}>
															<EyeIcon className="size-4 shrink-0" />
															View
														</Link>
													) : (
														<span className="text-sm whitespace-nowrap text-neutral-500">Document archived</span>
													)}
													{submitter.completedAt ? (
														<DownloadButton href={`/api/documents/${document.id}/download`} className={ROW_BUTTON} />
													) : (
														!(document.submission && isExpired(document.submission)) &&
														!document.archivedAt && (
															<CopyButton
																className="inline-block"
																text={`${baseUrl}/sign/${submitter.slug}`}
																title="Copy the signing link for this attendee"
																buttonClassName="group inline-grid h-10 cursor-pointer items-center justify-items-center rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9"
															>
																<span className="col-start-1 row-start-1 inline-flex items-center gap-2 group-data-copied:invisible">
																	<CopyIcon className="size-4 shrink-0" />
																	Copy link
																</span>
																<span className="invisible col-start-1 row-start-1 inline-flex items-center gap-2 group-data-copied:visible">
																	<CheckIcon className="size-4 shrink-0" />
																	Copied
																</span>
															</CopyButton>
														)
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
				<Pagination page={attendees.page} hasNext={attendees.hasNext} pathname={`/events/${event.id}`} />
			</section>
		</>
	)
}
