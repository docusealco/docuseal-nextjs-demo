import Link from 'next/link'
import { createDraft, sendTemplate } from '@/app/actions/documents'
import { ArrowRightIcon } from '@/components/icons'
import { InviteForm } from '@/components/invite-form'
import { Pagination } from '@/components/pagination'
import { UploadForm } from '@/components/upload-form'
import { getAccount, getTemplate, getTemplates } from '@/lib/dal'
import { getTemplateRoles } from '@/lib/docuseal'
import { defaultInvitation } from '@/lib/invitation'
import { formatShortDate } from '@/lib/utils'

type Props = PageProps<'/documents/new'>

export default async function NewDocumentPage({ searchParams }: Props) {
	const account = await getAccount()
	const { page, templateId } = await searchParams

	if (templateId !== undefined) {
		const template = await getTemplate(templateId)
		const roles = await getTemplateRoles(template)

		return (
			<div className="mx-auto max-w-xl">
				<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New document</h1>
				<p className="mt-1 mb-8 text-base text-neutral-500">
					Invite {roles.length === 1 ? 'the signer' : `the ${roles.length} signers`} of{' '}
					<span className="text-neutral-950">{template.name}</span>. DocuSeal can email the signing link to signers with
					an email; you can also copy each link and share it yourself.
				</p>
				<InviteForm
					action={sendTemplate.bind(null, template.id)}
					roles={roles}
					message={defaultInvitation(template.name, account.name)}
				/>
				<p className="mt-4 text-center text-base">
					<Link
						href="/documents/new"
						className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
					>
						Choose another template
					</Link>
				</p>
			</div>
		)
	}

	const templates = await getTemplates(page)

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New document</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Send a document for signing without an event. Choose one of your templates or upload a PDF; next you invite its
				signers.
			</p>
			{templates.items.length > 0 && (
				<>
					<div className="space-y-2">
						{templates.items.map((template) => (
							<Link
								key={template.id}
								href={`/documents/new?templateId=${template.id}`}
								className="flex h-11 w-full items-center gap-3 rounded-md border border-neutral-500 px-3.5 text-left text-base hover:border-black hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							>
								<span className="flex-1 truncate">{template.name}</span>
								<span className="text-sm text-neutral-500">{formatShortDate(template.createdAt)}</span>
								<ArrowRightIcon className="size-4 shrink-0 text-neutral-500" />
							</Link>
						))}
					</div>
					<Pagination page={templates.page} hasNext={templates.hasNext} pathname="/documents/new" />
					<div className="my-6 flex items-center gap-4 text-sm text-neutral-500">
						<span className="h-px flex-1 bg-neutral-200"></span>OR
						<span className="h-px flex-1 bg-neutral-200"></span>
					</div>
				</>
			)}
			<UploadForm
				action={createDraft}
				description="Upload one or more PDFs. Next you place the fields for each signer."
			/>
			<p className="mt-4 text-center text-base">
				<Link
					href="/documents"
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					Cancel
				</Link>
			</p>
		</div>
	)
}
