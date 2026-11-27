import Link from 'next/link'
import { attachEventTemplate, uploadEventDocuments } from '@/app/actions/events'
import { Pagination } from '@/components/pagination'
import { Spinner } from '@/components/spinner'
import { SubmitButton } from '@/components/submit-button'
import { UploadForm } from '@/components/upload-form'
import { countAttendees, getActiveEvent, getTemplates } from '@/lib/dal'
import { formatShortDate } from '@/lib/utils'

type Props = { id: string; page: string | string[] | undefined; setup?: boolean }

export async function EventDocuments({ id, page, setup = false }: Props) {
	const event = await getActiveEvent(id)
	const [templates, attendeesCount] = await Promise.all([getTemplates(page), countAttendees(event.id)])

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Waivers and agreements</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Attendees of <span className="text-neutral-950">{event.name}</span> sign these when they register.
			</p>
			{event.template && attendeesCount > 0 && (
				<p className="mb-8 rounded-md border border-neutral-500 px-4 py-3 text-sm">
					{attendeesCount} {attendeesCount === 1 ? 'attendee' : 'attendees'} already registered with{' '}
					<span className="font-medium">{event.template.name}</span> and keep that document. A new document applies to
					people who register from now on.
				</p>
			)}
			<UploadForm
				action={uploadEventDocuments.bind(null, event.id, setup)}
				description="Upload one or more PDFs. Next you mark where attendees fill in and sign."
				withName
			/>
			{templates.items.length > 0 && (
				<>
					<div className="my-6 flex items-center gap-4 text-sm text-neutral-500">
						<span className="h-px flex-1 bg-neutral-200"></span>OR<span className="h-px flex-1 bg-neutral-200"></span>
					</div>
					<form
						className="space-y-4 rounded-xl border border-neutral-200 p-4 sm:p-6"
						action={attachEventTemplate.bind(null, event.id, setup)}
					>
						<div>
							<h2 className="text-lg font-semibold tracking-tight">Use one of your templates</h2>
							<p className="text-base text-neutral-500">
								Documents you uploaded before, with fields already in place. Events that use the same document share its
								fields.
							</p>
						</div>
						<div className="space-y-2">
							{templates.items.map((template) => (
								<label
									key={template.id}
									className="flex h-11 cursor-pointer items-center gap-3 rounded-md border border-neutral-500 px-3.5 text-base hover:bg-neutral-50 has-checked:border-black has-checked:ring-1 has-checked:ring-black"
								>
									<input
										required
										className="accent-black"
										type="radio"
										name="templateId"
										value={template.id}
										defaultChecked={template.id === event.templateId}
									/>
									<span className="flex-1">{template.name}</span>
									<span className="text-sm text-neutral-500">{formatShortDate(template.createdAt)}</span>
								</label>
							))}
						</div>
						<Pagination
							page={templates.page}
							hasNext={templates.hasNext}
							pathname={setup ? `/events/${event.id}/setup/documents` : `/events/${event.id}/documents`}
						/>
						<div className="flex justify-end">
							<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 sm:w-auto">
								<Spinner />
								Use template
							</SubmitButton>
						</div>
					</form>
				</>
			)}
			<p className="mt-4 text-center text-base">
				<Link
					href={`/events/${event.id}`}
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					{setup ? 'Skip for now' : 'Cancel'}
				</Link>
			</p>
		</div>
	)
}
