'use server'

import { notFound, redirect } from 'next/navigation'
import type { Template } from '@/generated/prisma/client'
import { getAccount, getDocument, getDraftDocument, getTemplate } from '@/lib/dal'
import {
	type FormState,
	InviteFormSchema,
	type InviteFormValues,
	SERVICE_ERROR,
	type UploadFormValues,
	errorMessages,
	uploadedFiles,
} from '@/lib/definitions'
import {
	DocusealError,
	archiveSubmission,
	createSubmission,
	createTemplateFromFiles,
	discardSubmission,
} from '@/lib/docuseal'
import { setFlash } from '@/lib/flash'
import { prisma } from '@/lib/prisma'

type InviteFormState = FormState<InviteFormValues>

async function inviteSigners(template: Template, formData: FormData) {
	const [roles, names, emails] = ['role', 'name', 'email'].map((field) => formData.getAll(field).map(String))
	const values = {
		signers: roles.map((role, index) => ({ role, name: names[index] ?? '', email: emails[index] ?? '' })),
		subject: String(formData.get('subject') ?? ''),
		body: String(formData.get('body') ?? ''),
		sendEmail: formData.get('sendEmail') === 'on',
	}
	const result = InviteFormSchema.safeParse(values)

	if (!result.success) return { errors: errorMessages(result.error), values }

	const { signers, subject, body, sendEmail } = result.data

	try {
		const submission = await createSubmission(
			template,
			signers.map(({ role, name, email }) => ({ name, ...(email && { email }), ...(role && { role }) })),
			{ sendEmail, ...((subject || body) && { message: { ...(subject && { subject }), ...(body && { body }) } }) },
		)

		return { submission, sendEmail }
	} catch (error) {
		if (!(error instanceof DocusealError)) throw error

		return {
			errors: [
				error.message.includes('does not contain fields')
					? 'Please add at least one field before inviting signers.'
					: SERVICE_ERROR,
			],
			values,
		}
	}
}

async function redirectToDocuments(sendEmail: boolean): Promise<never> {
	await setFlash(
		sendEmail
			? 'The document has been sent to its signers.'
			: 'The document has been created. Copy the signing links to share it.',
	)

	redirect('/documents')
}

export async function createDraft(
	_state: FormState<UploadFormValues>,
	formData: FormData,
): Promise<FormState<UploadFormValues>> {
	const account = await getAccount()
	const files = uploadedFiles(formData)
	let document

	if (files.length === 0) return { errors: ['Please upload at least one PDF.'] }

	try {
		const template = await createTemplateFromFiles(account, files, { reusable: false })

		document = await prisma.document.create({ data: { accountId: account.id, templateId: template.id } })
	} catch (error) {
		if (!(error instanceof DocusealError)) throw error

		return { errors: [SERVICE_ERROR] }
	}

	redirect(`/documents/${document.id}/edit`)
}

export async function sendTemplate(
	templateId: number,
	_state: InviteFormState,
	formData: FormData,
): Promise<InviteFormState> {
	const template = await getTemplate(templateId)
	const result = await inviteSigners(template, formData)

	if (result.errors) return result

	await prisma.document.create({
		data: { accountId: template.accountId, templateId: template.id, submissionId: result.submission.id },
	})

	return redirectToDocuments(result.sendEmail)
}

export async function sendDraft(id: number, _state: InviteFormState, formData: FormData): Promise<InviteFormState> {
	const document = await getDraftDocument(id)
	const result = await inviteSigners(document.template, formData)

	if (result.errors) return result

	// Only one send of a draft wins; a second one, from another tab or a retry, gives its submission back.
	const { count } = await prisma.document.updateMany({
		where: { id: document.id, submissionId: null, archivedAt: null },
		data: { submissionId: result.submission.id },
	})

	if (count === 0) {
		await discardSubmission(result.submission)

		notFound()
	}

	return redirectToDocuments(result.sendEmail)
}

export async function archiveDocument(id: number) {
	const document = await getDocument(id)

	if (!document.archivedAt) {
		try {
			if (document.submission) await archiveSubmission(document.submission)

			await prisma.document.update({ where: { id: document.id }, data: { archivedAt: new Date() } })
			await setFlash('The document has been archived.')
		} catch (error) {
			if (!(error instanceof DocusealError)) throw error

			await setFlash(SERVICE_ERROR, 'error')
		}
	}

	redirect('/documents')
}
