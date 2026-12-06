import type { ToolCategory } from '@/utils/config';
import {
  Binary,
  Clock3,
  Code2,
  Database,
  FileText,
  MessagesSquare,
  Palette,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

// A stable palette shared by the directory and individual tool cards.
export const toolCategoryStyles = {
  communication: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  developer: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  data: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  encoding: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
  text: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
  security: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  time: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  design: 'bg-pink-500/15 text-pink-700 dark:text-pink-300',
} satisfies Record<ToolCategory, string>;

export const toolCategoryIcons = {
  communication: MessagesSquare,
  developer: Code2,
  data: Database,
  encoding: Binary,
  text: FileText,
  security: ShieldCheck,
  time: Clock3,
  design: Palette,
} satisfies Record<ToolCategory, LucideIcon>;
