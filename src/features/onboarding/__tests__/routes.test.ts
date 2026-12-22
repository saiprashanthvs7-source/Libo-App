import fs from 'fs';
import path from 'path';

/** Route groups don't add to the URL, so two groups must never define the same path. */
function routesIn(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const name = entry.name;
    if (entry.isDirectory()) {
      const seg = /^\(.*\)$/.test(name) ? '' : `${name}/`;
      out.push(...routesIn(path.join(dir, name), prefix + seg));
    } else if (/\.tsx?$/.test(name) && !name.startsWith('_')) {
      const base = name.replace(/\.tsx?$/, '');
      out.push(`/${prefix}${base === 'index' ? '' : base}`.replace(/\/$/, '') || '/');
    }
  }
  return out;
}

describe('routes', () => {
  it('onboarding and app routes never share a URL', () => {
    const app = path.join(__dirname, '../../../app');
    const onboarding = routesIn(path.join(app, '(onboarding)'));
    const main = routesIn(path.join(app, '(app)'));
    expect(onboarding.filter((r) => main.includes(r))).toEqual([]);
  });
});
