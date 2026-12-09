import { describe, it, expect } from 'vitest';
import { parseRoute, projectPath, homePath, langPrefix } from './projectUrl';

describe('parseRoute', () => {
  it.each([
    ['/', { lang: null, slug: null }],
    ['/id/', { lang: 'id', slug: null }],
    ['/work/fintrack-ai', { lang: null, slug: 'fintrack-ai' }],
    ['/work/fintrack-ai/', { lang: null, slug: 'fintrack-ai' }],
    ['/id/work/kepo/', { lang: 'id', slug: 'kepo' }],
    ['/index.html', { lang: null, slug: null }],
  ])('parses %s', (pathname, expected) => {
    expect(parseRoute(pathname)).toEqual(expected);
  });

  it.each(['/work/', '/work/Bad_Slug', '/about', '/id/id/'])('treats %s as not a site route', (pathname) => {
    expect(parseRoute(pathname)).toBeNull();
  });
});

describe('path builders', () => {
  it('prefixes Indonesian paths with /id', () => {
    expect(langPrefix('id')).toBe('/id');
    expect(langPrefix('en')).toBe('');
    expect(projectPath('kepo', 'id')).toBe('/id/work/kepo');
    expect(projectPath('kepo', 'en')).toBe('/work/kepo');
    expect(homePath('id')).toBe('/id/');
    expect(homePath('en')).toBe('/');
  });
});
