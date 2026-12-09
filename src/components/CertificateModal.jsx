import { Suspense, lazy, useEffect, useRef } from 'react';
import {
  Award,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { fmt } from '../data/uiCopy';
import { useCopy } from '../hooks/useCopy';
import Dialog from './ui/Dialog';
import Chip from './ui/Chip';
import Button from './ui/Button';

// pdf.js is heavy: load it only when a PDF certificate is opened.
const PdfViewer = lazy(() => import('./PdfViewer'));

const NAV_BUTTON =
  'inline-flex h-9 w-9 items-center justify-center rounded-control text-[#c4c9d6] transition-colors hover:bg-white/5 hover:text-white coarse:h-11 coarse:w-11 aria-disabled:pointer-events-none aria-disabled:opacity-30';

function ViewerFallback({ label }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-[#c4c9d6]" role="status">
      <Loader2 size={28} className="animate-spin text-[#2dd4bf]" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

/**
 * `items` is the list this certificate came from, in display order. ←/→ and the nav
 * buttons step through it by calling `onNavigate` with the neighbouring item.
 */
export default function CertificateModal({ isOpen, onClose, certificate, items = [], onNavigate }) {
  const { ui, language } = useCopy();
  const c = ui.credentials;

  // Keep the last certificate so the exit animation has content.
  const lastRef = useRef(certificate);
  if (certificate) lastRef.current = certificate;
  const cert = certificate || lastRef.current;

  const index = cert ? items.findIndex((item) => item.id === cert.id) : -1;
  const prevCert = index > 0 ? items[index - 1] : null;
  const nextCert = index >= 0 && index < items.length - 1 ? items[index + 1] : null;

  useEffect(() => {
    if (!isOpen || !onNavigate) return undefined;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft' && prevCert) onNavigate(prevCert);
      if (e.key === 'ArrowRight' && nextCert) onNavigate(nextCert);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onNavigate, prevCert, nextCert]);

  if (!cert) return null;

  const isImage = cert.fileType === 'image' || /\.(jpe?g|png|webp)$/i.test(cert.file);
  const fileUrl = encodeURI(cert.file);
  const hasNav = Boolean(onNavigate) && index >= 0 && items.length > 1;
  const position = fmt(c.certPosition, { i: index + 1, n: items.length });
  const go = (target) => {
    if (target && onNavigate) onNavigate(target);
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      size="xl"
      title={cert.title}
      closeLabel={ui.common.close}
      bodyClassName="bg-[#090D18]"
      header={
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <Chip tone="signal" className="py-0.5">
            {cert.categoryLabel ? cert.categoryLabel[language] : cert.category}
          </Chip>
          {cert.isSpecialization && (
            <Chip tone="amber" className="py-0.5">
              <Award size={12} aria-hidden="true" />
              {c.specialization}
            </Chip>
          )}
        </div>
      }
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-2">
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">{c.issuer}</dt>
              <Building2 size={14} aria-hidden="true" />
              <dd>{cert.issuer}</dd>
            </div>
            {cert.issueDate && (
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">{c.date}</dt>
                <CalendarDays size={14} aria-hidden="true" />
                <dd>{cert.issueDate}</dd>
              </div>
            )}
            {cert.credentialId && (
              <div className="font-mono text-xs text-muted">
                <dt className="sr-only">{c.credentialId}</dt>
                <dd>ID {cert.credentialId}</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-wrap gap-2">
            {cert.credentialUrl && (
              <Button href={cert.credentialUrl} size="sm">
                <ShieldCheck size={15} aria-hidden="true" />
                {c.verify}
                <span className="sr-only">{ui.common.opensInNewTab}</span>
              </Button>
            )}
            <Button href={fileUrl} variant="secondary" size="sm" external>
              <ExternalLink size={15} aria-hidden="true" />
              {c.openFile}
            </Button>
            <Button href={fileUrl} variant="secondary" size="sm" download external={false}>
              <Download size={15} aria-hidden="true" />
              {c.download}
            </Button>
          </div>
        </div>
      }
    >
      {hasNav && (
        <>
          <nav
            aria-label={c.certNavLabel}
            className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2 sm:px-5"
          >
            <button
              type="button"
              onClick={() => go(prevCert)}
              aria-disabled={!prevCert}
              aria-label={c.prevCert}
              title={c.prevCert}
              className={NAV_BUTTON}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <p className="font-mono text-xs text-[#c4c9d6]" aria-hidden="true">
              {position}
            </p>
            <button
              type="button"
              onClick={() => go(nextCert)}
              aria-disabled={!nextCert}
              aria-label={c.nextCert}
              title={c.nextCert}
              className={NAV_BUTTON}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </nav>
          {/* The visible heading changes silently, so announce the new certificate here. */}
          <p className="sr-only" aria-live="polite">
            {`${cert.title}, ${position}`}
          </p>
        </>
      )}
      <div className="flex min-h-[50vh] flex-col items-center justify-center p-2 sm:p-4">
        {isImage ? (
          <img
            src={fileUrl}
            alt={cert.title}
            className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain shadow-lift"
          />
        ) : (
          <Suspense fallback={<ViewerFallback label={c.loading} />}>
            <PdfViewer key={cert.id} fileUrl={fileUrl} label={cert.title} language={language} />
          </Suspense>
        )}
      </div>
    </Dialog>
  );
}
