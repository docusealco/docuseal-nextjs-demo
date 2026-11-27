'use server'

import { notFound, redirect } from 'next/navigation'
import { getAccount, getActiveEvent } from '@/lib/dal'
import {
	EventFormSchema,
	type EventFormValues,
	type FormState,
	IdSchema,
	SERVICE_ERROR,
	type UploadFormValues,
	errorMessages,
	uploadedFiles,
} from '@/lib/definitions'
import { DocusealError, createTemplateFromFiles } from '@/lib/docuseal'
import { setFlash } from '@/lib/flash'
import { prisma } from '@/lib/prisma'
import { today } from '@/lib/utils'

type EventFormState = FormState<EventFormValues>

function parseEventForm(formData: FormData) {
	const values = {
		name: String(formData.get('name') ?? ''),
		kind: String(formData.get('kind') ?? ''),
		startsOn: String(formData.get('startsOn') ?? ''),
		description: String(formData.get('description') ?? ''),
	}

	return { values, result: EventFormSchema.safeParse(values) }
}

export async function createEvent(_state: EventFormState, formData: FormData): Promise<EventFormState> {
	const account = await getAccount()
	const { values, result } = parseEventForm(formData)

	if (!result.success) return { errors: errorMessages(result.error), values }
	if (result.data.startsOn < today()) return { errors: ['The event date cannot be in the past.'], values }

	const event = await prisma.event.create({ data: { ...result.data, accountId: account.id } })

	redirect(`/events/${event.id}/setup/documents`)
}

export async function updateEvent(id: number, _state: EventFormState, formData: FormData): Promise<EventFormState> {
	const event = await getActiveEvent(id)
	const { values, result } = parseEventForm(formData)

	if (!result.success) return { errors: errorMessages(result.error), values }

	const dateChanged = result.data.startsOn.getTime() !== event.startsOn.getTime()

	if (dateChanged && result.data.startsOn < today()) {
		return { errors: ['The event date cannot be in the past.'], values }
	}

	await prisma.event.update({ where: { id: event.id }, data: result.data })
	await setFlash('The event has been updated.')

	redirect(`/events/${event.id}`)
}

export async function archiveEvent(id: number) {
	const event = await getActiveEvent(id)

	await prisma.event.update({ where: { id: event.id }, data: { archivedAt: new Date() } })
	await setFlash('The event has been archived.')

	redirect('/events')
}

export async function uploadEventDocuments(
	id: number,
	setup: boolean,
	_state: FormState<UploadFormValues>,
	formData: FormData,
): Promise<FormState<UploadFormValues>> {
	const account = await getAccount()
	const event = await getActiveEvent(id)
	const files = uploadedFiles(formData)
	const values = { name: String(formData.get('name') ?? '').trim() }

	if (files.length === 0) return { errors: ['Please upload at least one PDF.'], values }

	try {
		const template = await createTemplateFromFiles(account, files, values)

		await prisma.event.update({ where: { id: event.id }, data: { templateId: template.id } })
	} catch (error) {
		if (!(error instanceof DocusealError)) throw error

		return { errors: [SERVICE_ERROR], values }
	}

	redirect(setup ? `/events/${event.id}/setup/fields` : `/events/${event.id}/fields`)
}

export async function attachEventTemplate(id: number, setup: boolean, formData: FormData) {
	const account = await getAccount()
	const event = await getActiveEvent(id)
	const templateId = IdSchema.safeParse(formData.get('templateId'))
	const template = templateId.success
		? await prisma.template.findUnique({
				where: { id: templateId.data, accountId: account.id, archivedAt: null, reusable: true },
			})
		: null

	if (!template) notFound()

	await prisma.event.update({ where: { id: event.id }, data: { templateId: template.id } })

	redirect(setup ? `/events/${event.id}/setup/share` : `/events/${event.id}`)
}
