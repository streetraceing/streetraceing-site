'use client';

import { useLocale } from '@/app/providers';
import { GitHubCommitHistory } from '@/components/stats/GitHubCommitHistory';
import { SkillsBarChart } from '@/components/stats/SkillsBarChart';
import type { PublicGitHubCommitFeed } from '@/components/stats/types';
import { Typography } from '@heroui/react';

export function StatsSection({
  githubCommitFeed,
}: {
  githubCommitFeed: PublicGitHubCommitFeed;
}) {
  const { copy } = useLocale();
  const strings = copy.stats;

  return (
    <section
      id="stats"
      className="scroll-mt-20 flex flex-col gap-4 border-t border-border pt-6 sm:pt-8"
    >
      <div className="flex flex-col gap-1">
        <Typography.Heading level={2}>{strings.title}</Typography.Heading>
        <Typography.Paragraph className="text-muted">
          {strings.description}
        </Typography.Paragraph>
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <SkillsBarChart />
        <GitHubCommitHistory feed={githubCommitFeed} />
      </div>
    </section>
  );
}
