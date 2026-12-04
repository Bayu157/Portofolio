function readText(value) {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (value && typeof value === 'object') {
    return String(value.rendered || value.title || value.content || value.paragraf || value.paragraph || value.isi || value.konten || value.text || '');
  }
  return '';
}

function renderTextWithLinks(text, links) {
  const parts = text.split(/(\[\d+\])/g);
  if (parts.length === 1) return text;
  const linksArray = Array.isArray(links) ? links : (links ? [links] : []);
  let markerCount = 0;

  return parts.map((part, index) => {
    const match = part.match(/^\[(\d+)\]$/);
    if (!match) return <span key={`${index}-${part}`}>{part}</span>;

    const linkIndex = Number(match[1]) - 1;
    const linkObj = linksArray[linkIndex] || (linksArray.length === 1 ? linksArray[0] : linksArray[markerCount]);
    markerCount += 1;
    if (!linkObj) return <span key={`${index}-${part}`}>{part}</span>;

    const linkText = linkObj?.text_url || linkObj?.text || linkObj?.title || linkObj?.name || match[1];
    const linkHref = linkObj?.url || linkObj?.href || (typeof linkObj === 'string' ? linkObj : null);
    if (!linkHref) return <span key={`${index}-${linkText}`}>{linkText}</span>;

    return (
      <a
        key={`${index}-${linkHref}`}
        href={linkHref}
        target={linkObj?.target || '_blank'}
        rel="noopener noreferrer"
        className="font-medium text-neutral-950 dark:text-zinc-50 underline underline-offset-2 transition-colors hover:text-neutral-600"
      >
        {linkText}
      </a>
    );
  });
}

export default function ParagraphArticle({ data, index }) {
  if (!data) return null;

  let title = '';
  let text = '';

  if (typeof data === 'string' || typeof data === 'number') {
    text = String(data);
  } else if (typeof data === 'object') {
    title = readText(data.title || data.judul || data.paragraph_title || data.paragraf_title || data.heading || data.subheading || data.carbon_fields?.title || data.carbon_fields?.judul || '');
    text = readText(
      data.paragraf || data.paragraph || data.content || data.text || data.body || data.isi || data.konten
      || data.isi_opini || data.isi_berita || data.editor || data.wysiwyg || data.textarea || data.description
      || data.deskripsi || data.value || data.paragraf_content || data.paragraph_content
      || data.carbon_fields?.paragraf || data.carbon_fields?.paragraph || data.carbon_fields?.content
      || data.carbon_fields?.isi || data.carbon_fields?.konten || data.carbon_fields?.text || '',
    );
  }

  const links = typeof data === 'object' && data
    ? (Array.isArray(data.href) ? data.href : null)
      || data.links
      || (Array.isArray(data.carbon_fields?.href) ? data.carbon_fields.href : null)
      || data.carbon_fields?.links
      || (Array.isArray(data.url) ? data.url : null)
      || (typeof data.href === 'string' ? data.href : null)
    : null;

  const strTitle = title.trim();
  const strText = text.trim();
  if (!strText) return null;

  const hasMarker = /\[\d+\]/.test(strText);
  const isHtml = strText.includes('<p>') || strText.includes('</') || strText.includes('<br');
  const copy = 'min-w-0 max-w-full wrap-anywhere break-words text-base font-normal leading-relaxed text-neutral-800 dark:text-white md:text-lg lg:text-xl text-justify [&_*]:text-neutral-800 dark:[&_*]:text-white';

  return (
    <div className="mx-auto min-w-0 max-w-full space-y-4 text-neutral-800 dark:text-white">
      {strTitle ? <h3 className="max-w-full wrap-anywhere break-words text-lg font-bold leading-relaxed text-neutral-950 dark:text-zinc-50 md:text-xl">{strTitle}</h3> : null}
      {isHtml ? (
        <div className={`${copy} [&>p]:mb-4 [&>p]:text-neutral-800 dark:[&>p]:text-white`} dangerouslySetInnerHTML={{ __html: strText }} />
      ) : (
        <p key={index} className={copy}>
          {hasMarker ? renderTextWithLinks(strText, links) : strText}
        </p>
      )}
    </div>
  );
}
