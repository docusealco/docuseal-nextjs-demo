'use client'

import { useActionState } from 'react'
import { Errors } from '@/components/errors'
import { Spinner } from '@/components/spinner'
import { SubmitButton } from '@/components/submit-button'
import type { FormState, RegistrationFormValues } from '@/lib/definitions'
import { INPUT } from '@/components/styles'

type State = FormState<RegistrationFormValues>

type Props = {
	action: (state: State, formData: FormData) => Promise<State>
	registered: boolean
	templateName: string
}

export function RegistrationForm({ action, registered, templateName }: Props) {
	const [{ errors, values }, formAction] = useActionState(action, { errors: [] })

	return (
		<form className="mt-8 space-y-4 rounded-xl border border-neutral-200 p-4 sm:p-6" action={formAction}>
			<div>
				<h2 className="text-lg font-semibold tracking-tight">{registered ? 'Register someone else' : 'Register'}</h2>
				<p className="text-base text-neutral-500">
					{registered ? 'Each person registers with their own email and signs' : 'You sign'} {templateName} in the next
					step.
				</p>
			</div>
			<Errors messages={errors} />
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="name">
					Full name
				</label>
				<input
					required
					autoComplete="name"
					className={INPUT}
					type="text"
					name="name"
					id="name"
					defaultValue={values?.name}
				/>
			</div>
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="email">
					Email
				</label>
				<input
					required
					autoComplete="email"
					className={INPUT}
					type="email"
					name="email"
					id="email"
					defaultValue={values?.email}
				/>
			</div>
			<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
				<Spinner />
				{registered ? 'Register and sign' : 'Continue to signing'}
			</SubmitButton>
		</form>
	)
}
