import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '../generated/prisma/client'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../lib/definitions'

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })

async function main() {
	const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)

	for (const { name, email } of DEMO_ACCOUNTS) {
		await prisma.account.upsert({ where: { email }, update: {}, create: { name, email, passwordHash } })
	}
}

main().finally(() => prisma.$disconnect())
