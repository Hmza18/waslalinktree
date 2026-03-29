/**
 * One-click looks for public profiles — combines Custom colors, layout, typography, and link button style.
 * Inspired by common link-in-bio layouts (split hero, photo-forward, dark + warm accents, minimal).
 */

export const PROFILE_TEMPLATES = [
  {
    id: 'artemis',
    label: 'Artemis',
    description: 'Olive sidebar + warm links — great for brands & juice-bar vibes',
    layout_variant: 'split',
    font_pair: 'dm',
    button_style: 'pill',
    custom_theme_json: {
      bg: '#6E7D5E',
      card: '#EAE6DC',
      text: '#1C1410',
      accent: '#C4622D',
    },
    preview: { layout: 'split', top: '#6E7D5E', bottom: '#C4B8A4', bar: '#C4622D' },
  },
  {
    id: 'balcombe',
    label: 'Balcombe',
    description: 'Bright & airy — sunny pool-day energy, photo-friendly',
    layout_variant: 'stacked',
    font_pair: 'fraunces',
    button_style: 'pill',
    custom_theme_json: {
      bg: '#E8F2FA',
      card: '#FFFFFF',
      text: '#152232',
      accent: '#0EA5E9',
    },
    preview: { layout: 'stacked', top: '#87CEEB', bottom: '#E8F2FA', bar: '#0EA5E9' },
  },
  {
    id: 'boultont',
    label: 'Boultont',
    description: 'Warm stone tones with peachy link buttons',
    layout_variant: 'stacked',
    font_pair: 'dm',
    button_style: 'rounded',
    custom_theme_json: {
      bg: '#4A423E',
      card: '#FFDCC8',
      text: '#1C1410',
      accent: '#EA580C',
    },
    preview: { layout: 'stacked', top: '#6B5D54', bottom: '#4A423E', bar: '#FFDCC8' },
  },
  {
    id: 'studio',
    label: 'Studio',
    description: 'Minimal & compact — links first, less chrome',
    layout_variant: 'minimal',
    font_pair: 'dm',
    button_style: 'outline',
    custom_theme_json: {
      bg: '#FAFAFA',
      card: '#FFFFFF',
      text: '#111827',
      accent: '#6366F1',
    },
    preview: { layout: 'minimal', top: '#F3F4F6', bottom: '#FAFAFA', bar: '#6366F1' },
  },
];

export function templateMatchesUser(user, template) {
  if (!user || user.theme !== 'Custom' || !user.custom_theme_json || !template?.custom_theme_json) {
    return false;
  }
  const c = user.custom_theme_json;
  const t = template.custom_theme_json;
  const keys = ['bg', 'card', 'text', 'accent'];
  if (!keys.every((k) => c[k] === t[k])) return false;
  if ((user.layout_variant || 'stacked') !== template.layout_variant) return false;
  if ((user.font_pair || 'default') !== template.font_pair) return false;
  if ((user.button_style || 'rounded') !== template.button_style) return false;
  return true;
}

/** Apply all fields needed for this template (replaces current custom colors). */
export function applyProfileTemplate(template, onFieldChange) {
  onFieldChange('theme', 'Custom');
  onFieldChange('custom_theme_json', { ...template.custom_theme_json });
  onFieldChange('layout_variant', template.layout_variant);
  onFieldChange('font_pair', template.font_pair);
  onFieldChange('button_style', template.button_style);
}
