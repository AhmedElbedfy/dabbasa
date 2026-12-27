import type { Theme } from '../../core/types';

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
  const button = document.getElementById('theme-toggle');
  if (button) button.dataset.theme = theme;
}
