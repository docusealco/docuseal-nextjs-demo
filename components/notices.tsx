import { Suspense } from 'react'
import { FlashMessage } from '@/components/flash-message'
import { IS_CONFIGURED } from '@/lib/docuseal'
import { getFlash } from '@/lib/flash'

export async function Notices() {
	const flash = await getFlash()

	return (
		<>
			{!IS_CONFIGURED && (
				<p className="border-b border-neutral-200 bg-neutral-50 px-4 py-3 text-center text-sm sm:px-6">
					DocuSeal is not connected, so documents and signing are unavailable. Set{' '}
					<span className="font-mono">DOCUSEAL_API_KEY</span> and <span className="font-mono">DOCUSEAL_USER_EMAIL</span>{' '}
					in <span className="font-mono">.env</span> and restart the server.
				</p>
			)}
			{flash && (
				<Suspense>
					<FlashMessage key={flash.id} flash={flash} />
				</Suspense>
			)}
		</>
	)
}
