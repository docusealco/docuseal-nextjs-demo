import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Builder, BuilderFields, FieldsRequired } from '@/components/builder'
import { getAccount, getActiveEvent, getEventsSharingTemplate } from '@/lib/dal'
import { BUILDER_CSS, EMBED_HOST, builderToken } from '@/lib/docuseal'
import { formatList } from '@/lib/utils'

const BUTTON =
	'inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'

export async function EventFields({ id, setup = false }: { id: string; setup?: boolean }) {
	const account = await getAccount()
	const event = await getActiveEvent(id)
	const template = event.template

	if (!template) redirect(setup ? `/events/${event.id}/setup/documents` : `/events/${event.id}/documents`)

	const sharedWith = await getEventsSharingTemplate(event)

	return (
		<BuilderFields>
			<div className="mb-0.5 border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
					<p className="hidden max-w-4xl text-base text-neutral-500 sm:block">
						Mark where attendees fill in and sign <span className="text-neutral-950">{template.name}</span>. Add at
						least one field; changes are saved automatically.
						{sharedWith.length > 0 && (
							<>
								{' '}
								<span className="text-neutral-950">
									This document is also used by {formatList(sharedWith.map(({ name }) => name))}, so changes apply there
									too.
								</span>
							</>
						)}
					</p>
					{setup ? (
						<div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
							<Link
								href={`/events/${event.id}/setup/documents`}
								className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							>
								Back
							</Link>
							<FieldsRequired className="grid inert:opacity-40">
								<Link href={`/events/${event.id}/setup/share`} className={BUTTON}>
									Continue
								</Link>
							</FieldsRequired>
						</div>
					) : (
						<FieldsRequired className="grid inert:opacity-40">
							<Link href={`/events/${event.id}`} className={`${BUTTON} shrink-0`}>
								Done
							</Link>
						</FieldsRequired>
					)}
				</div>
			</div>
			<Builder
				token={await builderToken(account, template)}
				host={EMBED_HOST}
				customCss={BUILDER_CSS}
				templateId={template.id}
				roles={['Attendee']}
				fieldTypes={[
					'text',
					'signature',
					'initials',
					'date',
					'number',
					'image',
					'checkbox',
					'multiple',
					'file',
					'radio',
					'select',
					'phone',
				]}
			/>
		</BuilderFields>
	)
}
