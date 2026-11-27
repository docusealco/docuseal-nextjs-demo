import Link from 'next/link'
import { createTemplate } from '@/app/actions/templates'
import { UploadForm } from '@/components/upload-form'
import { verifySession } from '@/lib/dal'

export default async function NewTemplatePage() {
	await verifySession()

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New template</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Upload a waiver or agreement once and attach it to any of your events.
			</p>
			<UploadForm
				action={createTemplate}
				description="Upload one or more PDFs. Next you mark where signers fill in and sign."
				withName
			/>
			<p className="mt-4 text-center text-base">
				<Link
					href="/templates"
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					Cancel
				</Link>
			</p>
		</div>
	)
}
