import { eq } from 'drizzle-orm'
import { getDb } from '@/db'
import { settings } from '@/db/schema'

type SettingsRow = typeof settings.$inferSelect

const RESTORED_BRAND_SETTINGS = {
	brandName: 'South Asian Fashion',
	brandTagline: 'Curated Luxury. Culturally Rooted.',
	contactEmail: 'hello@southasianfashion.com',
	instagramUrl: 'https://instagram.com/southasianfashion',
	facebookUrl: 'https://facebook.com/southasianfashion',
	whatsappMessage: 'Hello, I would like to start a private fitting with South Asian Fashion.',
} as const

function hasMismatchedBranding(row: SettingsRow) {
	return [
		row.brandName,
		row.brandTagline,
		row.contactEmail,
		row.instagramUrl,
		row.facebookUrl,
		row.whatsappMessage,
	].some((value) => /bookube/i.test(value ?? ''))
}

/**
 * Loads the singleton store settings row and repairs the branding fields if the
 * row was accidentally overwritten with another store's identity.
 */
export async function getSiteSettingsRow(): Promise<SettingsRow | undefined> {
	const db = await getDb()
	const [row] = await db.select().from(settings).limit(1)

	if (!row || !hasMismatchedBranding(row)) {
		return row
	}

	await db.update(settings).set(RESTORED_BRAND_SETTINGS).where(eq(settings.id, row.id)).run()

	return { ...row, ...RESTORED_BRAND_SETTINGS }
}
