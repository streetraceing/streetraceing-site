import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ProjectEditor } from '@/components/projects/ProjectEditor';
import { readProjectContent } from '@/lib/project-content';
import { getServerLocale } from '@/lib/server-locale';
import { isAdmin } from '@/utils/auth';
import { translations } from '@/utils/i18n';
import { getProjectBySlug } from '@/utils/project-catalog';
import { toProjectEditorData } from '@/utils/project-editor';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: translations[locale].projectEditor.edit,
    robots: { index: false, follow: false },
  };
}

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(await isAdmin())) notFound();
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  const content = await readProjectContent(slug, true).catch(() => undefined);
  return (
    <ProjectEditor
      slug={slug}
      initialData={content?.metadata ?? toProjectEditorData(project)}
      initialContent={content ?? null}
    />
  );
}
