import * as z from 'zod'
import { EventKind } from '@/generated/prisma/enums'

export const PAGE_SIZE = 10

export const DEMO_PASSWORD = 'password'
export const DEMO_ACCOUNTS = [
	{ name: 'Northside Tech Meetups', email: 'northside@example.com' },
	{ name: 'Lakeshore Running Club', email: 'lakeshore@example.com' },
	{ name: 'Summit Events Co', email: 'summit@example.com' },
]

export const SERVICE_ERROR = 'We could not reach the document service. Please try again.'

export const EVENT_KINDS: Record<EventKind, string> = {
	MEETING: 'Meeting',
	CONFERENCE: 'Conference',
	SPORT: 'Sports event',
}

export type FormState<Values = undefined> = { errors: string[]; values?: Values }

const email = z
	.string()
	.trim()
	.toLowerCase()
	.pipe(z.email({ error: 'Please enter a valid email address.' }))

export const SignupFormSchema = z.object({
	name: z.string().trim().min(1, { error: 'Please enter the organization name.' }),
	email,
	password: z.string().min(6, { error: 'The password must be at least 6 characters long.' }),
})

export const LoginFormSchema = z.object({
	email: z.string().trim().toLowerCase(),
	password: z.string(),
})

export const EventFormSchema = z.object({
	name: z.string().trim().min(1, { error: 'Please enter the event name.' }),
	kind: z.enum(EventKind, { error: 'Please choose the event type.' }),
	startsOn: z.iso.date({ error: 'Please enter the event date.' }).transform((value) => new Date(value)),
	description: z
		.string()
		.trim()
		.transform((value) => value || null),
})

export const RegistrationFormSchema = z.object({
	name: z.string().trim().min(1, { error: 'Please enter your full name.' }),
	email,
})

export const InviteFormSchema = z.object({
	signers: z
		.array(
			z.object({
				role: z.string(),
				name: z.string().trim().min(1, { error: 'Please enter a name for every signer.' }),
				email: z.union([z.literal(''), email]),
			}),
		)
		.min(1, { error: 'Please enter a name for every signer.' }),
	subject: z.string().trim(),
	body: z.string().trim(),
	sendEmail: z.boolean(),
})

export const TemplateUpdateSchema = z.object({
	name: z.string().trim(),
	roles: z.array(z.string()),
})

export const IdSchema = z.coerce.number().int().positive().max(2147483647)

export type EventFormValues = Record<keyof z.input<typeof EventFormSchema>, string>
export type RegistrationFormValues = z.input<typeof RegistrationFormSchema>
export type SignupFormValues = Omit<z.input<typeof SignupFormSchema>, 'password'>
export type InviteFormValues = z.input<typeof InviteFormSchema>
export type UploadFormValues = { name: string }

export function uploadedFiles(formData: FormData) {
	return formData.getAll('files').filter((file): file is File => file instanceof File && file.size > 0)
}

export function errorMessages(error: z.ZodError) {
	return [...new Set(error.issues.map((issue) => issue.message))]
}
