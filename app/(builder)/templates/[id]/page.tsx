import type { Metadata } from 'next'
import Link from 'next/link'
import { Builder } from '@/components/builder'
import { ArrowLeftIcon, PencilIcon, PlusIcon } from '@/components/icons'
import { getAccount, getTemplate } from '@/lib/dal'
import { BUILDER_CSS, EMBED_HOST, builderToken } from '@/lib/docuseal'
import { formatDate, formatList } from '@/lib/utils'

type Props = PageProps<'/templates/[id]'>

const BUTTON =
	'inline-flex h-11 items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return { title: (await getTemplate((await params).id)).name }
}

export default async function TemplatePage({ params }: Props) {
	const account = await getAccount()
	const template = await getTemplate((await params).id)

	return (
		<>
			<div className="mb-0.5 border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
					<div className="min-w-0">
						<Link
							href="/templates"
							className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-950"
						>
							<ArrowLeftIcon className="size-4 shrink-0" />
							Templates
						</Link>
						<p className="truncate text-base">
							<span className="font-medium">{template.name}</span>{' '}
							<span className="text-neutral-500">
								&middot; {formatList(template.roles)} &middot; Created {formatDate(template.createdAt)}
							</span>
						</p>
					</div>
					<div className="grid shrink-0 grid-cols-3 gap-2 sm:flex">
						<Link href={`/templates/${template.id}/preview`} className={BUTTON}>
							Preview
						</Link>
						<Link href={`/templates/${template.id}/edit`} className={BUTTON}>
							<PencilIcon className="size-4 shrink-0" />
							Edit
						</Link>
						<Link
							href={`/documents/new?templateId=${template.id}`}
							className="inline-flex gap-2 h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
						>
							<PlusIcon className="size-4 shrink-0" />
							Use
						</Link>
					</div>
				</div>
			</div>
			<Builder
				token={await builderToken(account, template)}
				host={EMBED_HOST}
				customCss={BUILDER_CSS}
				templateId={template.id}
				preview
			/>
		</>
	)
}
