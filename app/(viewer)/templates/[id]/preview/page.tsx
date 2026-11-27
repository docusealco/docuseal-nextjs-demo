import type { Metadata } from 'next'
import Link from 'next/link'
import { SigningForm } from '@/components/signing-form'
import { getBaseUrl } from '@/lib/base-url'
import { getTemplate } from '@/lib/dal'
import { EMBED_HOST, FORM_CSS, TEMPLATE_FORM_URL, getTemplateRoles, templatePreviewToken } from '@/lib/docuseal'

type Props = PageProps<'/templates/[id]/preview'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return { title: (await getTemplate((await params).id)).name }
}

export default async function TemplatePreviewPage({ params, searchParams }: Props) {
	const template = await getTemplate((await params).id)
	const roles = await getTemplateRoles(template)
	const roleParam = (await searchParams).role
	const role = roles.find((item) => item === roleParam) ?? roles[0]

	return (
		<>
			<div className="border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1648px] items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
					<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
						<p className="truncate text-base text-neutral-500">
							Signing preview of <span className="text-neutral-950">{template.name}</span>
						</p>
						{roles.length > 1 && (
							<nav className="flex items-center gap-1 text-sm font-medium">
								{roles.map((item) => (
									<Link
										key={item}
										href={{ pathname: `/templates/${template.id}/preview`, query: { role: item } }}
										aria-current={item === role ? 'page' : undefined}
										className={`inline-flex h-9 items-center rounded-md px-3 whitespace-nowrap ${item === role ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-500 hover:text-neutral-950'}`}
									>
										{item}
									</Link>
								))}
							</nav>
						)}
					</div>
					<Link
						href={`/templates/${template.id}`}
						className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black shrink-0"
					>
						Exit preview
					</Link>
				</div>
			</div>
			<div className="relative flex min-h-0 flex-1 flex-col">
				<SigningForm
					key={role}
					src={`${TEMPLATE_FORM_URL}/${template.slug}`}
					host={EMBED_HOST}
					customCss={FORM_CSS}
					logo={`${await getBaseUrl()}/icon.svg`}
					className="block min-h-0 flex-1 overflow-y-auto"
					token={await templatePreviewToken(template, role)}
					dryRun
					role={role}
				/>
			</div>
		</>
	)
}
