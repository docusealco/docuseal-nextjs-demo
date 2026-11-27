'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Errors } from '@/components/errors'
import { Spinner } from '@/components/spinner'
import { SubmitButton } from '@/components/submit-button'
import { EVENT_KINDS, type EventFormValues, type FormState } from '@/lib/definitions'
import { INPUT } from '@/components/styles'

type State = FormState<EventFormValues>

type Props = {
	action: (state: State, formData: FormData) => Promise<State>
	event: EventFormValues
	minDate: string
	cancelHref: string
	submitLabel: string
}

export function EventForm({ action, event, minDate, cancelHref, submitLabel }: Props) {
	const [{ errors, values = event }, formAction] = useActionState(action, { errors: [] })

	return (
		<form className="space-y-6" action={formAction}>
			<Errors messages={errors} />
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="name">
					Name
				</label>
				<input
					required
					autoFocus
					autoComplete="off"
					className={INPUT}
					type="text"
					name="name"
					id="name"
					defaultValue={values.name}
				/>
			</div>
			<div>
				<span className="mb-1.5 block text-sm font-medium">Event type</span>
				<div className="grid grid-cols-3 gap-2">
					{Object.entries(EVENT_KINDS).map(([kind, label]) => (
						<label
							key={kind}
							className="flex h-11 cursor-pointer items-center justify-center rounded-md border border-neutral-500 px-3 text-base font-medium hover:bg-neutral-50 has-checked:border-black has-checked:bg-black has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-black"
						>
							<input className="sr-only" type="radio" name="kind" value={kind} defaultChecked={values.kind === kind} />
							{label}
						</label>
					))}
				</div>
			</div>
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="startsOn">
					Date
				</label>
				<input
					required
					min={minDate}
					className={INPUT}
					type="date"
					name="startsOn"
					id="startsOn"
					defaultValue={values.startsOn}
				/>
			</div>
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="description">
					Description
				</label>
				<textarea
					rows={4}
					className="block w-full rounded-md border border-neutral-500 px-3.5 py-2.5 text-base placeholder:text-neutral-500 focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
					name="description"
					id="description"
					defaultValue={values.description}
				/>
			</div>
			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<Link
					href={cancelHref}
					className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
				>
					Cancel
				</Link>
				<SubmitButton className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
					<Spinner />
					{submitLabel}
				</SubmitButton>
			</div>
		</form>
	)
}
