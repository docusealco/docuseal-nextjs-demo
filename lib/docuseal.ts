import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import docuseal from '@docuseal/api'
import { SignJWT } from 'jose'
import type { Account, Submission, Submitter, Template } from '@/generated/prisma/client'
import { env } from '@/lib/env'
import { prisma } from '@/lib/prisma'
import { addMonths } from '@/lib/utils'

export class DocusealError extends Error {}

// The SDK throws DocusealApiError for HTTP errors and timeouts but plain errors for network failures.
async function request<T>(call: () => Promise<T>) {
	try {
		return await call()
	} catch (error) {
		throw new DocusealError(error instanceof Error ? error.message : String(error), { cause: error })
	}
}

type Signer = {
	name: string
	email?: string
	role?: string
	values?: Record<string, string>
	metadata?: Record<string, string | number>
}

const API_KEY = env.DOCUSEAL_API_KEY
const USER_EMAIL = env.DOCUSEAL_USER_EMAIL
const WEBHOOK_SECRET = env.DOCUSEAL_WEBHOOK_SECRET
const WEBHOOK_HMAC_SECRET = env.DOCUSEAL_WEBHOOK_HMAC_SECRET
const HOST = env.DOCUSEAL_HOST
const IS_CLOUD = ['docuseal.com', 'docuseal.eu'].includes(HOST)
const API_URL = IS_CLOUD ? `https://api.${HOST}` : `https://${HOST}/api`
const TOKEN_TTL = 5 * 60 * 60
const WEBHOOK_TOLERANCE = 5 * 60

export const IS_CONFIGURED = API_KEY !== '' && USER_EMAIL !== ''
export const EMBED_HOST = IS_CLOUD ? `cdn.${HOST}` : HOST
export const FORM_URL = `https://${HOST}/s`
export const TEMPLATE_FORM_URL = `https://${HOST}/d`
export const BUILDER_CSS = readFileSync(path.join(process.cwd(), 'assets/docuseal/builder.css'), 'utf8')
export const FORM_CSS = readFileSync(path.join(process.cwd(), 'assets/docuseal/form.css'), 'utf8')

docuseal.configure({ key: API_KEY, url: API_URL })

function signToken(payload: Record<string, unknown>) {
	return new SignJWT({ ...payload, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL })
		.setProtectedHeader({ alg: 'HS256' })
		.sign(new TextEncoder().encode(API_KEY))
}

function safeEqual(a: string, b: string) {
	const [bufferA, bufferB] = [Buffer.from(a), Buffer.from(b)]

	return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB)
}

export function builderToken(account: Pick<Account, 'email'>, template: Template) {
	return signToken({ user_email: USER_EMAIL, integration_email: account.email, template_id: template.docusealId })
}

export function documentPreviewToken(submitter: Submitter) {
	return signToken({ slug: submitter.slug, preview: true })
}

export function templatePreviewToken(template: Template, role: string) {
	return signToken({ slug: template.slug, role, dry_run: true })
}

// Each secret that is configured must match; with none configured every request is accepted.
export function isValidWebhook(headers: Headers, rawBody: string) {
	if (WEBHOOK_SECRET && !safeEqual(headers.get('X-Webhook-Secret') ?? '', WEBHOOK_SECRET)) return false

	if (WEBHOOK_HMAC_SECRET) {
		const [timestamp, signature] = (headers.get('X-Docuseal-Signature') ?? '').split('.')

		if (!signature || !/^\d+$/.test(timestamp)) return false
		if (Math.abs(Date.now() / 1000 - Number(timestamp)) > WEBHOOK_TOLERANCE) return false

		const expected = createHmac('sha256', WEBHOOK_HMAC_SECRET).update(`${timestamp}.${rawBody}`).digest('hex')

		if (!safeEqual(signature, expected)) return false
	}

	return true
}

export async function getSignedDocumentUrl(submission: Submission) {
	const { documents } = await request(() => docuseal.getSubmissionDocuments(submission.docusealId, { merge: true }))

	return documents?.[0]?.url ?? null
}

export async function getAuditLogUrl(submission: Submission) {
	return (await request(() => docuseal.getSubmission(submission.docusealId))).audit_log_url
}

function decodeFilename(filename: string) {
	try {
		return decodeURIComponent(filename)
	} catch {
		return filename
	}
}

export async function fileResponse(getUrl: () => Promise<string | null | undefined>) {
	let url

	try {
		url = await getUrl()
	} catch (error) {
		if (!(error instanceof DocusealError)) throw error

		return new Response(null, { status: 502 })
	}

	if (!url) return new Response(null, { status: 404 })

	const file = await fetch(url).catch(() => null)

	if (!file?.ok) return new Response(null, { status: 502 })

	const filename = decodeFilename(new URL(url).pathname.split('/').pop() || 'document.pdf')

	return new Response(file.body, {
		headers: {
			'Content-Type': file.headers.get('Content-Type') ?? 'application/pdf',
			'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
		},
	})
}

export async function getTemplateRoles(template: Template) {
	if (template.roles.length) return template.roles

	const { submitters } = await request(() => docuseal.getTemplate(template.docusealId))

	return submitters.map((submitter) => submitter.name)
}

export async function createTemplateFromFiles(
	account: Pick<Account, 'id' | 'name'>,
	files: File[],
	{ name, reusable = true }: { name?: string; reusable?: boolean } = {},
) {
	const templateName = name || path.parse(files[0].name).name
	const externalId = crypto.randomUUID()

	const documents = await Promise.all(
		files.map(async (file) => ({
			name: file.name,
			file: Buffer.from(await file.arrayBuffer()).toString('base64'),
		})),
	)
	const template = await request(() =>
		docuseal.createTemplateFromPdf({
			name: templateName,
			folder_name: account.name,
			external_id: externalId,
			shared_link: false,
			documents,
		}),
	)

	return prisma.template.create({
		data: {
			accountId: account.id,
			name: templateName,
			reusable,
			externalId,
			docusealId: template.id,
			slug: template.slug,
			roles: template.submitters.map((submitter) => submitter.name),
		},
	})
}

export async function archiveTemplate(template: Template) {
	await request(() => docuseal.archiveTemplate(template.docusealId))

	await prisma.$transaction([
		prisma.event.updateMany({ where: { templateId: template.id }, data: { templateId: null } }),
		prisma.template.update({ where: { id: template.id }, data: { archivedAt: new Date() } }),
	])
}

export async function archiveSubmission(submission: Submission) {
	await request(() => docuseal.archiveSubmission(submission.docusealId))
}

// Removes a submission that lost a race and was never attached to a document.
export async function discardSubmission(submission: Submission) {
	try {
		await archiveSubmission(submission)
	} catch (error) {
		console.error(error)
	}

	await prisma.submission.delete({ where: { id: submission.id } })
}

export async function createSubmission(
	template: Template,
	signers: Signer[],
	{ sendEmail = false, message }: { sendEmail?: boolean; message?: { subject?: string; body?: string } } = {},
) {
	const submitters = signers.map((signer) => ({ ...signer, external_id: crypto.randomUUID() }))

	const submission = await request(() =>
		docuseal.createSubmission({
			template_id: template.docusealId,
			send_email: sendEmail,
			...(message ? { message } : {}),
			submitters,
			expire_at: `${addMonths(new Date(), 1).toISOString().slice(0, 19).replace('T', ' ')} UTC`,
		}),
	)

	return prisma.submission.create({
		data: {
			accountId: template.accountId,
			templateId: template.id,
			docusealId: submission.id,
			submitters: {
				create: submitters.map((signer) => {
					const submitter = submission.submitters.find((item) => item.external_id === signer.external_id)!

					return {
						name: signer.name,
						email: signer.email,
						role: signer.role,
						externalId: signer.external_id,
						docusealId: submitter.id,
						slug: submitter.slug,
					}
				}),
			},
		},
		include: { submitters: { orderBy: { id: 'asc' } } },
	})
}
