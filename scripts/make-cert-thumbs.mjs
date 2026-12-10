// Regenerates the certificate previews in public/certificate/thumbs: the first
// page of each PDF (pdftoppm, from poppler-utils) and each WebP certificate
// (ImageMagick convert). Originals are read, never written. Run after adding a
// certificate: node scripts/make-cert-thumbs.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const certDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'certificate');
const thumbDir = join(certDir, 'thumbs');
mkdirSync(thumbDir, { recursive: true });

for (const name of readdirSync(certDir)) {
  const ext = extname(name).toLowerCase();
  const src = join(certDir, name);
  const stem = join(thumbDir, basename(name, extname(name)));
  if (ext === '.pdf') {
    // -singlefile writes <stem>.jpg; -scale-to-y -1 keeps the page's own aspect ratio.
    execFileSync(
      'pdftoppm',
      [
        '-jpeg',
        '-jpegopt',
        'quality=80',
        '-singlefile',
        '-f',
        '1',
        '-l',
        '1',
        '-scale-to-x',
        '360',
        '-scale-to-y',
        '-1',
        src,
        stem,
      ],
      { stdio: 'ignore' }
    );
  } else if (ext === '.webp') {
    execFileSync('convert', [src, '-resize', '360x', '-quality', '80', `${stem}.jpg`], { stdio: 'ignore' });
  }
}

console.log(`certificate previews: ${readdirSync(thumbDir).length} files in public/certificate/thumbs`);
