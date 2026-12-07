import { eq } from 'drizzle-orm';

import { db } from '@/db';
import { projectContents } from '@/db/schema';
import { getProjectBySlug } from '@/utils/project-catalog';
import {
  getDefaultProjectContent,
  type ProjectContentData,
} from '@/utils/project-content';
import {
  parseProjectEditorData,
  type ProjectEditorData,
} from '@/utils/project-editor';

function serialize(
  row: typeof projectContents.$inferSelect,
): ProjectContentData {
  return {
    imageUrls: row.imageUrls,
    metadata:
      row.metadata === null
        ? null
        : (parseProjectEditorData(row.metadata) ?? null),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// The author editor must not silently open stale defaults on a database error.
export async function readProjectContent(
  slug: string,
  strict = false,
): Promise<ProjectContentData | undefined> {
  if (!getProjectBySlug(slug)) return undefined;
  if (!process.env.DATABASE_URL) {
    if (strict) throw new Error('Database unavailable');
    return getDefaultProjectContent();
  }
  try {
    const [stored] = await db
      .select()
      .from(projectContents)
      .where(eq(projectContents.projectSlug, slug))
      .limit(1);
    if (strict && stored?.metadata && !parseProjectEditorData(stored.metadata))
      throw new Error('Invalid stored project metadata');
    return stored ? serialize(stored) : getDefaultProjectContent();
  } catch (error) {
    if (strict) throw error;
    try {
      const [legacy] = await db
        .select({
          imageUrls: projectContents.imageUrls,
          updatedAt: projectContents.updatedAt,
        })
        .from(projectContents)
        .where(eq(projectContents.projectSlug, slug))
        .limit(1);
      if (legacy)
        return {
          imageUrls: legacy.imageUrls,
          updatedAt: legacy.updatedAt.toISOString(),
          metadata: null,
        };
    } catch {
      /* Public pages still render the configured fallback. */
    }
    return getDefaultProjectContent();
  }
}

export async function readProjectOverrides(): Promise<
  Record<string, ProjectEditorData>
> {
  if (!process.env.DATABASE_URL) return {};
  try {
    const rows = await db
      .select({
        slug: projectContents.projectSlug,
        metadata: projectContents.metadata,
      })
      .from(projectContents);
    return Object.fromEntries(
      rows.flatMap(({ slug, metadata }) => {
        const parsed = parseProjectEditorData(metadata);
        return parsed && getProjectBySlug(slug)
          ? [[slug, parsed] as const]
          : [];
      }),
    );
  } catch {
    return {};
  }
}
