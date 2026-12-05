import { useEffect, useState } from 'react';
import { getNav, listPages, saveNav } from '../../../cms/api.js';
import { SOCIAL_ICON_OPTIONS, defaultSocials } from '../../layout/Hero.jsx';
import {
  cmsPagePath,
  defaultAboutText,
  footerToGroups,
  isExternalHref,
  normalizeAbout,
  normalizeFooter,
  normalizeNav,
  normalizeSocial,
  reorderList,
  slugifyKey,
  toNavHref,
  toPublicPath,
} from '../../../cms/navigation.js';
import AdminLoading from '../AdminLoading.jsx';
import RequestFailedPage from '../RequestFailedPage.jsx';
import { Icon, Modal } from '../ui.jsx';
import {
  CmsPagePickerModal,
  IconPickerField,
  LinkKindToggle,
  ModalActions,
  ModalHeading,
  PageSelectButton,
  inputClass,
  labelClass,
} from './CmsPagePicker.jsx';
import NavGroupCards from './NavGroupCards.jsx';

const DEFAULT_ICON = 'link';

export default function NavigasiPage() {
  const [headerNav, setHeaderNav] = useState([]);
  const [footerNav, setFooterNav] = useState([]);
  const [aboutText, setAboutText] = useState(defaultAboutText);
  const [socials, setSocials] = useState(defaultSocials);
  const [profileBusy, setProfileBusy] = useState(false);
  const [pages, setPages] = useState([]);

  const [tab, setTab] = useState('header');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [groupOpen, setGroupOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState('add');
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [groupLabel, setGroupLabel] = useState('');
  const [groupType, setGroupType] = useState('dropdown');
  const [groupHref, setGroupHref] = useState('');
  const [groupKind, setGroupKind] = useState('internal');
  const [groupIcon, setGroupIcon] = useState(DEFAULT_ICON);

  const [selectedGroupKey, setSelectedGroupKey] = useState('');
  const [linkKind, setLinkKind] = useState('internal');
  const [selectedSlug, setSelectedSlug] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkHref, setLinkHref] = useState('');
  const [linkIcon, setLinkIcon] = useState(DEFAULT_ICON);

  const [editLabel, setEditLabel] = useState('');
  const [editHref, setEditHref] = useState('');
  const [editType, setEditType] = useState('dropdown');
  const [editKind, setEditKind] = useState('internal');
  const [editIcon, setEditIcon] = useState(DEFAULT_ICON);

  const flash = (text) => {
    setError('');
    setNotice(text);
    window.setTimeout(() => setNotice(''), 1800);
  };

  const [failure, setFailure] = useState(null);
  const [ready, setReady] = useState(false);

  const load = () => Promise.all([listPages().catch(() => []), getNav()])
    .then(([rows, nav]) => {
      setPages(rows);
      setHeaderNav(normalizeNav(nav.menu));
      setFooterNav(normalizeFooter(nav.footer));
      setAboutText(normalizeAbout(nav.about) || defaultAboutText);
      const social = normalizeSocial(nav.social);
      setSocials(social.length ? social : defaultSocials);
      setFailure(null);
    })
    .catch(setFailure)
    .finally(() => setReady(true));

  useEffect(() => {
    load();
  }, []);

  const persistHeader = async (next) => {
    const menu = normalizeNav(next);
    try {
      await saveNav({ menu });
      setHeaderNav(menu);
      flash('Navigasi tersimpan');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan navigasi.');
    }
  };

  const persistFooter = async (next) => {
    const footer = normalizeFooter(next);
    try {
      await saveNav({ footer });
      setFooterNav(footer);
      flash('Footer tersimpan');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan footer.');
    }
  };

  const openPicker = (target) => {
    setPickerTarget(target);
    setPickerOpen(true);
  };

  const pickPage = (page) => {
    const href = cmsPagePath(page.slug);
    if (pickerTarget === 'edit') {
      setEditKind('internal');
      setEditHref(href);
    } else if (pickerTarget === 'add-group') {
      setGroupKind('internal');
      setGroupHref(href);
      if (!groupLabel.trim()) setGroupLabel(page.title || '');
    } else {
      setSelectedSlug(page.slug);
      setLinkKind('internal');
    }
    setPickerOpen(false);
  };

  const addGroup = (event) => {
    event.preventDefault();
    const label = groupLabel.trim();
    if (!label) return;
    if (tab === 'footer') {
      if (footerNav.some((column) => column.footer_title.toLowerCase() === label.toLowerCase())) {
        setError('Kolom footer dengan nama ini sudah ada.');
        return;
      }
      persistFooter([...footerNav, { id: `col-${Date.now()}`, footer_title: label, footer_children_item: [] }]);
    } else {
      const key = slugifyKey(label);
      if (headerNav.some((group) => group.key === key)) {
        setError('Kelompok menu dengan nama ini sudah ada.');
        return;
      }
      const next = groupType === 'link'
        ? { key, label, type: 'link', href: toNavHref(groupHref.trim() || '#', groupKind), iconName: groupIcon || DEFAULT_ICON }
        : { key, label, type: 'dropdown', items: [] };
      persistHeader([...headerNav, next]);
      setSelectedGroupKey(key);
    }
    setGroupLabel('');
    setGroupHref('');
    setGroupType('dropdown');
    setGroupKind('internal');
    setGroupIcon(DEFAULT_ICON);
    setGroupOpen(false);
  };

  const addHeaderItem = (event) => {
    event.preventDefault();
    let label = linkLabel.trim();
    let href = linkHref.trim();
    if (linkKind === 'internal') {
      const page = pages.find((item) => item.slug === selectedSlug);
      if (!page) {
        setError('Pilih halaman CMS terlebih dahulu.');
        return;
      }
      label = label || page.title;
      href = cmsPagePath(page.slug);
    } else {
      href = toNavHref(href, 'external');
    }
    if (!label || !href) return;
    persistHeader(headerNav.map((group) => {
      if (group.key !== selectedGroupKey) return group;
      const existing = group.type === 'dropdown'
        ? group.items || []
        : group.href
          ? [{ label: group.label, href: group.href, iconName: DEFAULT_ICON }]
          : [];
      return {
        key: group.key,
        label: group.label,
        type: 'dropdown',
        items: [...existing, { label, href, iconName: linkIcon || DEFAULT_ICON }],
      };
    }));
    setLinkLabel('');
    setLinkHref('');
    setLinkIcon(DEFAULT_ICON);
    setLinkOpen(false);
  };

  const addFooterItem = (event) => {
    event.preventDefault();
    const title = linkLabel.trim();
    const href = toNavHref(linkKind === 'internal' ? (pages.find((item) => item.slug === selectedSlug) ? cmsPagePath(selectedSlug) : linkHref) : linkHref, linkKind);
    const label = title || pages.find((item) => item.slug === selectedSlug)?.title || '';
    if (!label || !href || href === '#') return;
    persistFooter(footerNav.map((column) => (
      column.id === selectedGroupKey
        ? {
            ...column,
            footer_children_item: [...column.footer_children_item, { footer_child_title: label, footer_child_link: href }],
          }
        : column
    )));
    setLinkLabel('');
    setLinkHref('');
    setLinkOpen(false);
  };

  const openEditGroup = (group, scope) => {
    setEditTarget({ type: 'group', scope, key: group.key });
    setEditLabel(group.label || '');
    setEditHref(group.href || '');
    setEditType(group.type === 'link' ? 'link' : 'dropdown');
    setEditKind(isExternalHref(group.href) ? 'external' : 'internal');
    setEditIcon(group.iconName || DEFAULT_ICON);
  };

  const openEditItem = (group, index, scope) => {
    const item = group.items?.[index];
    if (!item) return;
    setEditTarget({ type: 'item', scope, key: group.key, index });
    setEditLabel(item.label || '');
    setEditHref(item.href || '');
    setEditKind(isExternalHref(item.href) ? 'external' : 'internal');
    setEditIcon(item.iconName || DEFAULT_ICON);
  };

  const saveEdit = (event) => {
    event.preventDefault();
    if (!editTarget || !editLabel.trim()) return;
    if (editTarget.scope === 'footer') {
      if (editTarget.type === 'group') {
        persistFooter(footerNav.map((column) => (
          column.id === editTarget.key ? { ...column, footer_title: editLabel.trim() } : column
        )));
      } else {
        persistFooter(footerNav.map((column) => (
          column.id === editTarget.key
            ? {
                ...column,
                footer_children_item: column.footer_children_item.map((child, index) => (
                  index === editTarget.index
                    ? { footer_child_title: editLabel.trim(), footer_child_link: toNavHref(editHref, editKind) }
                    : child
                )),
              }
            : column
        )));
      }
    } else if (editTarget.type === 'group') {
      persistHeader(headerNav.map((group) => {
        if (group.key !== editTarget.key) return group;
        if (editType === 'link') {
          return { key: group.key, label: editLabel.trim(), type: 'link', href: toNavHref(editHref || group.href || '#', editKind), iconName: editIcon || DEFAULT_ICON };
        }
        const items = group.type === 'dropdown'
          ? group.items || []
          : group.href
            ? [{ label: editLabel.trim(), href: group.href, iconName: DEFAULT_ICON }]
            : [];
        return { key: group.key, label: editLabel.trim(), type: 'dropdown', items };
      }));
    } else {
      persistHeader(headerNav.map((group) => {
        if (group.key !== editTarget.key || group.type !== 'dropdown') return group;
        return {
          ...group,
          items: group.items.map((item, index) => (
            index === editTarget.index
              ? { ...item, label: editLabel.trim(), href: toNavHref(editHref || '#', editKind), iconName: editIcon || DEFAULT_ICON }
              : item
          )),
        };
      }));
    }
    setEditTarget(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.scope === 'footer') {
      if (deleteTarget.kind === 'group') {
        persistFooter(footerNav.filter((column) => column.id !== deleteTarget.key));
      } else {
        persistFooter(footerNav.map((column) => (
          column.id === deleteTarget.key
            ? { ...column, footer_children_item: column.footer_children_item.filter((_, index) => index !== deleteTarget.index) }
            : column
        )));
      }
    } else if (deleteTarget.kind === 'group') {
      persistHeader(headerNav.filter((group) => group.key !== deleteTarget.key));
    } else {
      persistHeader(headerNav.map((group) => (
        group.key === deleteTarget.key
          ? { ...group, type: 'dropdown', items: (group.items || []).filter((_, index) => index !== deleteTarget.index) }
          : group
      )));
    }
    setDeleteTarget(null);
  };

  const selectedPage = pages.find((page) => page.slug === selectedSlug) || null;
  const groupPage = pages.find((page) => cmsPagePath(page.slug) === toPublicPath(groupHref)) || null;
  const editPage = pages.find((page) => cmsPagePath(page.slug) === toPublicPath(editHref)) || null;
  const pickerValue = pickerTarget === 'edit' ? editHref : pickerTarget === 'add-group' ? groupHref : (selectedPage ? cmsPagePath(selectedPage.slug) : '');

  if (!ready) return <AdminLoading />;

  if (failure) {
    return <RequestFailedPage error={failure} onRetry={load} />;
  }

  return (
    <div className="mx-auto d-flex w-100 max-w-6xl flex-column gap-6">
      <div className="d-flex flex-column gap-3 flex-sm-row align-items-sm-end justify-content-sm-between">
        <div>
          <h1 className="text-2xl fw-bold tracking-tight text-slate-900">Navigasi</h1>
          <p className="mt-1 text-sm text-slate-500">Setiap tambah atau edit menu langsung tersimpan. Hapus item meminta konfirmasi.</p>
        </div>
        {notice ? <span className="text-xs fw-medium text-blue-700">{notice}</span> : null}
        {error ? <span className="text-xs fw-medium text-red-600">{error}</span> : null}
      </div>

      {tab === 'profile' ? (
        <ProfileEditor
          aboutText={aboutText}
          socials={socials}
          busy={profileBusy}
          onAbout={setAboutText}
          onSocials={setSocials}
          onTab={setTab}
          onSave={async (event) => {
            event.preventDefault();
            const about = normalizeAbout(aboutText);
            const social = normalizeSocial(socials).filter((item) => item.label && item.url && item.url !== 'https://');
            if (!about) {
              setError('Teks about wajib diisi.');
              return;
            }
            if (!social.length) {
              setError('Tambahkan minimal satu tautan social.');
              return;
            }
            setProfileBusy(true);
            try {
              await saveNav({ about, social });
              setAboutText(about);
              setSocials(social);
              flash('About dan social tersimpan');
            } catch (err) {
              setError(err.message || 'Gagal menyimpan about dan social.');
            } finally {
              setProfileBusy(false);
            }
          }}
        />
      ) : tab === 'header' ? (
        <NavGroupCards
          leading={<TabSwitch tab={tab} onChange={setTab} />}
          addGroupLabel="Tambah Kelompok Menu"
          onAddGroup={() => { setError(''); setGroupIcon(DEFAULT_ICON); setGroupOpen(true); }}
          groups={headerNav}
          onReorder={(from, to) => persistHeader(reorderList(headerNav, from, to))}
          onReorderItem={(groupKey, from, to) => persistHeader(headerNav.map((group) => (
            group.key === groupKey ? { ...group, items: reorderList(group.items || [], from, to) } : group
          )))}
          onEditGroup={(group) => openEditGroup(group, 'header')}
          onDeleteGroup={(groupKey) => {
            const group = headerNav.find((item) => item.key === groupKey);
            if (group) setDeleteTarget({ scope: 'header', kind: 'group', key: groupKey, label: group.label });
          }}
          onEditItem={(group, index) => openEditItem(group, index, 'header')}
          onDeleteItem={(groupKey, index) => {
            const group = headerNav.find((item) => item.key === groupKey);
            if (!group) return;
            if (group.type === 'link') setDeleteTarget({ scope: 'header', kind: 'group', key: groupKey, label: group.label });
            else setDeleteTarget({ scope: 'header', kind: 'item', key: groupKey, index, label: group.items?.[index]?.label });
          }}
          onAddItem={(groupKey) => {
            setSelectedGroupKey(groupKey);
            setLinkKind('internal');
            setSelectedSlug('');
            setLinkLabel('');
            setLinkHref('');
            setLinkIcon(DEFAULT_ICON);
            setLinkOpen(true);
          }}
        />
      ) : (
        <NavGroupCards
          leading={<TabSwitch tab={tab} onChange={setTab} />}
          addGroupLabel="Tambah Kolom Footer"
          onAddGroup={() => { setError(''); setGroupOpen(true); }}
          groups={footerToGroups(footerNav)}
          emptyItemText="Belum ada tautan. Tambahkan item di bawah."
          onReorder={(from, to) => persistFooter(reorderList(footerNav, from, to))}
          onReorderItem={(groupKey, from, to) => persistFooter(footerNav.map((column) => (
            column.id === groupKey
              ? { ...column, footer_children_item: reorderList(column.footer_children_item, from, to) }
              : column
          )))}
          onEditGroup={(group) => openEditGroup(group, 'footer')}
          onDeleteGroup={(groupKey) => {
            const group = footerToGroups(footerNav).find((item) => item.key === groupKey);
            if (group) setDeleteTarget({ scope: 'footer', kind: 'group', key: groupKey, label: group.label });
          }}
          onEditItem={(group, index) => openEditItem(group, index, 'footer')}
          onDeleteItem={(groupKey, index) => {
            const group = footerToGroups(footerNav).find((item) => item.key === groupKey);
            if (group) setDeleteTarget({ scope: 'footer', kind: 'item', key: groupKey, index, label: group.items?.[index]?.label });
          }}
          onAddItem={(groupKey) => {
            setSelectedGroupKey(groupKey);
            setLinkKind('internal');
            setSelectedSlug('');
            setLinkLabel('');
            setLinkHref('');
            setLinkOpen(true);
          }}
        />
      )}

      <Modal open={groupOpen} onClose={() => setGroupOpen(false)}>
        <ModalHeading
          icon="create_new_folder"
          title={tab === 'footer' ? 'Tambah Kolom Footer' : 'Tambah Kelompok Menu'}
          subtitle={tab === 'footer' ? 'Buat kolom baru di footer, lalu isi tautan sesuai kebutuhan.' : 'Buat grup baru di navbar, lalu isi submenu sesuai kebutuhan.'}
        />
        <form onSubmit={addGroup} className="space-y-4">
          <div>
            <label className={labelClass}>{tab === 'footer' ? 'Nama Kolom *' : 'Nama Kelompok *'}</label>
            <input value={groupLabel} onChange={(event) => setGroupLabel(event.target.value)} className={inputClass} placeholder="Contoh: Pendidikan" required />
          </div>
          {tab === 'header' ? (
            <>
              <div>
                <span className={labelClass}>Jenis Menu</span>
                <div className="d-grid grid-cols-2 gap-2">
                  <TypeButton active={groupType === 'dropdown'} onClick={() => setGroupType('dropdown')}>Dropdown / Submenu</TypeButton>
                  <TypeButton active={groupType === 'link'} onClick={() => setGroupType('link')}>Tautan Langsung</TypeButton>
                </div>
              </div>
              {groupType === 'link' ? (
                <div className="space-y-3">
                  <LinkKindToggle value={groupKind} onChange={(kind) => { setGroupKind(kind); setGroupHref(''); }} />
                  {groupKind === 'internal' ? (
                    <div>
                      <label className={labelClass}>Path internal *</label>
                      <PageSelectButton page={groupPage} href={groupPage ? cmsPagePath(groupPage.slug) : ''} placeholder="Pilih halaman CMS..." onClick={() => openPicker('add-group')} />
                      <input value={groupHref} onChange={(event) => setGroupHref(event.target.value)} className={`${inputClass} mt-2 font-mono text-xs`} placeholder="/halaman/slug" required />
                      <p className="mt-1 text-[11px] text-slate-500">Pilih halaman CMS, atau ketik path internal (diawali /).</p>
                    </div>
                  ) : (
                    <div>
                      <label className={labelClass}>URL eksternal *</label>
                      <input value={groupHref} onChange={(event) => setGroupHref(event.target.value)} className={`${inputClass} font-mono text-xs`} placeholder="https://contoh.ac.id/halaman" required />
                      <p className="mt-1 text-[11px] text-slate-500">Dibuka di tab baru. Gunakan URL lengkap, termasuk https://</p>
                    </div>
                  )}
                  <div>
                    <label className={labelClass}>Ikon menu</label>
                    <IconPickerField value={groupIcon} onChange={setGroupIcon} />
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
          <ModalActions onClose={() => setGroupOpen(false)} submit={tab === 'footer' ? 'Buat Kolom' : 'Buat Kelompok'} />
        </form>
      </Modal>

      <Modal open={linkOpen} onClose={() => setLinkOpen(false)}>
        <ModalHeading
          icon="link"
          title={tab === 'footer' ? 'Tambah Tautan Footer' : 'Hubungkan Halaman ke Navbar'}
          subtitle={tab === 'footer' ? 'Pilih kolom dan tautan yang akan dipasang di footer.' : 'Pilih grup dropdown dan tautan halaman CMS yang akan dipasang.'}
        />
        <form onSubmit={tab === 'footer' ? addFooterItem : addHeaderItem} className="space-y-4">
          {tab === 'header' ? (
            <div>
              <label className={labelClass}>Pilih Grup Menu Navbar</label>
              <select value={selectedGroupKey} onChange={(event) => setSelectedGroupKey(event.target.value)} className={`${inputClass} fw-medium`}>
                {headerNav.map((group) => <option key={group.key} value={group.key}>{group.label}</option>)}
              </select>
            </div>
          ) : null}
          <LinkKindToggle
            value={linkKind}
            onChange={(kind) => {
              setLinkKind(kind);
              if (kind === 'external') setLinkHref('');
            }}
          />
          {linkKind === 'internal' ? (
            <div>
              <label className={labelClass}>Pilih Halaman CMS Tersedia</label>
              <PageSelectButton
                page={selectedPage}
                href={selectedPage ? cmsPagePath(selectedPage.slug) : ''}
                onClick={() => openPicker('add')}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Path yang disimpan adalah path publik (<code>{selectedPage ? cmsPagePath(selectedPage.slug) : '/halaman/slug'}</code>). Saat dibuka, tautan ini menuju halaman CMS.
              </p>
            </div>
          ) : (
            <div>
              <label className={labelClass}>URL eksternal *</label>
              <input value={linkHref} onChange={(event) => setLinkHref(event.target.value)} className={`${inputClass} font-mono text-xs`} placeholder="https://contoh.ac.id/halaman" required />
              <p className="mt-1 text-[11px] text-slate-500">Dibuka di tab baru. Gunakan URL lengkap, termasuk https://</p>
            </div>
          )}
          <div>
            <label className={labelClass}>Label Teks Menu (Opsional)</label>
            <input value={linkLabel} onChange={(event) => setLinkLabel(event.target.value)} className={inputClass} placeholder="Kosongkan jika ingin memakai judul asli halaman" />
          </div>
          {tab === 'header' ? (
            <div>
              <label className={labelClass}>Ikon submenu</label>
              <IconPickerField value={linkIcon} onChange={setLinkIcon} />
            </div>
          ) : null}
          <ModalActions onClose={() => setLinkOpen(false)} submit={tab === 'footer' ? 'Tambahkan' : 'Tambahkan ke Navbar'} />
        </form>
      </Modal>

      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)}>
        <ModalHeading
          icon="edit"
          title={editTarget?.type === 'item' ? 'Edit Submenu' : 'Edit Menu'}
          subtitle={editTarget?.type === 'item' ? 'Ubah nama, tautan, dan ikon submenu.' : 'Ubah nama, jenis menu, dan path jika tautan langsung.'}
        />
        <form onSubmit={saveEdit} className="space-y-4">
          <div>
            <label className={labelClass}>Nama *</label>
            <input value={editLabel} onChange={(event) => setEditLabel(event.target.value)} className={inputClass} required />
          </div>
          {editTarget?.type === 'group' && editTarget.scope === 'header' ? (
            <div>
              <span className={labelClass}>Jenis Menu</span>
              <div className="d-grid grid-cols-2 gap-2">
                <TypeButton active={editType === 'dropdown'} onClick={() => setEditType('dropdown')}>Dropdown / Submenu</TypeButton>
                <TypeButton active={editType === 'link'} onClick={() => setEditType('link')}>Tautan Langsung</TypeButton>
              </div>
            </div>
          ) : null}
          {(editTarget?.type === 'item' || (editTarget?.type === 'group' && editTarget.scope === 'header' && editType === 'link')) ? (
            <div className="space-y-3">
              <LinkKindToggle
                value={editKind}
                onChange={(kind) => {
                  setEditKind(kind);
                  if (kind === 'external' && !isExternalHref(editHref)) setEditHref('');
                  if (kind === 'internal' && isExternalHref(editHref)) setEditHref('');
                }}
              />
              {editKind === 'internal' ? (
                <div>
                  <label className={labelClass}>Path internal *</label>
                  <PageSelectButton page={editPage} href={editPage ? cmsPagePath(editPage.slug) : (editHref && !isExternalHref(editHref) ? editHref : '')} placeholder="Pilih halaman CMS..." onClick={() => openPicker('edit')} />
                  <input value={editHref} onChange={(event) => setEditHref(event.target.value)} className={`${inputClass} mt-2 font-mono text-xs`} placeholder="/halaman/slug" required />
                </div>
              ) : (
                <div>
                  <label className={labelClass}>URL eksternal *</label>
                  <input value={editHref} onChange={(event) => setEditHref(event.target.value)} className={`${inputClass} font-mono text-xs`} placeholder="https://contoh.ac.id/halaman" required />
                </div>
              )}
            </div>
          ) : null}
          {(editTarget?.scope === 'header' && (editTarget.type === 'item' || editType === 'link')) ? (
            <div>
              <label className={labelClass}>{editTarget.type === 'item' ? 'Ikon submenu' : 'Ikon menu'}</label>
              <IconPickerField value={editIcon} onChange={setEditIcon} />
            </div>
          ) : null}
          <ModalActions onClose={() => setEditTarget(null)} submit="Simpan" />
        </form>
      </Modal>

      <CmsPagePickerModal
        open={pickerOpen}
        value={pickerValue}
        pages={pages}
        onClose={() => setPickerOpen(false)}
        onSelect={(page) => pickPage(page)}
      />

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <h3 className="font-display text-lg fw-bold text-slate-900">Hapus {deleteTarget?.label || 'item'}?</h3>
        <p className="mt-2 text-xs text-slate-500">Item yang dihapus langsung hilang dari menu.</p>
        <div className="mt-5 d-flex justify-content-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="cursor-pointer rounded-xl bg-slate-100 px-4 py-2 text-xs fw-medium">Batal</button>
          <button type="button" onClick={confirmDelete} className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs fw-semibold text-white">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}

function TabSwitch({ tab, onChange }) {
  return (
    <div className="d-flex w-fit align-items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
      <TabButton active={tab === 'header'} onClick={() => onChange('header')} icon="menu" label="Navbar Header" />
      <TabButton active={tab === 'footer'} onClick={() => onChange('footer')} icon="grid_view" label="Footer" />
      <TabButton active={tab === 'profile'} onClick={() => onChange('profile')} icon="badge" label="About & Social" />
    </div>
  );
}

function ProfileEditor({ aboutText, socials, busy, onAbout, onSocials, onTab, onSave }) {
  const updateSocial = (index, patch) => {
    onSocials(socials.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  };

  return (
    <form onSubmit={onSave} className="d-flex flex-column gap-4">
      <TabSwitch tab="profile" onChange={onTab} />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm fw-bold text-slate-900">About</h2>
        <p className="mt-1 text-xs text-slate-500">Teks singkat yang tampil di kolom About pada footer.</p>
        <textarea
          value={aboutText}
          onChange={(event) => onAbout(event.target.value.slice(0, 400))}
          rows={4}
          className={`${inputClass} mt-3 resize-none`}
          placeholder="Cerita singkat"
        />
        <p className="mt-1 text-[11px] text-slate-400">{aboutText.trim().length}/400</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div>
            <h2 className="text-sm fw-bold text-slate-900">Social</h2>
            <p className="mt-1 text-xs text-slate-500">Ikon dan tautan yang tampil di kolom Social pada footer.</p>
          </div>
          <button
            type="button"
            onClick={() => onSocials([...socials, { label: 'Tautan', url: 'https://', icon: 'website' }])}
            className="cursor-pointer rounded-xl bg-slate-100 px-3 py-2 text-xs fw-semibold text-slate-700 hover-bg-slate-200"
          >
            Tambah
          </button>
        </div>
        <div className="mt-4 d-flex flex-column gap-3">
          {socials.map((item, index) => (
            <div key={`${item.icon}-${index}`} className="d-grid gap-2 rounded-xl border border-slate-200 p-3 sm-grid-cols-[9rem_1fr_1.4fr_auto]">
              <select value={item.icon} onChange={(event) => updateSocial(index, { icon: event.target.value })} className={inputClass}>
                {SOCIAL_ICON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <input value={item.label} onChange={(event) => updateSocial(index, { label: event.target.value })} className={inputClass} placeholder="Nama" />
              <input value={item.url} onChange={(event) => updateSocial(index, { url: event.target.value })} className={`${inputClass} font-mono text-xs`} placeholder="https://" />
              <button
                type="button"
                onClick={() => onSocials(socials.filter((_, itemIndex) => itemIndex !== index))}
                className="cursor-pointer rounded-xl px-3 py-2 text-xs fw-semibold text-red-600 hover-bg-red-50"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
      </section>
      <div className="d-flex justify-content-end">
        <button type="submit" disabled={busy} className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-xs fw-semibold text-white hover-bg-slate-800 disabled-opacity-60">
          {busy ? 'Menyimpan...' : 'Simpan About & Social'}
        </button>
      </div>
    </form>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button type="button" onClick={onClick} className={`cursor-pointer d-inline-flex align-items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs fw-semibold ${active ? 'bg-slate-900 text-white' : 'text-slate-600 hover-text-slate-900'}`}>
      <Icon name={icon} className="text-[16px]" />
      {label}
    </button>
  );
}

function TypeButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-lg border-2 p-2.5 text-start text-xs ${
        active ? 'border-blue-600 bg-blue-50 fw-bold text-blue-900' : 'border-slate-200 bg-white fw-medium text-slate-600'
      }`}
    >
      {children}
    </button>
  );
}
