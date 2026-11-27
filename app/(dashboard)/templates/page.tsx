import Link from 'next/link'
import { archiveTemplate } from '@/app/actions/templates'
import { ArchiveTabs } from '@/components/archive-tabs'
import { ConfirmForm } from '@/components/confirm-form'
import { ArchiveIcon, PencilIcon, PlusIcon, UploadIcon } from '@/components/icons'
import { Pagination } from '@/components/pagination'
import { Spinner } from '@/components/spinner'
import { SubmitButton } from '@/components/submit-button'
import { countTemplates, getTemplates } from '@/lib/dal'
import { formatDate } from '@/lib/utils'

type Props = PageProps<'/templates'>

export default async function TemplatesPage({ searchParams }: Props) {
	const { page, archived } = await searchParams
	const isArchived = archived !== undefined
	const [counts, templates] = await Promise.all([countTemplates(), getTemplates(page, isArchived)])

	return (
		<>
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Templates</h1>
					<p className="mt-1 text-base text-neutral-500">
						Waivers and agreements uploaded by this account. Attach a template to events, or use it to send a document
						to its signers.
					</p>
				</div>
				<Link
					href="/templates/new"
					className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
				>
					<PlusIcon className="size-4 shrink-0" />
					New template
				</Link>
			</div>
			<ArchiveTabs pathname="/templates" archived={isArchived} counts={counts} />
			{templates.items.length === 0 && isArchived ? (
				<div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-12 text-center text-base text-neutral-500">
					No archived templates.
				</div>
			) : templates.items.length === 0 ? (
				<div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-12 text-center">
					<UploadIcon className="mx-auto mb-3 size-8 text-neutral-500" />
					<p className="text-base text-neutral-500">No templates yet.</p>
					<Link
						href="/templates/new"
						className="mt-4 inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
					>
						Upload your first template
					</Link>
				</div>
			) : (
				<div className="mt-3 rounded-xl border border-neutral-200 md:overflow-x-auto">
					<table className="w-full text-left text-base">
						<thead className="hidden border-b border-neutral-200 bg-neutral-50 text-xs tracking-wide text-neutral-600 uppercase md:table-header-group">
							<tr>
								<th className="px-6 py-3 font-medium">Template</th>
								<th className="px-6 py-3 font-medium">Created</th>
								<th className="px-6 py-3"></th>
							</tr>
						</thead>
						<tbody className="block divide-y divide-neutral-200 md:table-row-group">
							{templates.items.map((template) => (
								<tr
									key={template.id}
									className={`relative block p-4 md:table-row md:p-0 ${template.archivedAt ? '' : 'hover:bg-neutral-50'}`}
								>
									<td className="block font-medium md:table-cell md:min-w-56 md:px-6 md:py-4">
										{template.archivedAt ? (
											template.name
										) : (
											<Link href={`/templates/${template.id}`} className="after:absolute after:inset-0">
												{template.name}
											</Link>
										)}
									</td>
									<td className="mt-2 block text-sm text-neutral-500 md:mt-0 md:table-cell md:px-6 md:py-4 md:text-base">
										<span className="md:hidden">Created:</span> {formatDate(template.createdAt)}
									</td>
									<td className="mt-3 block md:mt-0 md:table-cell md:px-6 md:py-4">
										<div className="relative z-10 flex gap-2 w-fit md:ml-auto">
											{template.archivedAt ? (
												<span className="text-sm whitespace-nowrap text-neutral-500">
													Archived {formatDate(template.archivedAt)}
												</span>
											) : (
												<>
													<ConfirmForm
														action={archiveTemplate.bind(null, template.id)}
														message="Archive this template? It can no longer be used for new documents or events. Documents already sent stay in Documents."
													>
														<SubmitButton className="group inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 md:h-9">
															<Spinner />
															<ArchiveIcon className="size-4 shrink-0 group-disabled:hidden" />
															Archive
														</SubmitButton>
													</ConfirmForm>
													<Link
														href={`/templates/${template.id}/edit`}
														className="inline-flex h-10 items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9"
													>
														<PencilIcon className="size-4 shrink-0" />
														Edit
													</Link>
													<Link
														href={`/documents/new?templateId=${template.id}`}
														className="inline-flex gap-2 h-10 items-center rounded-md bg-black px-3 text-sm font-medium whitespace-nowrap text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9"
													>
														<PlusIcon className="size-4 shrink-0" />
														Use
													</Link>
												</>
											)}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
			<Pagination page={templates.page} hasNext={templates.hasNext} pathname="/templates" query={{ archived }} />
		</>
	)
}
