import { useMemo, useState } from 'react';
import { SocialGlyph, defaultSocials } from '../layout/Hero.jsx';
import SectionArrow from './SectionArrow.jsx';
import SectionHeading from './SectionHeading.jsx';

export const contactInfo = {
  address: 'Universitas Pembangunan Nasional "Veteran" Jawa Timur, Surabaya',
  phone: '+62 812 3456 7890',
  email: 'bayu@example.com',
  mapQuery: 'Universitas Pembangunan Nasional Veteran Jawa Timur',
  mapLat: -7.3339,
  mapLng: 112.7884,
};

const SUBJECTS = ['Project', 'Collaboration', 'Question', 'Other'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  terms: false,
};

function fieldErrors(values) {
  const phoneDigits = values.phone.replace(/\D/g, '');
  return {
    name: values.name.trim() ? '' : 'Nama wajib diisi.',
    email: EMAIL_PATTERN.test(values.email.trim()) ? '' : 'Masukkan email yang valid.',
    phone: phoneDigits.length >= 10 ? '' : 'Masukkan nomor telepon yang valid.',
    subject: values.subject ? '' : 'Pilih subjek.',
    message: values.message.trim().length >= 10 ? '' : 'Pesan minimal 10 karakter.',
    terms: values.terms ? '' : 'Setujui syarat dan ketentuan.',
  };
}

function Alert({ tone, children }) {
  const toneClass = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    error: 'border-red-200 bg-red-50 text-red-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-950',
  }[tone];
  return (
    <p role="alert" className={`rounded-lg border px-4 py-3 text-sm leading-relaxed ${toneClass}`}>
      {children}
    </p>
  );
}

function Label({ children, required }) {
  return (
    <span className="text-[10px] fw-semibold text-uppercase tracking-[0.14em] text-neutral-800 dark-text-zinc-200">
      {children}
      {required ? <span className="ml-1 text-red-600">*</span> : null}
    </span>
  );
}

function gmailComposeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw || raw === '#') return '#';
  if (/^https?:\/\//i.test(raw)) return raw;
  const email = raw.replace(/^mailto:/i, '').trim();
  if (!email) return '#';
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
}

function LocationMap({ mapQuery = contactInfo.mapQuery }) {
  const { mapLat: lat, mapLng: lng } = contactInfo;
  const padX = 0.02;
  const padY = 0.008;
  const bbox = `${lng - padX},${lat - padY},${lng + padX},${lat + padY}`;
  const osm = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery || contactInfo.mapQuery)}`;

  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Buka lokasi di Google Maps"
      className="position-relative d-block h-[48vh] min-h-64 w-100 flex-fill overflow-hidden rounded-lg bg-neutral-100 dark-bg-white/10 lg-h-auto lg-min-h-72"
    >
      <iframe
        title="Peta lokasi"
        src={osm}
        className="pe-none position-absolute inset-0 h-100 w-100 border-0"
        loading="lazy"
      />
    </a>
  );
}

function InfoRow({ icon, label, value, href, external = false }) {
  return (
    <div className="d-flex gap-3 px-4 py-4">
      <span className="d-flex h-10 w-10 flex-shrink-0 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 text-neutral-900 dark-text-zinc-100">
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      </span>
      <div className="min-w-0">
        <p className="text-[11px] fw-semibold text-uppercase tracking-[0.16em] text-neutral-500 dark-text-zinc-400">{label}</p>
        {href ? (
          <a
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer' : undefined}
            className="mt-1 d-block break-words text-sm fw-medium text-neutral-900 dark-text-zinc-100 hover-underline"
          >
            {value}
          </a>
        ) : (
          <p className="mt-1 text-sm fw-medium leading-relaxed text-neutral-900 dark-text-zinc-100">{value}</p>
        )}
      </div>
    </div>
  );
}

const inputClass = 'h-11 rounded-lg border bg-white px-3.5 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow] placeholder-text-neutral-400 focus-border-neutral-900 focus-ring-4 focus-ring-neutral-900/10 dark-bg-zinc-900 dark-text-zinc-100 dark-placeholder-text-zinc-500 dark-focus-border-zinc-200 dark-focus-ring-white/15';

export const Contact = ({
  index = '05',
  title = 'Contact',
  intro = "Have a project in mind or just want to chat? I'm always open to new opportunities and collaborations. Let's build something great together!",
  contactName = '',
  address = contactInfo.address,
  phone = contactInfo.phone,
  email = contactInfo.email,
  mapQuery = contactInfo.mapQuery,
  socials = defaultSocials,
  formTitle = 'Send a Message',
  buttonLabel = 'Send Message',
  arrowLink,
  showInfo = false,
  showHeader = true,
}) => {
  const [values, setValues] = useState(emptyForm);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('');
  const errors = useMemo(() => fieldErrors(values), [values]);
  const valid = Object.values(errors).every((message) => !message);

  const setField = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setStatus('');
  };

  const onSubmit = (event) => {
    event.preventDefault();
    setTouched({ name: true, email: true, phone: true, subject: true, message: true, terms: true });
    if (!values.terms) {
      setStatus('warning');
      return;
    }
    if (!valid) {
      setStatus('error');
      return;
    }
    setStatus('success');
    setValues(emptyForm);
    setTouched({});
  };

  const shown = (key) => (touched[key] ? errors[key] : '');

  return (
    <section className="d-flex w-100 scroll-mt-20 flex-column" id="contact">
      {showHeader ? (
        <SectionHeading index={index} eyebrow={title} title="Mari terhubung" description={intro} action={<SectionArrow link={arrowLink} />} />
      ) : null}

      <div className="d-flex flex-column gap-4 d-lg-grid lg-grid-cols-2 lg-items-stretch lg-gap-6">
        {showInfo ? (
          <div className="d-flex min-h-0 flex-column gap-3 lg-h-full">
            <LocationMap mapQuery={mapQuery} />
            <div className="card-surface divide-y divide-neutral-200 overflow-hidden rounded-lg dark-divide-white/10">
              {contactName ? <InfoRow icon="person" label="Name" value={contactName} /> : null}
              {address ? <InfoRow icon="location_on" label="Address" value={address} /> : null}
              {phone ? <InfoRow icon="call" label="Phone" value={phone} href={`tel:${phone.replace(/\s/g, '')}`} /> : null}
              {email ? <InfoRow icon="mail" label="Email" value={email} href={gmailComposeUrl(email)} external /> : null}
            </div>
          </div>
        ) : null}

        <div className="d-flex min-w-0 flex-column">
          <form onSubmit={onSubmit} noValidate className="card-surface d-flex h-100 flex-column gap-4 rounded-lg p-4 sm-p-6">
            <div className="d-flex flex-column gap-3">
              <div>
                <h3 className="text-lg fw-bold tracking-tight text-neutral-950 dark-text-zinc-50">{formTitle}</h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-500 dark-text-zinc-400">{intro}</p>
              </div>
              {showInfo ? (
                <div className="d-flex flex-wrap gap-2">
                  {(Array.isArray(socials) && socials.length ? socials : defaultSocials).map((social, idx) => {
                    const isEmail = social.icon === 'email' || String(social.url || '').startsWith('mailto:') || EMAIL_PATTERN.test(String(social.url || '').trim());
                    const socialHref = isEmail ? gmailComposeUrl(social.url && social.url !== '#' ? social.url : email) : (social.url || '#');
                    const isExternal = /^https?:\/\//i.test(socialHref);
                    return (
                      <a
                        key={`${social.label || 'social'}-${idx}`}
                        href={socialHref}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noreferrer' : undefined}
                        aria-label={social.label || 'Sosial media'}
                        className="d-flex h-10 w-10 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 text-neutral-900 dark-text-zinc-100 transition-colors hover-border-neutral-900 dark-hover-border-zinc-100 hover-bg-neutral-900 dark-hover-bg-zinc-200 hover-text-white dark-hover-text-zinc-950"
                      >
                        <SocialGlyph name={social.icon} />
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </div>
            {status === 'success' ? <Alert tone="success">Pesan berhasil dikirim. Terima kasih, saya akan meninjaunya.</Alert> : null}
            {status !== 'success' && Object.entries(errors).some(([key, message]) => key !== 'terms' && touched[key] && message) ? <Alert tone="error">Form belum lengkap. Periksa field yang ditandai.</Alert> : null}
            {status !== 'success' && !errors.name && !errors.email && !errors.phone && !errors.subject && !errors.message && !values.terms ? <Alert tone="warning">Centang persetujuan syarat dan ketentuan sebelum mengirim.</Alert> : null}
            <div className="d-grid gap-4">
              <label className="d-flex flex-column gap-1.5">
                <Label required>Name</Label>
                <input name="name" value={values.name} onBlur={() => setTouched((current) => ({ ...current, name: true }))} onChange={(event) => setField('name', event.target.value)} placeholder="John Doe" className={`${inputClass} ${shown('name') ? 'border-red-400' : 'border-neutral-300 dark-border-white/15'}`} />
                {shown('name') ? <span className="text-xs text-red-600">{shown('name')}</span> : null}
              </label>
              <label className="d-flex flex-column gap-1.5">
                <Label required>Email</Label>
                <input name="email" type="email" value={values.email} onBlur={() => setTouched((current) => ({ ...current, email: true }))} onChange={(event) => setField('email', event.target.value)} placeholder="john@example.com" className={`${inputClass} ${shown('email') ? 'border-red-400' : 'border-neutral-300 dark-border-white/15'}`} />
                {shown('email') ? <span className="text-xs text-red-600">{shown('email')}</span> : null}
              </label>
              <label className="d-flex flex-column gap-1.5">
                <Label required>Phone</Label>
                <input name="phone" type="tel" value={values.phone} onBlur={() => setTouched((current) => ({ ...current, phone: true }))} onChange={(event) => setField('phone', event.target.value)} placeholder="+62 812 0000 0000" className={`${inputClass} ${shown('phone') ? 'border-red-400' : 'border-neutral-300 dark-border-white/15'}`} />
                {shown('phone') ? <span className="text-xs text-red-600">{shown('phone')}</span> : null}
              </label>
              <label className="d-flex flex-column gap-1.5">
                <Label required>Subject</Label>
                <select name="subject" value={values.subject} onBlur={() => setTouched((current) => ({ ...current, subject: true }))} onChange={(event) => setField('subject', event.target.value)} className={`${inputClass} ${shown('subject') ? 'border-red-400' : 'border-neutral-300 dark-border-white/15'}`}>
                  <option value="">Pilih subjek</option>
                  {SUBJECTS.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
                </select>
                {shown('subject') ? <span className="text-xs text-red-600">{shown('subject')}</span> : null}
              </label>
            </div>
            <label className="d-flex flex-column gap-1.5">
              <Label required>Message</Label>
              <textarea name="message" rows={5} value={values.message} onBlur={() => setTouched((current) => ({ ...current, message: true }))} onChange={(event) => setField('message', event.target.value)} placeholder="Tell me about your project..." className={`resize-none rounded-lg border bg-white dark-bg-zinc-900 px-3.5 py-3 text-sm text-neutral-900 dark-text-zinc-100 outline-none transition-[border-color,box-shadow] placeholder-text-neutral-400 dark-placeholder-text-zinc-500 focus-border-neutral-900 dark-focus-border-zinc-200 focus-ring-4 focus-ring-neutral-900/10 dark-focus-ring-white/15 ${shown('message') ? 'border-red-400' : 'border-neutral-300 dark-border-white/15'}`} />
              {shown('message') ? <span className="text-xs text-red-600">{shown('message')}</span> : null}
            </label>
            <label className="d-flex align-items-start gap-2 text-sm text-neutral-800 dark-text-zinc-200">
              <input type="checkbox" checked={values.terms} onChange={(event) => setField('terms', event.target.checked)} className="mt-1 h-4 w-4 accent-neutral-900 dark-accent-zinc-100" />
              <span>I agree to the terms and conditions <span className="text-red-600">*</span></span>
            </label>
            {shown('terms') ? <span className="text-xs text-red-600">{shown('terms')}</span> : null}
            <button type="submit" disabled={!valid} className="cursor-pointer d-inline-flex h-12 align-items-center justify-content-center gap-2 rounded-lg bg-neutral-900 dark-bg-zinc-100 text-sm fw-semibold text-white dark-text-zinc-950 hover-bg-neutral-800 dark-hover-bg-zinc-200 disabled-cursor-not-allowed disabled-bg-neutral-300 dark-disabled-bg-zinc-700">
              <span className="material-symbols-outlined text-[18px]">send</span>
              <span>{buttonLabel}</span>
            </button>
          </form>
        </div>

      </div>
    </section>
  );
};

export default Contact;
