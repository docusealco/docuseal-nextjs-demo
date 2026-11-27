import Link from 'next/link'
import { redirect } from 'next/navigation'
import { loginAsDemo } from '@/app/actions/auth'
import { LoginForm } from '@/app/(auth)/login/login-form'
import { ArrowRightIcon } from '@/components/icons'
import { Spinner } from '@/components/spinner'
import { SubmitButton } from '@/components/submit-button'
import { getDemoAccounts, getDemoEvent, getOptionalAccount, hasAccounts } from '@/lib/dal'
import { DEMO_PASSWORD } from '@/lib/definitions'

export default async function LoginPage() {
	if (await getOptionalAccount()) redirect('/events')
	if (!(await hasAccounts())) redirect('/signup')

	const [demoAccounts, demoEvent] = await Promise.all([getDemoAccounts(), getDemoEvent()])

	return (
		<>
			<div
				className={`mx-auto ${demoAccounts.length > 0 ? 'grid max-w-4xl gap-12 md:grid-cols-2 md:gap-16' : 'max-w-sm'}`}
			>
				<section className="min-w-0">
					<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sign in</h1>
					<p className="mt-1 text-base text-neutral-500">Manage your events and the documents attendees sign.</p>
					<LoginForm />
					<p className="mt-6 text-base text-neutral-500">
						New here?{' '}
						<Link href="/signup" className="text-neutral-950 underline underline-offset-4">
							Create an account
						</Link>
					</p>
				</section>
				{demoAccounts.length > 0 && (
					<section className="min-w-0">
						<h2 className="text-lg font-semibold tracking-tight">Demo accounts</h2>
						<p className="mt-1 text-base text-neutral-500">
							Each account has its own events and documents. Click one to sign in.
						</p>
						<div className="mt-4 space-y-2">
							{demoAccounts.map(({ name, email }) => (
								<form key={email} action={loginAsDemo.bind(null, email)}>
									<SubmitButton className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-neutral-500 p-4 text-left hover:border-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
										<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-black text-base font-medium text-white">
											{name.charAt(0)}
										</span>
										<span className="min-w-0 flex-1">
											<span className="block text-base font-medium">{name}</span>
											<span className="block truncate font-mono text-sm text-neutral-500">
												{email} / {DEMO_PASSWORD}
											</span>
										</span>
										<Spinner />
										<ArrowRightIcon className="size-5 shrink-0 text-neutral-500 group-disabled:hidden" />
									</SubmitButton>
								</form>
							))}
						</div>
						{demoEvent && (
							<p className="mt-4 text-base text-neutral-500">
								Or{' '}
								<Link href={`/join/${demoEvent.slug}`} className="text-neutral-950 underline underline-offset-4">
									try signing a document
								</Link>{' '}
								as an attendee.
							</p>
						)}
					</section>
				)}
			</div>
			<p className="mx-auto mt-12 max-w-4xl border-t border-neutral-200 pt-6 text-sm text-neutral-500">
				Event Registrations is a demo of embedding{' '}
				<a
					href="https://www.docuseal.com"
					target="_blank"
					rel="noopener"
					className="text-neutral-950 underline underline-offset-4"
				>
					DocuSeal
				</a>{' '}
				document signing into a product with its own customers: organizers prepare documents in the embedded form
				builder, attendees sign in the embedded signing form.{' '}
				<a
					href="https://www.docuseal.com/docs"
					target="_blank"
					rel="noopener"
					className="text-neutral-950 underline underline-offset-4"
				>
					Read the docs
				</a>
			</p>
		</>
	)
}
