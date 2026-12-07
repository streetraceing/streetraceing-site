'use client';

import { useLocale } from '@/app/providers';
import type { ProjectConfig } from '@/utils/config';
import { getText } from '@/utils/i18n';
import { getProjectHref } from '@/utils/project-catalog';
import { Card } from '@heroui/react';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { ProjectProgress } from './ProjectProgress';
import { ProjectStatusChips } from './ProjectStatusChips';

type ProjectCardProps = {
  project: ProjectConfig;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const { locale } = useLocale();

  return (
    <Link
      href={getProjectHref(project)}
      className="group block h-full flex-1 rounded-2xl text-left no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Card className="flex h-full min-w-0 flex-col border border-border shadow-none transition-colors group-hover:bg-surface-secondary group-focus-visible:bg-surface-secondary">
        <Card.Header className="gap-3">
          <div className="flex items-start gap-3">
            {project.icon && (
              <span
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-default"
                aria-hidden="true"
              >
                <project.icon className="size-5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <Card.Title className="wrap-break-word">
                {project.name}
              </Card.Title>
              <Card.Description className="mt-1">
                {getText(project.shortDescription, locale)}
              </Card.Description>
            </div>
            <ArrowUpRight
              className="mt-1 size-4 shrink-0 text-muted"
              aria-hidden="true"
            />
          </div>
          <ProjectStatusChips statuses={project.status} />
        </Card.Header>
        <Card.Content className="flex-none">
          <p className="wrap-break-word text-sm text-muted">
            {project.technologies.slice(0, 3).join(' · ')}
            {project.technologies.length > 3
              ? ` +${project.technologies.length - 3}`
              : ''}
          </p>
        </Card.Content>
        <Card.Footer className="mt-auto block w-full pt-4">
          <ProjectProgress value={project.progress} />
        </Card.Footer>
      </Card>
    </Link>
  );
}
