import { getDocument } from '@/lib/dal'
import { fileResponse, getSignedDocumentUrl } from '@/lib/docuseal'
import { readSession } from '@/lib/session'

export async function GET(_request: Request, { params }: RouteContext<'/api/documents/[id]/download'>) {
	if (!(await readSession())) return new Response(null, { status: 401 })

	const { submission } = await getDocument((await params).id)

	return fileResponse(async () => submission && getSignedDocumentUrl(submission))
}
