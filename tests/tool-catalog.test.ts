import assert from 'node:assert/strict';
import test from 'node:test';

import { mainPageConfig } from '../utils/config';
import { translations } from '../utils/i18n';
import {
  toolCategoryIcons,
  toolCategoryStyles,
} from '../components/tools/tool-category-style';
import {
  availableTools,
  featuredTools,
  genericTools,
  getGenericToolBySlug,
  getToolBySlug,
  getToolHref,
  toolCategories,
} from '../utils/tool-catalog';

test('tool catalog keeps stable unique slugs and known categories', () => {
  const slugs = mainPageConfig.tools.map((tool) => tool.slug);

  assert.equal(new Set(slugs).size, slugs.length);
  assert.equal(
    mainPageConfig.tools.every((tool) =>
      toolCategories.includes(tool.category),
    ),
    true,
  );
});

test('catalog helpers expose only routable tools', () => {
  assert.equal(
    availableTools.every((tool) => tool.status === 'available'),
    true,
  );
  assert.equal(
    genericTools.every(
      (tool) =>
        Boolean(tool.component) && getGenericToolBySlug(tool.slug) === tool,
    ),
    true,
  );
  assert.equal(
    availableTools.every(
      (tool) =>
        getToolBySlug(tool.slug) === tool &&
        getToolHref(tool) === `/tool/${tool.slug}`,
    ),
    true,
  );
});

test('featured tools are an available curated subset', () => {
  assert.equal(featuredTools.length > 0, true);
  assert.equal(
    featuredTools.every(
      (tool) => tool.status === 'available' && tool.featured === true,
    ),
    true,
  );
});

test('all tool categories have tools, localized labels and a distinct palette', () => {
  assert.equal(
    new Set(Object.values(toolCategoryStyles)).size,
    toolCategories.length,
  );
  assert.equal(
    new Set(Object.values(toolCategoryIcons)).size,
    toolCategories.length,
  );
  for (const category of toolCategories) {
    assert.ok(availableTools.some((tool) => tool.category === category));
    assert.ok(translations.ru.toolsPage.categories[category].trim());
    assert.ok(translations.en.toolsPage.categories[category].trim());
    assert.ok(toolCategoryStyles[category]);
    assert.ok(toolCategoryIcons[category]);
  }
  assert.equal(getToolBySlug('temp-chat')?.category, 'communication');
  assert.equal(getToolBySlug('tiny-url')?.category, 'communication');
});

test('tool tags do not repeat the generic development label', () => {
  for (const tool of mainPageConfig.tools) {
    assert.ok(
      tool.tags.every((tag) => tag.ru !== 'Разработка' && tag.en !== 'Dev'),
    );
  }
});
