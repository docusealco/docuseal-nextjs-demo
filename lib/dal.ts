import 'server-only'
import { cache } from 'react'
import { notFound, redirect } from 'next/navigation'
import * as z from 'zod'
import { DEMO_ACCOUNTS, IdSchema } from '@/lib/definitions'
import { paginate } from '@/lib/pagination'
import { prisma } from '@/lib/prisma'
import { readSession } from '@/lib/session'
import { today } from '@/lib/utils'

export type DocumentTab = 'all' | 'attendees' | 'sent' | 'archived'
type PageParam = string | string[] | undefined

function parseId(value: unknown) {
	const result = IdSchema.safeParse(value)

	if (!result.success) notFound()

	return result.data
}

function parseSlug(value: unknown) {
	const result = z.string().min(1).safeParse(value)

	if (!result.success) notFound()

	return result.data
}

export const verifySession = cache(async () => {
	const session = await readSession()

	if (!session?.accountId) redirect('/login')

	return { accountId: session.accountId }
})

const ACCOUNT = { id: true, name: true, email: true } as const

export const getAccount = cache(async () => {
	const { accountId } = await verifySession()
	const account = await prisma.account.findUnique({ where: { id: accountId }, select: ACCOUNT })

	if (!account) redirect('/login')

	return account
})

export const getOptionalAccount = cache(async () => {
	const session = await readSession()

	return session?.accountId ? prisma.account.findUnique({ where: { id: session.accountId }, select: ACCOUNT }) : null
})

export const getDemoAccounts = cache(async () => {
	const accounts = await prisma.account.findMany({
		where: { email: { in: DEMO_ACCOUNTS.map(({ email }) => email) } },
		select: { email: true },
	})

	return DEMO_ACCOUNTS.filter(({ email }) => accounts.some((account) => account.email === email))
})

export const getEvent = cache(async (id: unknown) => {
	const { accountId } = await verifySession()
	const event = await prisma.event.findUnique({ where: { id: parseId(id), accountId }, include: { template: true } })

	if (!event) notFound()

	return event
})

export async function getActiveEvent(id: unknown) {
	const event = await getEvent(id)

	if (event.archivedAt) notFound()

	return event
}

export const getTemplate = cache(async (id: unknown) => {
	const { accountId } = await verifySession()
	const template = await prisma.template.findUnique({
		where: { id: parseId(id), accountId, reusable: true, archivedAt: null },
	})

	if (!template) notFound()

	return template
})

// Also finds the template behind a draft document, which the builder saves like any other.
export async function getBuilderTemplate(id: unknown) {
	const { accountId } = await verifySession()
	const template = await prisma.template.findUnique({ where: { id: parseId(id), accountId, archivedAt: null } })

	if (!template) notFound()

	return template
}

export const getDocument = cache(async (id: unknown) => {
	const { accountId } = await verifySession()
	const document = await prisma.document.findUnique({
		where: { id: parseId(id), accountId },
		include: {
			template: true,
			attendee: { include: { event: true } },
			submission: { include: { submitters: { orderBy: { id: 'asc' } } } },
		},
	})

	if (!document) notFound()

	return document
})

export async function getDraftDocument(id: unknown) {
	const document = await getDocument(id)

	if (document.archivedAt || document.submission) notFound()

	return document
}

export const getPublicEvent = cache(async (slug: unknown) => {
	const event = await prisma.event.findUnique({
		where: { slug: parseSlug(slug), archivedAt: null },
		include: { account: { select: { name: true } }, template: true },
	})

	if (!event) notFound()

	return event
})

export const getSubmitter = cache(async (slug: unknown) => {
	const submitter = await prisma.submitter.findUnique({
		where: { slug: parseSlug(slug) },
		include: {
			submission: { include: { template: true, account: { select: { name: true } } } },
			attendee: { include: { event: { include: { account: { select: { name: true } } } } } },
		},
	})

	if (!submitter) notFound()

	return submitter
})

export async function hasAccounts() {
	return (await prisma.account.count()) > 0
}

export async function getDemoEvent() {
	const demoAccounts = await getDemoAccounts()

	return prisma.event.findFirst({
		where: {
			account: { email: { in: demoAccounts.map(({ email }) => email) } },
			templateId: { not: null },
			archivedAt: null,
			startsOn: { gte: today() },
		},
		orderBy: { startsOn: 'asc' },
	})
}

export async function getEvents(page: PageParam, archived: boolean) {
	const { accountId } = await verifySession()
	const [activeCount, archivedCount, events] = await Promise.all([
		prisma.event.count({ where: { accountId, archivedAt: null } }),
		prisma.event.count({ where: { accountId, archivedAt: { not: null } } }),
		paginate(page, (range) =>
			prisma.event.findMany({
				where: { accountId, archivedAt: archived ? { not: null } : null },
				include: {
					template: true,
					_count: { select: { attendees: true } },
					attendees: { where: { submitter: { completedAt: { not: null } } }, select: { id: true } },
				},
				orderBy: { startsOn: 'asc' },
				...range,
			}),
		),
	])

	return { events, counts: { active: activeCount, archived: archivedCount } }
}

export async function getEventsSharingTemplate(event: { id: number; templateId: number | null }) {
	const { accountId } = await verifySession()

	return prisma.event.findMany({
		where: { accountId, templateId: event.templateId, archivedAt: null, id: { not: event.id } },
		orderBy: { startsOn: 'asc' },
		select: { name: true },
	})
}

export async function getAttendees(eventId: number, page: PageParam) {
	const { accountId } = await verifySession()

	return paginate(page, (range) =>
		prisma.attendee.findMany({
			where: { accountId, eventId },
			include: { submitter: true, document: { include: { submission: { include: { submitters: true } } } } },
			orderBy: { createdAt: 'desc' },
			...range,
		}),
	)
}

export async function countAttendees(eventId: number) {
	const { accountId } = await verifySession()

	return prisma.attendee.count({ where: { accountId, eventId } })
}

export async function getRegisteredAttendee(eventId: number, submitterSlug: string) {
	return prisma.attendee.findFirst({
		where: { eventId, submitter: { slug: submitterSlug } },
		include: { submitter: true },
	})
}

export async function getTemplates(page: PageParam, archived = false) {
	const { accountId } = await verifySession()

	return paginate(page, (range) =>
		prisma.template.findMany({
			where: { accountId, reusable: true, archivedAt: archived ? { not: null } : null },
			orderBy: { createdAt: 'desc' },
			...range,
		}),
	)
}

export async function countTemplates() {
	const { accountId } = await verifySession()
	const [active, archived] = await Promise.all([
		prisma.template.count({ where: { accountId, reusable: true, archivedAt: null } }),
		prisma.template.count({ where: { accountId, reusable: true, archivedAt: { not: null } } }),
	])

	return { active, archived }
}

export async function getDocuments(page: PageParam, tab: DocumentTab) {
	const { accountId } = await verifySession()
	const filters = {
		all: { accountId, archivedAt: null },
		attendees: { accountId, archivedAt: null, attendeeId: { not: null } },
		sent: { accountId, archivedAt: null, attendeeId: null },
		archived: { accountId, archivedAt: { not: null } },
	}
	const [all, attendees, sent, archived, documents] = await Promise.all([
		prisma.document.count({ where: filters.all }),
		prisma.document.count({ where: filters.attendees }),
		prisma.document.count({ where: filters.sent }),
		prisma.document.count({ where: filters.archived }),
		paginate(page, (range) =>
			prisma.document.findMany({
				where: filters[tab],
				include: {
					template: true,
					attendee: { include: { event: true } },
					submission: { include: { submitters: { orderBy: { id: 'asc' } } } },
				},
				orderBy: { createdAt: 'desc' },
				...range,
			}),
		),
	])

	return { documents, counts: { all, attendees, sent, archived } }
}
