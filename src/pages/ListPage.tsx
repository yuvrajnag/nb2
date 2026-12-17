import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  GridViewIcon,
  PlusIcon,
  SearchIcon,
  TableIcon,
  TrashIcon,
} from '../components/ArenaIcons';
import { parsePlayerList } from '../utils/bracketEngine';
import './bracket.css';
import './list.css';

interface ListPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

type ColumnType = 'text' | 'check';

interface ListColumn {
  id: string;
  label: string;
  type: ColumnType;
}

interface ListRow {
  id: string;
  cells: Record<string, string | boolean>;
}

interface SheetList {
  id: string;
  title: string;
  columns: ListColumn[];
  rows: ListRow[];
}

const STORAGE_KEY = 'nb_mobile_lists_v1';

function createTemplateSheet(
  kind: 'winners' | 'teams' | 'verified' | 'blank',
): SheetList {
  const uid = `sheet-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  if (kind === 'winners') {
    return {
      id: uid,
      title: 'Event Winners List',
      columns: [
        { id: 'c-player', label: 'Player', type: 'text' },
        { id: 'c-prize', label: 'Prize', type: 'text' },
        { id: 'c-section', label: 'Section', type: 'text' },
        { id: 'c-claim', label: 'Claim From', type: 'text' },
        { id: 'c-done', label: 'Claimed', type: 'check' },
      ],
      rows: [
        {
          id: 'r-1',
          cells: {
            'c-player': '@Dice',
            'c-prize': '100 Pips',
            'c-section': 'Bingo GA',
            'c-claim': '@TUHIN',
            'c-done': true,
          },
        },
        {
          id: 'r-2',
          cells: {
            'c-player': '@zuriah',
            'c-prize': '50 Pips',
            'c-section': 'Mixed Tour',
            'c-claim': '@Kimche3e',
            'c-done': false,
          },
        },
        {
          id: 'r-3',
          cells: {
            'c-player': '@Hawtshot',
            'c-prize': '100K Coins',
            'c-section': 'PFP Contest',
            'c-claim': '@TheOGGoose',
            'c-done': true,
          },
        },
      ],
    };
  }
  if (kind === 'teams') {
    return {
      id: uid,
      title: 'Team Roster',
      columns: [
        { id: 'c-player', label: 'Player', type: 'text' },
        { id: 'c-team', label: 'Team', type: 'text' },
        { id: 'c-role', label: 'Role', type: 'text' },
        { id: 'c-ver', label: 'Verified', type: 'check' },
      ],
      rows: [
        {
          id: 'r-t1',
          cells: { 'c-player': '@TUHIN', 'c-team': 'Nova Alpha', 'c-role': 'Captain', 'c-ver': true },
        },
        {
          id: 'r-t2',
          cells: { 'c-player': '@Dice', 'c-team': 'Nova Alpha', 'c-role': 'Member', 'c-ver': true },
        },
        {
          id: 'r-t3',
          cells: { 'c-player': '@BabyBee', 'c-team': 'Nova Prime', 'c-role': 'Captain', 'c-ver': false },
        },
      ],
    };
  }
  if (kind === 'verified') {
    return {
      id: uid,
      title: 'Verified Players',
      columns: [
        { id: 'c-player', label: 'Plato Handle', type: 'text' },
        { id: 'c-group', label: 'Group', type: 'text' },
        { id: 'c-ver', label: 'Verified', type: 'check' },
      ],
      rows: [
        { id: 'r-v1', cells: { 'c-player': '@Zeuss', 'c-group': 'Group A', 'c-ver': true } },
        { id: 'r-v2', cells: { 'c-player': '@eos', 'c-group': 'Group B', 'c-ver': false } },
      ],
    };
  }
  return {
    id: uid,
    title: 'Untitled List',
    columns: [
      { id: 'c-1', label: 'Name', type: 'text' },
      { id: 'c-2', label: 'Details', type: 'text' },
      { id: 'c-3', label: 'Status', type: 'check' },
    ],
    rows: [{ id: `r-${Date.now()}`, cells: { 'c-1': '', 'c-2': '', 'c-3': false } }],
  };
}

function loadSheets(): SheetList[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SheetList[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [createTemplateSheet('winners'), createTemplateSheet('teams')];
}

export default function ListPage({ onNavigate }: ListPageProps) {
  const [sheets, setSheets] = useState<SheetList[]>(() => loadSheets());
  const [activeId, setActiveId] = useState<string>(() => loadSheets()[0]?.id ?? '');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [search, setSearch] = useState('');

  // Quick modals
  const [newSheetOpen, setNewSheetOpen] = useState(false);
  const [addColOpen, setAddColOpen] = useState(false);
  const [newColLabel, setNewColLabel] = useState('');
  const [newColType, setNewColType] = useState<ColumnType>('text');
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sheets));
    } catch {
      // ignore
    }
  }, [sheets]);

  const activeSheet = useMemo(
    () => sheets.find((s) => s.id === activeId) ?? sheets[0],
    [sheets, activeId],
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2000);
  };

  const updateActive = (updater: (sheet: SheetList) => SheetList) => {
    if (!activeSheet) return;
    setSheets((prev) => prev.map((s) => (s.id === activeSheet.id ? updater(s) : s)));
  };

  const handleAddRow = () => {
    if (!activeSheet) return;
    const cells: Record<string, string | boolean> = {};
    activeSheet.columns.forEach((c) => {
      cells[c.id] = c.type === 'check' ? false : '';
    });
    updateActive((s) => ({
      ...s,
      rows: [...s.rows, { id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, cells }],
    }));
  };

  const handleAddColumn = () => {
    const clean = newColLabel.trim();
    if (!clean || !activeSheet) return;
    const colId = `col-${Date.now()}`;
    updateActive((s) => ({
      ...s,
      columns: [...s.columns, { id: colId, label: clean.slice(0, 20), type: newColType }],
      rows: s.rows.map((r) => ({
        ...r,
        cells: { ...r.cells, [colId]: newColType === 'check' ? false : '' },
      })),
    }));
    setNewColLabel('');
    setNewColType('text');
    setAddColOpen(false);
    showToast(`Added "${clean}" column`);
  };

  const handleDeleteColumn = (colId: string) => {
    if (!activeSheet || activeSheet.columns.length <= 1) return;
    updateActive((s) => ({
      ...s,
      columns: s.columns.filter((c) => c.id !== colId),
    }));
  };

  const handlePasteRows = () => {
    if (!activeSheet) return;
    const names = parsePlayerList(pasteText, 100);
    if (names.length === 0) return;
    const firstTextCol = activeSheet.columns.find((c) => c.type === 'text') ?? activeSheet.columns[0];
    const newRows: ListRow[] = names.map((nm, idx) => {
      const cells: Record<string, string | boolean> = {};
      activeSheet.columns.forEach((c) => {
        cells[c.id] = c.id === firstTextCol.id ? nm : c.type === 'check' ? false : '';
      });
      return { id: `row-${Date.now()}-${idx}`, cells };
    });
    updateActive((s) => ({ ...s, rows: [...s.rows, ...newRows] }));
    setPasteText('');
    setPasteOpen(false);
    showToast(`Added ${newRows.length} rows`);
  };

  const handleCellChange = (rowId: string, colId: string, val: string | boolean) => {
    updateActive((s) => ({
      ...s,
      rows: s.rows.map((r) =>
        r.id === rowId ? { ...r, cells: { ...r.cells, [colId]: val } } : r,
      ),
    }));
  };

  const handleDeleteRow = (rowId: string) => {
    updateActive((s) => ({
      ...s,
      rows: s.rows.filter((r) => r.id !== rowId),
    }));
  };

  const handleCreateSheet = (kind: 'winners' | 'teams' | 'verified' | 'blank') => {
    const created = createTemplateSheet(kind);
    setSheets((prev) => [...prev, created]);
    setActiveId(created.id);
    setNewSheetOpen(false);
    showToast(`Created "${created.title}"`);
  };

  const handleDeleteSheet = () => {
    if (!activeSheet || sheets.length <= 1) return;
    const next = sheets.filter((s) => s.id !== activeSheet.id);
    setSheets(next);
    setActiveId(next[0].id);
    showToast('Deleted list');
  };

  const filteredRows = useMemo(() => {
    if (!activeSheet) return [];
    const q = search.trim().toLowerCase();
    if (!q) return activeSheet.rows;
    return activeSheet.rows.filter((r) =>
      activeSheet.columns.some((c) => {
        const v = r.cells[c.id];
        return typeof v === 'string' && v.toLowerCase().includes(q);
      }),
    );
  }, [activeSheet, search]);

  const checkStats = useMemo(() => {
    if (!activeSheet) return null;
    const checkCol = activeSheet.columns.find((c) => c.type === 'check');
    if (!checkCol) return null;
    const checked = activeSheet.rows.filter((r) => Boolean(r.cells[checkCol.id])).length;
    return { label: checkCol.label, checked, total: activeSheet.rows.length };
  }, [activeSheet]);

  const handleCopyForChat = async () => {
    if (!activeSheet) return;
    const lines = [activeSheet.title.toUpperCase()];
    activeSheet.rows.forEach((r, idx) => {
      const parts = activeSheet.columns
        .map((c) => {
          const val = r.cells[c.id];
          if (c.type === 'check') return `${c.label}: ${val ? 'Yes' : 'No'}`;
          return String(val || '').trim();
        })
        .filter(Boolean);
      lines.push(`${idx + 1}) ${parts.join(' | ')}`);
    });
    const text = lines.join('\n');
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast('Copied list for chat!');
  };

  const handleExportCsv = () => {
    if (!activeSheet) return;
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const header = activeSheet.columns.map((c) => esc(c.label)).join(',');
    const body = activeSheet.rows.map((r) =>
      activeSheet.columns
        .map((c) => {
          const v = r.cells[c.id];
          return esc(c.type === 'check' ? (v ? 'Yes' : 'No') : String(v ?? ''));
        })
        .join(','),
    );
    const csv = [header, ...body].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeSheet.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'nova-list'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CSV spreadsheet!');
  };

  if (!activeSheet) return null;

  return (
    <div className="nova-tool-page">
      <div className="nova-tool-container nova-tool-container--list">
        <div className="nova-tool-topbar">
          <button type="button" className="nova-tool-back" onClick={() => onNavigate('/arena')}>
            <ArrowLeftIcon size={15} />
            <span>Arena</span>
          </button>

          <button
            type="button"
            className="nova-chip-btn nova-chip-btn--white"
            onClick={() => setNewSheetOpen(true)}
          >
            <PlusIcon size={14} />
            <span>New List</span>
          </button>
        </div>

        <header className="nova-tool-hero">
          <h1 className="nova-tool-title">LIST</h1>
          <p className="nova-tool-subtitle">
            Build winners sheets, prize claim trackers, verified rosters, and team lists in seconds.
          </p>
        </header>

        {/* Sheet Tabs */}
        <div className="nova-sheet-tabs" role="tablist" aria-label="Saved lists">
          {sheets.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === activeSheet.id}
              className={`nova-sheet-tab${s.id === activeSheet.id ? ' is-active' : ''}`}
              onClick={() => setActiveId(s.id)}
            >
              <span>{s.title}</span>
              <span className="nova-round-pill-badge">{s.rows.length}</span>
            </button>
          ))}
        </div>

        {/* Controls Bar */}
        <section className="nova-glass-panel nova-list-controls" aria-label="List controls">
          <div className="nova-list-title-row">
            <input
              type="text"
              className="nova-input"
              value={activeSheet.title}
              onChange={(e) => updateActive((s) => ({ ...s, title: e.target.value }))}
              aria-label="List title"
              placeholder="List title"
              maxLength={40}
            />
            {sheets.length > 1 && (
              <button
                type="button"
                className="nova-tool-action-pill"
                onClick={handleDeleteSheet}
                aria-label="Delete current list"
              >
                <TrashIcon size={15} />
              </button>
            )}
          </div>

          <div className="nova-list-search-wrap">
            <SearchIcon size={15} className="nova-list-search-icon" />
            <input
              type="text"
              className="nova-input nova-list-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player, prize, team, or section"
            />
          </div>

          <div className="nova-list-toolbar">
            <div className="nova-view-switch" role="tablist" aria-label="List view style">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'table'}
                className={viewMode === 'table' ? 'is-active' : ''}
                onClick={() => setViewMode('table')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <TableIcon size={13} />
                <span>Sheet</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'cards'}
                className={viewMode === 'cards' ? 'is-active' : ''}
                onClick={() => setViewMode('cards')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <GridViewIcon size={13} />
                <span>Cards</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="nova-chip-btn"
                onClick={() => setPasteOpen((v) => !v)}
              >
                Paste Rows
              </button>
              <button
                type="button"
                className="nova-chip-btn nova-chip-btn--white"
                onClick={() => void handleCopyForChat()}
              >
                <CopyIcon size={13} />
                <span>Copy</span>
              </button>
              <button type="button" className="nova-chip-btn" onClick={handleExportCsv}>
                <DownloadIcon size={13} />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {pasteOpen && (
            <div className="nova-field" style={{ marginBottom: 0 }}>
              <textarea
                className="nova-textarea"
                style={{ minHeight: '86px' }}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Paste names from Plato chat to create rows instantly"
              />
              <button
                type="button"
                className="nova-primary-pill"
                style={{ minHeight: '40px', fontSize: '0.84rem' }}
                onClick={handlePasteRows}
              >
                Add Pasted Rows
              </button>
            </div>
          )}

          <div className="nova-list-summary">
            <span>
              <strong className="nova-parsed-count">{activeSheet.rows.length}</strong> rows ·{' '}
              <strong className="nova-parsed-count">{activeSheet.columns.length}</strong> columns
            </span>
            {checkStats && (
              <span>
                <strong className="nova-parsed-count">
                  {checkStats.checked}/{checkStats.total}
                </strong>{' '}
                {checkStats.label}
              </span>
            )}
          </div>
        </section>

        {/* Sheet / Table View vs Mobile Cards View */}
        {viewMode === 'table' ? (
          <div className="nova-excel-card">
            <div className="nova-excel-scroll">
              <table className="nova-excel-table">
                <thead>
                  <tr>
                    <th style={{ width: '34px', textAlign: 'center' }}>#</th>
                    {activeSheet.columns.map((col) => (
                      <th key={col.id}>
                        <span className="nova-excel-th-inner">
                          <span>{col.label}</span>
                          {activeSheet.columns.length > 1 && (
                            <button
                              type="button"
                              className="nova-excel-col-del"
                              aria-label={`Remove ${col.label} column`}
                              onClick={() => handleDeleteColumn(col.id)}
                            >
                              <CloseIcon size={10} />
                            </button>
                          )}
                        </span>
                      </th>
                    ))}
                    <th style={{ width: '38px' }} aria-label="Row actions" />
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="nova-excel-row-num">{idx + 1}</td>
                      {activeSheet.columns.map((col) =>
                        col.type === 'check' ? (
                          <td key={col.id} className="nova-excel-check-cell">
                            <button
                              type="button"
                              className={`nova-excel-check-btn${
                                row.cells[col.id] ? ' is-checked' : ''
                              }`}
                              aria-pressed={Boolean(row.cells[col.id])}
                              aria-label={`Toggle ${col.label}`}
                              onClick={() => handleCellChange(row.id, col.id, !row.cells[col.id])}
                            >
                              <CheckIcon size={14} />
                            </button>
                          </td>
                        ) : (
                          <td key={col.id}>
                            <input
                              type="text"
                              className="nova-excel-cell-input"
                              value={String(row.cells[col.id] ?? '')}
                              onChange={(e) => handleCellChange(row.id, col.id, e.target.value)}
                              placeholder={col.label}
                            />
                          </td>
                        ),
                      )}
                      <td className="nova-excel-row-del">
                        <button
                          type="button"
                          aria-label="Delete row"
                          onClick={() => handleDeleteRow(row.id)}
                        >
                          <TrashIcon size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="nova-excel-footer">
              <button
                type="button"
                className="nova-primary-pill nova-primary-pill--navy"
                style={{ minHeight: '42px', fontSize: '0.84rem' }}
                onClick={handleAddRow}
              >
                <PlusIcon size={15} />
                <span>Add Row</span>
              </button>
              <button
                type="button"
                className="nova-primary-pill"
                style={{
                  minHeight: '42px',
                  fontSize: '0.84rem',
                  border: '1.5px solid #cfd8f3',
                  boxShadow: 'none',
                }}
                onClick={() => setAddColOpen(true)}
              >
                <PlusIcon size={15} />
                <span>Add Column</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="nova-list-cards">
              {filteredRows.map((row, idx) => (
                <article className="nova-list-row-card" key={row.id}>
                  <div className="nova-list-row-card-top">
                    <span className="nova-list-row-badge">ROW {String(idx + 1).padStart(2, '0')}</span>
                    <button
                      type="button"
                      className="nova-excel-row-del"
                      style={{
                        background: '#f3f6ff',
                        border: 'none',
                        borderRadius: '8px',
                        width: '30px',
                        height: '30px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#647096',
                        cursor: 'pointer',
                      }}
                      aria-label="Delete row"
                      onClick={() => handleDeleteRow(row.id)}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>

                  <div className="nova-list-row-fields">
                    {activeSheet.columns.map((col) => (
                      <div className="nova-list-row-field" key={col.id}>
                        <label>{col.label}</label>
                        {col.type === 'check' ? (
                          <button
                            type="button"
                            className={`nova-list-row-check-pill${
                              row.cells[col.id] ? ' is-checked' : ''
                            }`}
                            onClick={() => handleCellChange(row.id, col.id, !row.cells[col.id])}
                          >
                            <CheckIcon size={13} />
                            <span>{row.cells[col.id] ? 'Yes' : 'No'}</span>
                          </button>
                        ) : (
                          <input
                            type="text"
                            value={String(row.cells[col.id] ?? '')}
                            onChange={(e) => handleCellChange(row.id, col.id, e.target.value)}
                            placeholder={col.label}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="nova-toggle-row" style={{ marginTop: '14px' }}>
              <button type="button" className="nova-primary-pill" onClick={handleAddRow}>
                <PlusIcon size={15} />
                <span>Add Row</span>
              </button>
              <button
                type="button"
                className="nova-secondary-pill"
                style={{ minHeight: '48px' }}
                onClick={() => setAddColOpen(true)}
              >
                <PlusIcon size={15} />
                <span>Add Column</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Add Column Sheet */}
      {addColOpen &&
        createPortal(
          <div className="nova-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setAddColOpen(false)}>
            <div className="nova-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="nova-field">
                <label htmlFor="nb-new-col" className="nova-field-label">
                  Column Name
                </label>
                <input
                  id="nb-new-col"
                  type="text"
                  className="nova-input"
                  value={newColLabel}
                  onChange={(e) => setNewColLabel(e.target.value)}
                  placeholder="e.g. Prize, Team, Claim From, Verified"
                  maxLength={22}
                />
              </div>

              <div className="nova-field">
                <span className="nova-field-label">Column Type</span>
                <div className="nova-toggle-row" style={{ marginBottom: 0 }}>
                  <button
                    type="button"
                    className={`nova-toggle-pill${newColType === 'text' ? ' is-on' : ''}`}
                    onClick={() => setNewColType('text')}
                  >
                    <span>Text</span>
                    <span className="nova-toggle-dot">{newColType === 'text' && <CheckIcon size={12} />}</span>
                  </button>
                  <button
                    type="button"
                    className={`nova-toggle-pill${newColType === 'check' ? ' is-on' : ''}`}
                    onClick={() => setNewColType('check')}
                  >
                    <span>Check Toggle</span>
                    <span className="nova-toggle-dot">{newColType === 'check' && <CheckIcon size={12} />}</span>
                  </button>
                </div>
              </div>

              <div className="nova-toggle-row" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className="nova-secondary-pill"
                  style={{ minHeight: '46px' }}
                  onClick={() => setAddColOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="nova-primary-pill"
                  style={{ minHeight: '46px' }}
                  disabled={!newColLabel.trim()}
                  onClick={handleAddColumn}
                >
                  Add Column
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* New List Template Sheet */}
      {newSheetOpen &&
        createPortal(
          <div className="nova-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setNewSheetOpen(false)}>
            <div className="nova-sheet" onClick={(e) => e.stopPropagation()}>
              <h3 className="nova-bracket-tour-name" style={{ marginBottom: '12px' }}>
                CREATE NEW LIST
              </h3>
              <div className="nova-format-grid">
                <button
                  type="button"
                  className="nova-format-card is-active"
                  onClick={() => handleCreateSheet('winners')}
                >
                  <span className="nova-format-name">Winners &amp; Prizes</span>
                  <span className="nova-format-desc">Player, Prize, Section, Claim From, Claimed</span>
                </button>
                <button
                  type="button"
                  className="nova-format-card"
                  onClick={() => handleCreateSheet('teams')}
                >
                  <span className="nova-format-name">Team Roster</span>
                  <span className="nova-format-desc">Player, Team, Role, Verified</span>
                </button>
                <button
                  type="button"
                  className="nova-format-card"
                  onClick={() => handleCreateSheet('verified')}
                >
                  <span className="nova-format-name">Verified List</span>
                  <span className="nova-format-desc">Handle, Group, Verified toggle</span>
                </button>
                <button
                  type="button"
                  className="nova-format-card"
                  onClick={() => handleCreateSheet('blank')}
                >
                  <span className="nova-format-name">Blank Sheet</span>
                  <span className="nova-format-desc">Start fresh &amp; add any columns</span>
                </button>
              </div>
              <button
                type="button"
                className="nova-secondary-pill"
                style={{ width: '100%' }}
                onClick={() => setNewSheetOpen(false)}
              >
                Close
              </button>
            </div>
          </div>,
          document.body,
        )}

      {toast && <div className="nova-toast">{toast}</div>}
    </div>
  );
}
