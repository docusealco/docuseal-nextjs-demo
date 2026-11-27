import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/header'
import { getOptionalAccount } from '@/lib/dal'

export const metadata: Metadata = { title: 'Page not found' }

export default async function NotFound() {
	const account = await getOptionalAccount()

	return (
		<>
			<Header account={account} />
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
				<div className="mx-auto max-w-xl text-center">
					<p className="text-sm font-medium text-neutral-500">404</p>
					<h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">This link is not valid</h1>
					<p className="mt-2 text-base text-neutral-500">
						The page may have been removed or the link is incomplete. If you received it from an event organizer, ask
						them to send it again.
					</p>
					{account && (
						<Link
							href="/events"
							className="mt-8 inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
						>
							Go to events
						</Link>
					)}
				</div>
			</main>
		</>
	)
}
