import {
  Bot,
  Code2,
  ExternalLink,
  Globe,
  Package,
  PackageSearch,
  Sparkles,
} from 'lucide-react';
import { FaGithub, FaSpotify, FaTelegram } from 'react-icons/fa6';

import type { AnyIcon, ProjectConfig, ProjectStatus } from '@/utils/config';
import type { LocalizedText } from '@/utils/i18n';
import { isJsonObject } from '@/utils/json';

export const projectIcons = {
  code: Code2,
  bot: Bot,
  package: Package,
  search: PackageSearch,
  sparkles: Sparkles,
  github: FaGithub,
  spotify: FaSpotify,
  telegram: FaTelegram,
  globe: Globe,
  link: ExternalLink,
} satisfies Record<string, AnyIcon>;
export type ProjectIcon = keyof typeof projectIcons;
export const projectStatuses: ProjectStatus[] = [
  'in-development',
  'released',
  'private',
  'closed-source',
  'open-source',
  'maintained',
  'archived',
  'paused',
  'planned',
  'beta',
];

type EditableLink = { url: string; label: LocalizedText; icon: ProjectIcon };
type EditableLog = {
  date: string;
  title: LocalizedText;
  description?: LocalizedText;
};
export type ProjectEditorData = {
  name: string;
  shortDescription: LocalizedText;
  longDescription: LocalizedText;
  colors: string[];
  status: ProjectStatus[];
  progress: number;
  technologies: string[];
  highlights: LocalizedText[];
  links: EditableLink[];
  relatedLinks: EditableLink[];
  devLog: EditableLog[];
  documentationUrl: string;
  icon: ProjectIcon;
};

function iconKey(icon: AnyIcon | undefined): ProjectIcon {
  return (
    (Object.keys(projectIcons) as ProjectIcon[]).find(
      (key) => projectIcons[key] === icon,
    ) ?? 'link'
  );
}

export function toProjectEditorData(project: ProjectConfig): ProjectEditorData {
  return {
    name: project.name,
    shortDescription: project.shortDescription,
    longDescription: project.longDescription,
    colors: project.colors,
    status: project.status,
    progress: project.progress,
    technologies: project.technologies,
    highlights: project.highlights,
    links: project.links.map((link) => ({ ...link, icon: iconKey(link.icon) })),
    relatedLinks: project.relatedLinks.map((link) => ({
      ...link,
      icon: iconKey(link.icon),
    })),
    devLog: project.devLog ?? [],
    documentationUrl: project.documentationUrl ?? '',
    icon: iconKey(project.icon),
  };
}

export function applyProjectEditorData(
  project: ProjectConfig,
  data: ProjectEditorData | null,
): ProjectConfig {
  if (!data) return project;
  return {
    ...project,
    ...data,
    icon: projectIcons[data.icon],
    links: data.links.map((link) => ({
      ...link,
      icon: projectIcons[link.icon],
    })),
    relatedLinks: data.relatedLinks.map((link) => ({
      ...link,
      icon: projectIcons[link.icon],
    })),
    documentationUrl: data.documentationUrl || undefined,
  };
}

function bounded(
  value: unknown,
  max: number,
  optional = false,
): string | undefined {
  if (typeof value !== 'string' || value.length > max) return undefined;
  const trimmed = value.trim();
  return trimmed || optional ? trimmed : undefined;
}
function localized(
  value: unknown,
  max: number,
  optional = false,
): LocalizedText | undefined {
  if (!isJsonObject(value)) return undefined;
  const ru = bounded(value.ru, max, optional);
  const en = bounded(value.en, max, optional);
  return ru === undefined || en === undefined ? undefined : { ru, en };
}
function list<T>(
  value: unknown,
  max: number,
  parse: (item: unknown) => T | undefined,
): T[] | undefined {
  if (!Array.isArray(value) || value.length > max) return undefined;
  const result: T[] = [];
  for (const item of value) {
    const parsed = parse(item);
    if (parsed === undefined) return undefined;
    result.push(parsed);
  }
  return result;
}
function parseIcon(value: unknown): ProjectIcon | undefined {
  return typeof value === 'string' && Object.hasOwn(projectIcons, value)
    ? (value as ProjectIcon)
    : undefined;
}
function httpsUrl(value: unknown): string | undefined {
  const raw = bounded(value, 2048);
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password)
      return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}
function parseLink(value: unknown): EditableLink | undefined {
  if (!isJsonObject(value)) return undefined;
  const url = httpsUrl(value.url);
  const label = localized(value.label, 100);
  const icon = parseIcon(value.icon);
  return url && label && icon ? { url, label, icon } : undefined;
}
function parseLog(value: unknown): EditableLog | undefined {
  if (!isJsonObject(value)) return undefined;
  const date = bounded(value.date, 40);
  const title = localized(value.title, 160);
  const description =
    value.description === undefined
      ? undefined
      : localized(value.description, 2000, true);
  if (!date || !title || (value.description !== undefined && !description))
    return undefined;
  return {
    date,
    title,
    ...(description && (description.ru || description.en)
      ? { description }
      : {}),
  };
}

/** Only GitHub Raw is allowed for author-editable server-fetched documentation (SSRF boundary). */
export function parseEditorDocumentationUrl(
  value: unknown,
): string | undefined {
  if (value === '') return '';
  const raw = httpsUrl(value);
  if (!raw) return undefined;
  const url = new URL(raw);
  if (
    url.hostname !== 'raw.githubusercontent.com' ||
    url.port ||
    url.search ||
    url.hash ||
    !url.pathname.toLowerCase().endsWith('.md') ||
    url.pathname.split('/').filter(Boolean).length < 4
  )
    return undefined;
  return raw;
}

export function parseProjectEditorData(
  value: unknown,
): ProjectEditorData | undefined {
  if (!isJsonObject(value)) return undefined;
  const name = bounded(value.name, 100);
  const shortDescription = localized(value.shortDescription, 300);
  const longDescription = localized(value.longDescription, 6000);
  const colors = list(value.colors, 8, (item) =>
    typeof item === 'string' && /^#[0-9a-f]{6}$/i.test(item) ? item : undefined,
  );
  const status = list(value.status, projectStatuses.length, (item) =>
    projectStatuses.includes(item as ProjectStatus)
      ? (item as ProjectStatus)
      : undefined,
  );
  const technologies = list(value.technologies, 40, (item) =>
    bounded(item, 60),
  );
  const highlights = list(value.highlights, 30, (item) => localized(item, 500));
  const links = list(value.links, 20, parseLink);
  const relatedLinks = list(value.relatedLinks, 20, parseLink);
  const devLog = list(value.devLog, 30, parseLog);
  const documentationUrl = parseEditorDocumentationUrl(value.documentationUrl);
  const icon = parseIcon(value.icon);
  const progress = value.progress;
  if (
    !name ||
    !shortDescription ||
    !longDescription ||
    !colors ||
    !status ||
    !technologies ||
    !highlights ||
    !links ||
    !relatedLinks ||
    !devLog ||
    documentationUrl === undefined ||
    !icon ||
    typeof progress !== 'number' ||
    !Number.isInteger(progress) ||
    progress < 0 ||
    progress > 100
  )
    return undefined;
  if (
    new Set(links.map((link) => link.url)).size !== links.length ||
    new Set(relatedLinks.map((link) => link.url)).size !== relatedLinks.length
  )
    return undefined;
  return {
    name,
    shortDescription,
    longDescription,
    colors: [...new Set(colors)],
    status: [...new Set(status)],
    progress,
    technologies: [...new Set(technologies)],
    highlights,
    links,
    relatedLinks,
    devLog,
    documentationUrl,
    icon,
  };
}
