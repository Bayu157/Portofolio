import { useMediaUrl } from '../cms/useCms.js';

function youtubeId(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) return parsed.pathname.replace('/', '');
    if (parsed.hostname.includes('youtube.com')) return parsed.searchParams.get('v');
  } catch {
    return null;
  }
  return null;
}

export function MediaImage({ path, alt, className }) {
  const src = useMediaUrl(path);
  if (!src) {
    return <div className={`bg-slate-100 border border-dashed border-slate-200 ${className}`} />;
  }
  return <img src={src} alt={alt || ''} className={className} />;
}

export function TitleBlock({ text, level }) {
  const Tag = level === 'h3' ? 'h3' : level === 'h2' ? 'h2' : 'h1';
  const size = level === 'h3' ? 'text-xl' : level === 'h2' ? 'text-2xl' : 'text-3xl';
  return <Tag className={`${size} fw-bold text-slate-900 tracking-tight`}>{text}</Tag>;
}

export function ParagraphBlock({ text }) {
  return <p className="text-base leading-7 text-slate-600 whitespace-pre-wrap">{text}</p>;
}

export function ImageBlock({ image, caption }) {
  return (
    <figure className="d-flex flex-column gap-2">
      <MediaImage path={image} alt={caption} className="w-100 rounded-2xl object-cover max-h-[420px] bg-slate-100" />
      {caption ? <figcaption className="text-xs text-slate-500">{caption}</figcaption> : null}
    </figure>
  );
}

export function VideoBlock({ url, caption }) {
  const id = youtubeId(url || '');
  return (
    <figure className="d-flex flex-column gap-2">
      {id ? (
        <iframe
          title={caption || 'Video'}
          src={`https://www.youtube.com/embed/${id}`}
          className="aspect-video w-100 rounded-2xl border border-slate-200"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : url ? (
        <video src={url} controls className="w-100 rounded-2xl bg-slate-100" />
      ) : (
        <div className="aspect-video w-100 rounded-2xl bg-slate-100 border border-dashed border-slate-200" />
      )}
      {caption ? <figcaption className="text-xs text-slate-500">{caption}</figcaption> : null}
    </figure>
  );
}

export function CommonCard({ title, body }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg fw-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600 whitespace-pre-wrap">{body}</p>
    </article>
  );
}

export function ImageCard({ image, title, body }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <MediaImage path={image} alt={title} className="h-44 w-100 object-cover bg-slate-100" />
      <div className="p-5">
        <h3 className="text-lg fw-semibold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600 whitespace-pre-wrap">{body}</p>
      </div>
    </article>
  );
}

export function FeatureCard({ title, body }) {
  return (
    <article className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
      <h3 className="text-lg fw-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600 whitespace-pre-wrap">{body}</p>
    </article>
  );
}

export function PortraitCard({ image, name, role }) {
  return (
    <article className="d-flex align-items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <MediaImage path={image} alt={name} className="h-16 w-16 rounded-full object-cover bg-slate-100 flex-shrink-0" />
      <div>
        <h3 className="text-base fw-semibold text-slate-900">{name}</h3>
        <p className="text-sm text-slate-500">{role}</p>
      </div>
    </article>
  );
}
