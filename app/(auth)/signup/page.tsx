import Link from 'next/link'
import { redirect } from 'next/navigation'
import { SignupForm } from '@/app/(auth)/signup/signup-form'
import { getOptionalAccount, hasAccounts } from '@/lib/dal'

export default async function SignupPage() {
	if (await getOptionalAccount()) redirect('/events')

	const showLoginLink = await hasAccounts()

	return (
		<div className="mx-auto max-w-sm">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Create an account</h1>
			<p className="mt-1 text-base text-neutral-500">Start with an empty workspace for your own events.</p>
			<SignupForm />
			{showLoginLink && (
				<p className="mt-6 text-base text-neutral-500">
					Already have one?{' '}
					<Link href="/login" className="text-neutral-950 underline underline-offset-4">
						Sign in
					</Link>
				</p>
			)}
		</div>
	)
}
