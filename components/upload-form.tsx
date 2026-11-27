'use client'

import { useActionState } from 'react'
import { Errors } from '@/components/errors'
import { UploadIcon } from '@/components/icons'
import { Spinner } from '@/components/spinner'
import { SubmitButton } from '@/components/submit-button'
import { INPUT } from '@/components/styles'
import type { FormState, UploadFormValues } from '@/lib/definitions'

type Props = {
	action: (state: FormState<UploadFormValues>, formData: FormData) => Promise<FormState<UploadFormValues>>
	description: string
	withName?: boolean
}

export function UploadForm({ action, description, withName = false }: Props) {
	const [{ errors, values }, formAction] = useActionState(action, { errors: [] })

	return (
		<form className="space-y-4 rounded-xl border border-neutral-200 p-4 sm:p-6" action={formAction}>
			<div>
				<h2 className="text-lg font-semibold tracking-tight">Upload files</h2>
				<p className="text-base text-neutral-500">{description}</p>
			</div>
			<Errors messages={errors} />
			<input
				multiple
				accept="application/pdf"
				required
				className="block w-full cursor-pointer rounded-md border border-dashed border-neutral-500 p-5 text-sm text-neutral-500 hover:border-neutral-400 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-black file:px-3 file:py-1.5 file:text-base file:text-white"
				type="file"
				name="files"
				id="files"
			/>
			{withName && (
				<div>
					<label className="mb-1.5 block text-sm font-medium" htmlFor="name">
						Name (optional)
					</label>
					<input
						placeholder="Defaults to the file name"
						className={INPUT}
						type="text"
						defaultValue={values?.name}
						name="name"
						id="name"
					/>
				</div>
			)}
			<div className="flex justify-end">
				<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 sm:w-auto">
					<Spinner />
					<UploadIcon className="size-4 shrink-0 group-disabled:hidden" />
					Upload and add fields
				</SubmitButton>
			</div>
		</form>
	)
}
