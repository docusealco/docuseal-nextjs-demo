'use client'

import { useActionState } from 'react'
import { login } from '@/app/actions/auth'
import { Errors } from '@/components/errors'
import { Spinner } from '@/components/spinner'
import { SubmitButton } from '@/components/submit-button'
import { INPUT } from '@/components/styles'

export function LoginForm() {
	const [{ errors, values }, action] = useActionState(login, { errors: [] })

	return (
		<form className="mt-8 space-y-4" action={action}>
			<Errors messages={errors} />
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="email">
					Email
				</label>
				<input
					required
					autoFocus
					autoComplete="email"
					className={INPUT}
					type="email"
					name="email"
					id="email"
					defaultValue={values?.email}
				/>
			</div>
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="password">
					Password
				</label>
				<input
					required
					autoComplete="current-password"
					className={INPUT}
					type="password"
					name="password"
					id="password"
				/>
			</div>
			<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
				<Spinner />
				Sign in
			</SubmitButton>
		</form>
	)
}
