'use client';

import { useLocale } from '@/app/providers';
import { ProjectsSection } from '@/components/home/ProjectsSection';
import { SkillsShowcase } from '@/components/home/SkillsShowcase';
import { Container } from '@/components/layout/Container';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { HomeScrollManager } from '@/components/layout/HomeScrollManager';
import { Page } from '@/components/layout/Page';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { NewsSection } from '@/components/stats/NewsSection';
import { StatsSection } from '@/components/stats/StatsSection';
import type {
  DevUpdatesFeed,
  PublicGitHubCommitFeed,
} from '@/components/stats/types';
import type { ProjectEditorData } from '@/utils/project-editor';
import { siteConfig } from '@/utils/config';
import { Typography } from '@heroui/react';

export function HomePageContent({
  projectOverrides,
  initialFeed,
  initialFeedLoaded,
  githubCommitFeed,
}: {
  projectOverrides: Record<string, ProjectEditorData>;
  initialFeed: DevUpdatesFeed;
  initialFeedLoaded: boolean;
  githubCommitFeed: PublicGitHubCommitFeed;
}) {
  const { copy } = useLocale();

  return (
    <Page header={<Header />} footer={<Footer />}>
      <HomeScrollManager />
      <Container className="flex flex-col gap-8 py-8 sm:gap-12 sm:py-12">
        <section id="bio" className="scroll-mt-20 flex flex-col gap-8">
          <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-8">
            <ProfileAvatar />
            <div className="flex min-w-0 max-w-3xl flex-col gap-3">
              <div className="flex flex-col gap-1">
                <Typography.Heading
                  level={1}
                  className="text-3xl font-semibold sm:text-4xl"
                >
                  {siteConfig.name}
                </Typography.Heading>
                <Typography.Paragraph className="text-muted">
                  {copy.home.intro}
                </Typography.Paragraph>
              </div>
              <Typography.Heading level={2} className="sr-only">
                {copy.home.bioTitle}
              </Typography.Heading>
              {copy.home.bio.map((paragraph) => (
                <Typography.Paragraph
                  key={paragraph}
                  className="leading-relaxed"
                >
                  {paragraph}
                </Typography.Paragraph>
              ))}
            </div>
          </div>

          <SkillsShowcase />
        </section>

        <ProjectsSection overrides={projectOverrides} />
        <StatsSection githubCommitFeed={githubCommitFeed} />
        <NewsSection
          initialFeed={initialFeed}
          initialFeedLoaded={initialFeedLoaded}
        />
      </Container>
    </Page>
  );
}
