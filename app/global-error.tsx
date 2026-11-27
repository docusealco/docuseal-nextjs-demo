'use client'

import './globals.css'

export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
	return (
		<html lang="en">
			<body className="flex min-h-dvh flex-col bg-white text-neutral-950 antialiased">
				<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
					<div className="mx-auto max-w-xl text-center">
						<p className="text-sm font-medium text-neutral-500">500</p>
						<h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Something went wrong</h1>
						<p className="mt-2 text-base text-neutral-500">The page could not be loaded. Please try again.</p>
						<button
							type="button"
							onClick={() => retry()}
							className="mt-8 inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
						>
							Try again
						</button>
					</div>
				</main>
			</body>
		</html>
	)
}
