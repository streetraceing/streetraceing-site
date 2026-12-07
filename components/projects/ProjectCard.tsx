'use client';

import { useAuthorSession, useLocale } from '@/app/providers';
import { Button } from '@/components/ui/Button';
import type { ProjectConfig } from '@/utils/config';
import { getText } from '@/utils/i18n';
import { getProjectHref } from '@/utils/project-catalog';
import { Card, Dropdown, Label } from '@heroui/react';
import {
  ArrowUpRight,
  Ellipsis,
  ExternalLink,
  Images,
  Pencil,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { ProjectProgress } from './ProjectProgress';
import { ProjectStatusChips } from './ProjectStatusChips';

type ProjectCardProps = {
  project: ProjectConfig;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const { locale, copy } = useLocale();
  const { session } = useAuthorSession();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isAuthor = Boolean(session?.authenticated);
  const href = getProjectHref(project);
  const editorHref = `${href}/edit`;
  const strings = copy.projectEditor;

  return (
    <div className="relative flex min-w-0 flex-col">
      <Link
        href={href}
        onContextMenu={
          isAuthor
            ? (event) => {
                event.preventDefault();
                setIsMenuOpen(true);
              }
            : undefined
        }
        onKeyDown={
          isAuthor
            ? (event) => {
                if (
                  event.key === 'ContextMenu' ||
                  (event.shiftKey && event.key === 'F10')
                ) {
                  event.preventDefault();
                  setIsMenuOpen(true);
                }
              }
            : undefined
        }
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
              {isAuthor ? (
                <span className="size-8 shrink-0" aria-hidden="true" />
              ) : (
                <ArrowUpRight
                  className="mt-1 size-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
              )}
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
      {isAuthor ? (
        <div className="absolute top-4 right-4">
          <Dropdown isOpen={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <Dropdown.Trigger>
              <Button
                type="button"
                aria-label={`${strings.actions}: ${project.name}`}
                isIconOnly
                size="sm"
                variant="tertiary"
                className="project-card-menu-trigger relative inline-flex size-8 shrink-0 items-center justify-center p-0"
              >
                <Ellipsis
                  className="block size-4 shrink-0"
                  aria-hidden="true"
                />
              </Button>
            </Dropdown.Trigger>
            <Dropdown.Popover
              placement="bottom end"
              className="project-card-menu max-w-[calc(100vw-2rem)]"
            >
              <Dropdown.Menu
                onAction={(key) => {
                  if (key === 'edit') router.push(editorHref);
                  else if (key === 'gallery')
                    router.push(`${editorHref}#edit-gallery`);
                  else if (key === 'open') router.push(href);
                  else if (key === 'new-tab')
                    window.open(href, '_blank', 'noopener,noreferrer');
                }}
              >
                <Dropdown.Item id="edit" textValue={strings.edit}>
                  <Pencil className="size-4 shrink-0" aria-hidden="true" />
                  <Label>{strings.edit}</Label>
                </Dropdown.Item>
                <Dropdown.Item
                  id="gallery"
                  textValue={copy.project.editContent}
                >
                  <Images className="size-4 shrink-0" aria-hidden="true" />
                  <Label>{copy.project.editContent}</Label>
                </Dropdown.Item>
                <Dropdown.Item id="open" textValue={copy.project.openDetails}>
                  <ArrowUpRight
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <Label>{copy.project.openDetails}</Label>
                </Dropdown.Item>
                <Dropdown.Item id="new-tab" textValue={strings.openNewTab}>
                  <ExternalLink
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <Label>{strings.openNewTab}</Label>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </div>
      ) : null}
    </div>
  );
}
