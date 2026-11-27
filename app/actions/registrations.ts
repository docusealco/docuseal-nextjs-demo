'use server'

import { redirect } from 'next/navigation'
import { Prisma } from '@/generated/prisma/client'
import { getPublicEvent } from '@/lib/dal'
import { type FormState, RegistrationFormSchema, type RegistrationFormValues, errorMessages } from '@/lib/definitions'
import { DocusealError, createSubmission } from '@/lib/docuseal'
import { prisma } from '@/lib/prisma'
import { rememberRegistration } from '@/lib/registrations'
import { isRegistrationOpen } from '@/lib/status'

type RegistrationFormState = FormState<RegistrationFormValues>

export async function register(
	slug: string,
	_state: RegistrationFormState,
	formData: FormData,
): Promise<RegistrationFormState> {
	const event = await getPublicEvent(slug)

	if (!event.template || !isRegistrationOpen(event)) redirect(`/join/${event.slug}`)

	const values = { name: String(formData.get('name') ?? ''), email: String(formData.get('email') ?? '') }
	const result = RegistrationFormSchema.safeParse(values)

	if (!result.success) return { errors: errorMessages(result.error), values }

	const { name, email } = result.data
	const alreadyRegistered = { errors: ['This email is already registered for this event.'], values }

	if (await prisma.attendee.findUnique({ where: { eventId_email: { eventId: event.id, email } } })) {
		return alreadyRegistered
	}

	let submitter

	try {
		const submission = await createSubmission(event.template, [
			{ name, email, values: { 'Full Name': name }, metadata: { event_id: event.id } },
		])

		submitter = submission.submitters[0]

		await prisma.document.create({
			data: {
				account: { connect: { id: event.accountId } },
				template: { connect: { id: event.template.id } },
				submission: { connect: { id: submission.id } },
				attendee: {
					create: { accountId: event.accountId, eventId: event.id, submitterId: submitter.id, name, email },
				},
			},
		})
	} catch (error) {
		if (error instanceof DocusealError) {
			return { errors: ['Registration is unavailable right now. Please contact the organizer.'], values }
		}

		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return alreadyRegistered

		throw error
	}

	await rememberRegistration(event.id, submitter.slug)

	redirect(`/sign/${submitter.slug}`)
}
