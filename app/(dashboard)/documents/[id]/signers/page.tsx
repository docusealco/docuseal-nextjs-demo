import type { Metadata } from 'next'
import Link from 'next/link'
import { sendDraft } from '@/app/actions/documents'
import { InviteForm } from '@/components/invite-form'
import { getAccount, getDraftDocument } from '@/lib/dal'
import { getTemplateRoles } from '@/lib/docuseal'
import { defaultInvitation } from '@/lib/invitation'

type Props = PageProps<'/documents/[id]/signers'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return { title: (await getDraftDocument((await params).id)).template.name }
}

export default async function DocumentSignersPage({ params }: Props) {
	const account = await getAccount()
	const { id, template } = await getDraftDocument((await params).id)
	const roles = await getTemplateRoles(template)

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Invite signers</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Invite {roles.length === 1 ? 'the signer' : `the ${roles.length} signers`} of{' '}
				<span className="text-neutral-950">{template.name}</span>. DocuSeal can email the signing link to signers with
				an email; you can also copy each link and share it yourself.
			</p>
			<InviteForm
				action={sendDraft.bind(null, id)}
				roles={roles}
				message={defaultInvitation(template.name, account.name)}
			/>
			<p className="mt-4 text-center text-base">
				<Link
					href={`/documents/${id}/edit`}
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					Back to fields
				</Link>
			</p>
		</div>
	)
}
