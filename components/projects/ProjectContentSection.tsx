'use client';

import { Card, Typography } from '@heroui/react';
import { useLocale } from '@/app/providers';
import { MediaGallery } from '@/components/media/MediaGallery';
import type { ProjectConfig } from '@/utils/config';
import type { ProjectContentData } from '@/utils/project-content';

export function ProjectContentSection({
  project,
  initialContent,
}: {
  project: ProjectConfig;
  initialContent: ProjectContentData;
}) {
  const { copy } = useLocale();
  if (!initialContent.imageUrls.length) return null;
  return (
    <Card>
      <Card.Header>
        <Typography.Heading level={2}>
          {copy.project.projectContent}
        </Typography.Heading>
      </Card.Header>
      <Card.Content>
        <MediaGallery
          urls={initialContent.imageUrls}
          getAlt={(index) =>
            copy.project.imageAlt
              .replace('{name}', project.name)
              .replace('{index}', String(index + 1))
          }
        />
      </Card.Content>
    </Card>
  );
}
