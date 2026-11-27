'use server'

import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { Prisma } from '@/generated/prisma/client'
import {
	DEMO_ACCOUNTS,
	DEMO_PASSWORD,
	type FormState,
	LoginFormSchema,
	SignupFormSchema,
	type SignupFormValues,
	errorMessages,
} from '@/lib/definitions'
import { setFlash } from '@/lib/flash'
import { prisma } from '@/lib/prisma'
import { createSession, deleteSession } from '@/lib/session'

export async function signup(
	_state: FormState<SignupFormValues>,
	formData: FormData,
): Promise<FormState<SignupFormValues>> {
	const values = { name: String(formData.get('name') ?? ''), email: String(formData.get('email') ?? '') }
	const result = SignupFormSchema.safeParse({ ...values, password: formData.get('password') })

	if (!result.success) return { errors: errorMessages(result.error), values }

	const { name, email, password } = result.data
	let account

	try {
		account = await prisma.account.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 10) } })
	} catch (error) {
		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
			return { errors: ['An account with this email already exists.'], values }
		}

		throw error
	}

	await createSession(account.id)
	await setFlash(`Welcome, ${account.name}! Your account is ready.`)

	redirect('/events')
}

export async function login(
	_state: FormState<{ email: string }>,
	formData: FormData,
): Promise<FormState<{ email: string }>> {
	const result = LoginFormSchema.safeParse({ email: formData.get('email'), password: formData.get('password') })
	const invalid = { errors: ['The email or password is incorrect.'], values: { email: result.data?.email ?? '' } }

	if (!result.success) return invalid

	const account = await prisma.account.findUnique({ where: { email: result.data.email } })

	if (!account || !(await bcrypt.compare(result.data.password, account.passwordHash))) return invalid

	await createSession(account.id)

	redirect('/events')
}

export async function loginAsDemo(email: string) {
	const account = DEMO_ACCOUNTS.some((demo) => demo.email === email)
		? await prisma.account.findUnique({ where: { email } })
		: null

	if (!account || !(await bcrypt.compare(DEMO_PASSWORD, account.passwordHash))) redirect('/login')

	await createSession(account.id)

	redirect('/events')
}

export async function logout() {
	await deleteSession()

	redirect('/login')
}
