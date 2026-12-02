import { PrismaClient } from '@prisma/client';

/**
 * Convert a tournament name into a URL-friendly slug.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'torneo';
}

/**
 * Generate a unique slug for a tournament, appending a numeric suffix on collisions.
 */
export async function generateUniqueTournamentSlug(
  prisma: PrismaClient,
  name: string,
  excludeId?: string
): Promise<string> {
  const baseSlug = slugify(name);
  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const existing = await prisma.tournament.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {})
      },
      select: { id: true }
    });
    if (!existing) {
      return candidate;
    }
    candidate = `${baseSlug}-${counter}`;
    counter++;
  }
}
