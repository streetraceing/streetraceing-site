'use client';

import { useAuthorSession, useLocale } from '@/app/providers';
import { ButtonRipple } from '@/components/ui/Button';
import { Container } from '@/components/layout/Container';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Page } from '@/components/layout/Page';
import { getText } from '@/utils/i18n';
import { applyProjectEditorData } from '@/utils/project-editor';
import { getProjectBySlug } from '@/utils/project-catalog';
import type { ProjectContentData } from '@/utils/project-content';
import type { ProjectDocumentation } from '@/utils/project-documentation';
import { Card, Typography } from '@heroui/react';
import { ArrowLeft, Pencil } from 'lucide-react';
import Link from 'next/link';

import { ProjectActions } from './ProjectActions';
import { ProjectContentSection } from './ProjectContentSection';
import { ProjectDocumentationViewer } from './ProjectDocumentationViewer';
import { ProjectDetails } from './ProjectDetails';

export function ProjectPageContent({
  slug,
  initialContent,
  documentation,
}: {
  slug: string;
  initialContent: ProjectContentData;
  documentation?: ProjectDocumentation;
}) {
  const { copy, locale } = useLocale();
  const { session } = useAuthorSession();
  const baseProject = getProjectBySlug(slug);

  if (!baseProject) {
    return null;
  }

  const project = applyProjectEditorData(baseProject, initialContent.metadata);

  return (
    <Page header={<Header />} footer={<Footer />}>
      <Container className="flex max-w-5xl flex-col gap-4 py-6 sm:py-10">
        <Link
          href="/#projects"
          className="button button--tertiary button--md self-start"
        >
          <ButtonRipple />
          <ArrowLeft className="size-4" />
          {copy.project.allProjects}
        </Link>

        <Card className="mx-auto w-full max-w-4xl overflow-hidden">
          <Card.Header className="gap-3 border-b border-border pb-4">
            <div className="flex items-start gap-3">
              {project.icon && (
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-default">
                  <project.icon className="size-6" />
                </span>
              )}
              <div className="flex min-w-0 flex-col gap-1">
                <Typography.Heading level={1}>
                  {project.name}
                </Typography.Heading>
                <Card.Description>
                  {getText(project.shortDescription, locale)}
                </Card.Description>
              </div>
            </div>
            {session?.authenticated ? (
              <Link
                href={`/project/${slug}/edit`}
                className="button button--secondary button--sm self-start"
              >
                <ButtonRipple />
                <Pencil className="size-4" />
                {copy.projectEditor.edit}
              </Link>
            ) : null}
          </Card.Header>
          <Card.Content className="gap-6 py-4 sm:py-6">
            <ProjectActions project={project} showProjectPageLink={false} />
            <ProjectDetails project={project} sectionHeadingLevel={2} />
          </Card.Content>
        </Card>

        {documentation ? (
          <Card className="mx-auto w-full max-w-4xl">
            <Card.Content>
              <ProjectDocumentationViewer
                key={`${project.slug}:${documentation.sourceUrl}`}
                projectSlug={project.slug}
                initialDocumentation={documentation}
              />
            </Card.Content>
          </Card>
        ) : null}

        {initialContent.imageUrls.length > 0 ? (
          <div className="mx-auto w-full max-w-4xl">
            <ProjectContentSection
              project={project}
              initialContent={initialContent}
            />
          </div>
        ) : null}
      </Container>
    </Page>
  );
}
