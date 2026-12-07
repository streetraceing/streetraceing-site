import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/seo/JsonLd';
import { ProjectPageContent } from '@/components/projects/ProjectPageContent';
import { readProjectContent } from '@/lib/project-content';
import { readProjectDocumentation } from '@/lib/project-documentation';
import { getServerLocale } from '@/lib/server-locale';
import { getText } from '@/utils/i18n';
import { getProjectBySlug, getProjectHref } from '@/utils/project-catalog';
import { applyProjectEditorData } from '@/utils/project-editor';
import { createPageMetadata, createProjectJsonLd } from '@/utils/seo';

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getServerLocale()]);
  const baseProject = getProjectBySlug(slug);

  if (!baseProject) {
    notFound();
  }

  const content = await readProjectContent(slug);
  const project = applyProjectEditorData(
    baseProject,
    content?.metadata ?? null,
  );

  return createPageMetadata({
    locale,
    title: project.name,
    description: getText(project.shortDescription, locale),
    path: getProjectHref(project),
    keywords: project.technologies,
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const [{ slug }, locale] = await Promise.all([params, getServerLocale()]);
  const baseProject = getProjectBySlug(slug);

  if (!baseProject) {
    notFound();
  }

  const content = await readProjectContent(slug);

  if (!content) {
    notFound();
  }

  const project = applyProjectEditorData(baseProject, content.metadata);
  const documentation = await readProjectDocumentation(
    project.documentationUrl,
  );

  return (
    <>
      <JsonLd data={createProjectJsonLd(project, locale)} />
      <ProjectPageContent
        slug={project.slug}
        initialContent={content}
        documentation={documentation}
      />
    </>
  );
}
