import * as z from 'zod'
import { IdSchema } from '@/lib/definitions'
import { isValidWebhook } from '@/lib/docuseal'
import { prisma } from '@/lib/prisma'

const TIMESTAMPS = {
	'form.viewed': { field: 'openedAt', key: 'opened_at' },
	'form.started': { field: 'startedAt', key: 'started_at' },
	'form.declined': { field: 'declinedAt', key: 'declined_at' },
	'form.completed': { field: 'completedAt', key: 'completed_at' },
} as const

const Time = z.preprocess((value) => value ?? undefined, z.coerce.date()).catch(() => new Date())

const FormEvent = z.object({
	event_type: z.enum(['form.viewed', 'form.started', 'form.declined', 'form.completed']),
	data: z.looseObject({ id: IdSchema, external_id: z.string().min(1) }),
})

const SubmissionExpiredEvent = z.object({
	event_type: z.literal('submission.expired'),
	data: z.looseObject({
		id: IdSchema,
		expire_at: Time,
		submitters: z.array(z.looseObject({ external_id: z.string().nullish() })),
	}),
})

const WebhookEvent = z.discriminatedUnion('event_type', [FormEvent, SubmissionExpiredEvent])

async function updateSubmitter({ event_type, data }: z.infer<typeof FormEvent>) {
	const { field, key } = TIMESTAMPS[event_type]
	const submitter = await prisma.submitter.findUnique({ where: { externalId: data.external_id, docusealId: data.id } })

	if (!submitter) return

	await prisma.$transaction(async (tx) => {
		// Two signers completing at the same time would otherwise each see the other as still pending.
		await tx.$queryRaw`SELECT id FROM "Submission" WHERE id = ${submitter.submissionId} FOR UPDATE`

		const time = Time.parse(data[key])
		const { count } = await tx.submitter.updateMany({
			where: { id: submitter.id, [field]: null },
			data: { [field]: time },
		})

		if (count === 0 || field !== 'completedAt') return

		const pending = await tx.submitter.count({ where: { submissionId: submitter.submissionId, completedAt: null } })

		if (pending === 0) {
			await tx.submission.update({ where: { id: submitter.submissionId }, data: { completedAt: time } })
		}
	})
}

async function expireSubmission({ data }: z.infer<typeof SubmissionExpiredEvent>) {
	const externalIds = data.submitters.map(({ external_id }) => external_id).filter((id): id is string => Boolean(id))

	await prisma.submission.updateMany({
		where: { docusealId: data.id, submitters: { some: { externalId: { in: externalIds } } } },
		data: { expiredAt: data.expire_at },
	})
}

export async function POST(request: Request) {
	const body = await request.text()

	if (!isValidWebhook(request.headers, body)) return new Response(null, { status: 401 })

	let payload: unknown

	try {
		payload = JSON.parse(body)
	} catch {
		return new Response(null, { status: 400 })
	}

	const event = WebhookEvent.safeParse(payload)

	if (event.success) {
		if (event.data.event_type === 'submission.expired') await expireSubmission(event.data)
		else await updateSubmitter(event.data)
	}

	return new Response(null, { status: 200 })
}
