'use server'

import { redirect } from 'next/navigation'
import { getAccount, getBuilderTemplate, getTemplate } from '@/lib/dal'
import {
	type FormState,
	SERVICE_ERROR,
	TemplateUpdateSchema,
	type UploadFormValues,
	uploadedFiles,
} from '@/lib/definitions'
import { DocusealError, archiveTemplate as archiveDocusealTemplate, createTemplateFromFiles } from '@/lib/docuseal'
import { setFlash } from '@/lib/flash'
import { prisma } from '@/lib/prisma'

type UploadFormState = FormState<UploadFormValues>

export async function createTemplate(_state: UploadFormState, formData: FormData): Promise<UploadFormState> {
	const account = await getAccount()
	const files = uploadedFiles(formData)
	const values = { name: String(formData.get('name') ?? '').trim() }
	let template

	if (files.length === 0) return { errors: ['Please upload at least one PDF.'], values }

	try {
		template = await createTemplateFromFiles(account, files, values)
	} catch (error) {
		if (!(error instanceof DocusealError)) throw error

		return { errors: [SERVICE_ERROR], values }
	}

	redirect(`/templates/${template.id}/edit`)
}

export async function updateTemplate(id: number, data: { name: string; roles: string[] }) {
	const template = await getBuilderTemplate(id)
	const { name, roles } = TemplateUpdateSchema.parse(data)

	await prisma.template.update({ where: { id: template.id }, data: { ...(name && { name }), roles } })
}

export async function archiveTemplate(id: number) {
	const template = await getTemplate(id)

	try {
		await archiveDocusealTemplate(template)
		await setFlash('The template has been archived.')
	} catch (error) {
		if (!(error instanceof DocusealError)) throw error

		await setFlash(SERVICE_ERROR, 'error')
	}

	redirect('/templates')
}
