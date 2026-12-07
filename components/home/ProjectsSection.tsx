'use client';

import { Button, ButtonRipple } from '@/components/ui/Button';
import { useAuthorSession, useLocale } from '@/app/providers';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { type ProjectConfig, type ProjectStatus } from '@/utils/config';
import { getLocaleTag, getText } from '@/utils/i18n';
import {
  applyProjectEditorData,
  projectStatuses,
  type ProjectEditorData,
} from '@/utils/project-editor';
import { projects as defaultCatalog } from '@/utils/project-catalog';
import {
  Card,
  Label,
  ListBox,
  SearchField,
  Select,
  Typography,
} from '@heroui/react';
import Fuse from 'fuse.js';
import Link from 'next/link';
import { Pencil, RotateCcw } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';

type ProjectSort = 'relevance' | 'progress-desc' | 'name-asc';

type ProjectSearchItem = {
  project: ProjectConfig;
  name: string;
  description: string;
  technologies: string[];
  statuses: string[];
  highlights: string[];
};

const ALL_FILTER_ID = 'all';
export function ProjectsSection({
  overrides,
}: {
  overrides: Record<string, ProjectEditorData>;
}) {
  const { copy, locale } = useLocale();
  const { session } = useAuthorSession();
  const projectCatalog = useMemo(
    () =>
      defaultCatalog.map((project) =>
        applyProjectEditorData(project, overrides[project.slug] ?? null),
      ),
    [overrides],
  );
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selectedStatus, setSelectedStatus] = useState<ProjectStatus>();
  const [sort, setSort] = useState<ProjectSort>('relevance');
  const collator = useMemo(
    () => new Intl.Collator(getLocaleTag(locale), { sensitivity: 'base' }),
    [locale],
  );

  const search = useMemo(
    () =>
      new Fuse<ProjectSearchItem>(
        projectCatalog.map((project) => ({
          project,
          name: project.name,
          description: [
            getText(project.shortDescription, locale),
            getText(project.longDescription, locale),
          ].join(' '),
          technologies: project.technologies,
          statuses: project.status.map((status) => copy.project.status[status]),
          highlights: project.highlights.map((highlight) =>
            getText(highlight, locale),
          ),
        })),
        {
          keys: [
            { name: 'name', weight: 0.5 },
            { name: 'technologies', weight: 0.2 },
            { name: 'statuses', weight: 0.15 },
            { name: 'description', weight: 0.1 },
            { name: 'highlights', weight: 0.05 },
          ],
          threshold: 0.35,
          ignoreLocation: true,
        },
      ),
    [copy.project.status, locale, projectCatalog],
  );

  const projects = useMemo(() => {
    const normalizedQuery = deferredQuery.trim();
    const matched = normalizedQuery
      ? search.search(normalizedQuery).map(({ item }) => item.project)
      : projectCatalog;
    const filtered = matched.filter(
      (project) => !selectedStatus || project.status.includes(selectedStatus),
    );

    if (sort === 'progress-desc') {
      return [...filtered].sort(
        (firstProject, secondProject) =>
          secondProject.progress - firstProject.progress,
      );
    }

    if (sort === 'name-asc') {
      return [...filtered].sort((firstProject, secondProject) =>
        collator.compare(firstProject.name, secondProject.name),
      );
    }

    return filtered;
  }, [collator, deferredQuery, projectCatalog, search, selectedStatus, sort]);

  return (
    <section
      id="projects"
      className="scroll-mt-20 flex flex-col gap-4 border-t border-border pt-6 sm:pt-8"
    >
      <Typography.Heading level={2}>
        {copy.home.projectsTitle.replace(
          '{count}',
          String(projectCatalog.length),
        )}
      </Typography.Heading>

      <div className="grid gap-3 lg:grid-cols-2 lg:items-end">
        <SearchField value={query} onChange={setQuery} fullWidth>
          <Label className="sr-only">{copy.home.projectsSearchLabel}</Label>
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input
              placeholder={copy.home.projectsSearchPlaceholder}
            />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex min-w-0 flex-1 items-end gap-2">
            <Select
              className="min-w-0 flex-1"
              value={selectedStatus ?? ALL_FILTER_ID}
              onChange={(value) => {
                if (value === ALL_FILTER_ID || value === null) {
                  setSelectedStatus(undefined);
                  return;
                }

                if (typeof value === 'string') {
                  setSelectedStatus(value as ProjectStatus);
                }
              }}
            >
              <Label className="sr-only">{copy.home.projectsFilters}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id={ALL_FILTER_ID} textValue={copy.home.all}>
                    {copy.home.all}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  {projectStatuses.map((status) => (
                    <ListBox.Item
                      key={status}
                      id={status}
                      textValue={copy.project.status[status]}
                    >
                      {copy.project.status[status]}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          </div>

          <div className="flex items-end gap-2 sm:shrink-0">
            <Select
              className="min-w-0 flex-1"
              value={sort}
              onChange={(value) => {
                if (
                  value === 'relevance' ||
                  value === 'progress-desc' ||
                  value === 'name-asc'
                ) {
                  setSort(value);
                }
              }}
            >
              <Label className="sr-only">{copy.home.projectsSort}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item
                    id="relevance"
                    textValue={copy.home.sortRelevance}
                  >
                    {copy.home.sortRelevance}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item
                    id="progress-desc"
                    textValue={copy.home.sortProgress}
                  >
                    {copy.home.sortProgress}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="name-asc" textValue={copy.home.sortName}>
                    {copy.home.sortName}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                </ListBox>
              </Select.Popover>
            </Select>
          </div>
        </div>
      </div>

      <p role="status" className="sr-only">
        {copy.toolsPage.resultCount.replace('{count}', String(projects.length))}
      </p>
      {query || selectedStatus || sort !== 'relevance' ? (
        <div className="flex justify-end lg:col-span-2">
          <Button
            size="sm"
            variant="tertiary"
            onPress={() => {
              setQuery('');
              setSelectedStatus(undefined);
              setSort('relevance');
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {copy.toolsPage.resetAll}
          </Button>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <div key={project.slug} className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-1 flex-col">
              <ProjectCard project={project} />
            </div>
            {session?.authenticated ? (
              <Link
                href={`/project/${project.slug}/edit`}
                className="button button--tertiary button--sm self-end"
                aria-label={`${copy.projectEditor.edit}: ${project.name}`}
              >
                <ButtonRipple />
                <Pencil className="size-4" />
                {copy.projectEditor.edit}
              </Link>
            ) : null}
          </div>
        ))}
        {projects.length === 0 ? (
          <Card variant="secondary" className="col-span-full">
            <Card.Content className="text-sm text-muted">
              {copy.home.noProjects}
            </Card.Content>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
