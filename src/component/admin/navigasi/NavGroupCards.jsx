import { useState } from 'react';
import { Icon } from '../ui.jsx';

export default function NavGroupCards({
  leading = null,
  addGroupLabel,
  onAddGroup,
  groups = [],
  emptyItemText = 'Belum ada submenu. Tambahkan item di bawah.',
  addItemLabel = (label) => `Tambah item ke ${label}`,
  onEditGroup,
  onDeleteGroup,
  onEditItem,
  onDeleteItem,
  onAddItem,
  onReorder,
  onReorderItem,
}) {
  const [dragGroup, setDragGroup] = useState(null);
  const [overGroup, setOverGroup] = useState(null);
  const [dragItem, setDragItem] = useState(null);
  const [overItem, setOverItem] = useState(null);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm flex-sm-row align-items-sm-center justify-content-sm-between">
        {leading}
        <button type="button" onClick={onAddGroup} className="cursor-pointer d-inline-flex align-items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs fw-semibold text-white">
          <Icon name="add" className="text-[16px]" />
          {addGroupLabel}
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
          Belum ada kelompok.
        </div>
      ) : (
        <div className="d-grid grid-cols-1 gap-4 md-grid-cols-2 xl-grid-cols-3">
          {groups.map((group, groupIndex) => (
            <article
              key={group.key}
              onDragOver={(event) => {
                if (dragItem) return;
                event.preventDefault();
                setOverGroup(groupIndex);
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragItem) return;
                const from = Number(event.dataTransfer.getData('text/plain'));
                if (!Number.isNaN(from)) onReorder?.(from, groupIndex);
                setDragGroup(null);
                setOverGroup(null);
              }}
              className={`d-flex flex-column overflow-hidden rounded-2xl border bg-white shadow-sm ${
                overGroup === groupIndex && dragGroup !== null && dragGroup !== groupIndex
                  ? 'border-blue-500 ring-2 ring-blue-100'
                  : 'border-slate-200'
              } ${dragGroup === groupIndex ? 'opacity-60' : ''}`}
            >
              <div className="d-flex align-items-center justify-content-between gap-2 border-b border-slate-200 bg-slate-50 p-3.5">
                <div className="d-flex min-w-0 flex-fill align-items-center gap-2">
                  <button
                    type="button"
                    draggable
                    aria-label={`Geser ${group.label}`}
                    onDragStart={(event) => {
                      setDragGroup(groupIndex);
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', String(groupIndex));
                    }}
                    onDragEnd={() => { setDragGroup(null); setOverGroup(null); }}
                    className="cursor-pointer flex-shrink-0 cursor-grab rounded p-0.5 text-slate-400 hover-bg-slate-200"
                  >
                    <Icon name="drag_indicator" className="text-[18px]" />
                  </button>
                  <div className="min-w-0">
                    <p className="text-truncate text-sm fw-semibold text-slate-900">{group.label}</p>
                    <span className="mt-1 d-inline-flex rounded-full border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] text-slate-500">
                      {group.type === 'dropdown' ? `${group.items?.length || 0} sub` : 'Tautan langsung'}
                    </span>
                  </div>
                </div>
                <div className="d-flex flex-shrink-0 gap-1">
                  <button type="button" onClick={() => onEditGroup?.(group)} className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover-bg-white hover-text-slate-900" title="Edit">
                    <Icon name="edit" className="text-[16px]" />
                  </button>
                  <button type="button" onClick={() => onDeleteGroup?.(group.key)} className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover-bg-red-50 hover-text-red-600" title="Hapus">
                    <Icon name="delete" className="text-[16px]" />
                  </button>
                </div>
              </div>

              <div className="d-flex flex-fill flex-column p-3">
                {group.type === 'dropdown' ? (
                  <div className="d-flex flex-column gap-1.5">
                    {(group.items || []).length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">{emptyItemText}</p>
                    ) : null}
                    {(group.items || []).map((item, itemIndex) => (
                      <div
                        key={`${group.key}-${itemIndex}-${item.href}`}
                        onDragOver={(event) => {
                          if (!dragItem || dragItem.groupKey !== group.key) return;
                          event.preventDefault();
                          event.stopPropagation();
                          setOverItem({ groupKey: group.key, index: itemIndex });
                        }}
                        onDrop={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          if (!dragItem || dragItem.groupKey !== group.key) return;
                          onReorderItem?.(group.key, dragItem.index, itemIndex);
                          setDragItem(null);
                          setOverItem(null);
                        }}
                        className={`d-flex align-items-center gap-2 rounded-xl border p-2 text-xs ${
                          overItem?.groupKey === group.key && overItem.index === itemIndex && dragItem?.index !== itemIndex
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          draggable
                          aria-label={`Geser ${item.label}`}
                          onDragStart={(event) => {
                            event.stopPropagation();
                            setDragItem({ groupKey: group.key, index: itemIndex });
                            event.dataTransfer.effectAllowed = 'move';
                            event.dataTransfer.setData('text/plain', `item:${itemIndex}`);
                          }}
                          onDragEnd={() => { setDragItem(null); setOverItem(null); }}
                          className="cursor-pointer cursor-grab text-slate-400"
                        >
                          <Icon name="drag_indicator" className="text-[16px]" />
                        </button>
                        <div className="min-w-0 flex-fill">
                          <p className="d-flex align-items-center gap-1 text-truncate fw-medium text-slate-800">
                            <Icon name={item.iconName || 'link'} className="text-[14px] text-blue-600" />
                            {item.label}
                          </p>
                          <p className="text-truncate font-mono text-[10px] text-slate-500">{item.href}</p>
                        </div>
                        <button type="button" onClick={() => onEditItem?.(group, itemIndex)} className="cursor-pointer rounded-lg p-1 text-slate-500 hover-bg-white">
                          <Icon name="edit" className="text-[16px]" />
                        </button>
                        <button type="button" onClick={() => onDeleteItem?.(group.key, itemIndex)} className="cursor-pointer rounded-lg p-1 text-slate-500 hover-bg-red-50 hover-text-red-600">
                          <Icon name="delete" className="text-[16px]" />
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={() => onAddItem?.(group.key)} className="cursor-pointer mt-2 w-100 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-3 py-2 text-xs fw-semibold text-blue-700 hover-bg-blue-50">
                      {addItemLabel(group.label)}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                    <p className="d-flex align-items-center gap-1 text-[10px] fw-semibold text-uppercase tracking-wide text-slate-500">
                      <Icon name={group.iconName || 'link'} className="text-[14px] text-blue-600" />
                      Tautan langsung
                    </p>
                    <p className="mt-1 text-truncate font-mono text-blue-700">{group.href}</p>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
