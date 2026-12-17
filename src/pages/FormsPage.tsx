import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  DuplicateIcon,
  PlusIcon,
  StarIcon,
  TrashIcon,
  UploadImageIcon,
} from '../components/ArenaIcons';
import './bracket.css';
import './forms.css';

interface FormsPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

type FieldType =
  | 'short_text'
  | 'long_text'
  | 'single_choice'
  | 'multi_choice'
  | 'number'
  | 'rating'
  | 'toggle'
  | 'image'
  | 'section';

interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
}

type AnswerValue = string | string[] | number | boolean;

interface FormSubmission {
  id: string;
  submittedAt: number;
  answers: Record<string, AnswerValue>;
}

interface NovaForm {
  id: string;
  title: string;
  description: string;
  submitLabel: string;
  maxResponses: number; // 0 = unlimited
  isOpen: boolean;
  fields: FormField[];
  responses: FormSubmission[];
}

const STORAGE_KEY = 'nb_mobile_forms_v1';

const FIELD_TYPES: Array<{ type: FieldType; label: string }> = [
  { type: 'short_text', label: 'Short Text' },
  { type: 'long_text', label: 'Paragraph' },
  { type: 'single_choice', label: 'Single Choice' },
  { type: 'multi_choice', label: 'Multi Select' },
  { type: 'number', label: 'Number' },
  { type: 'rating', label: 'Rating 1-5' },
  { type: 'toggle', label: 'Yes / No' },
  { type: 'image', label: 'Image Proof' },
  { type: 'section', label: 'Section Title' },
];

function createTemplateForm(kind: 'tour' | 'team' | 'staff' | 'blank'): NovaForm {
  const uid = `form-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  if (kind === 'tour') {
    return {
      id: uid,
      title: 'Tournament Registration',
      description: 'Lock in your slot for the upcoming Nova Blaze tournament.',
      submitLabel: 'Lock In Slot',
      maxResponses: 32,
      isOpen: true,
      fields: [
        { id: 'f-handle', type: 'short_text', label: 'Plato Handle', placeholder: '@YourHandle', required: true },
        {
          id: 'f-mode',
          type: 'single_choice',
          label: 'Preferred Game',
          required: true,
          options: ['Ocho', 'Brawlbots', 'Bingo', 'Match Monsters'],
        },
        {
          id: 'f-days',
          type: 'multi_choice',
          label: 'Available Days',
          required: false,
          options: ['Friday', 'Saturday', 'Sunday'],
        },
        { id: 'f-proof', type: 'image', label: 'Frame / Qualifier Screenshot (Optional)', required: false },
        { id: 'f-rules', type: 'toggle', label: 'I agree to follow all Nova Blaze tournament rules', required: true },
      ],
      responses: [
        {
          id: 'sub-demo-1',
          submittedAt: Date.now() - 1800_000,
          answers: {
            'f-handle': '@Dice',
            'f-mode': 'Ocho',
            'f-days': ['Friday', 'Saturday'],
            'f-rules': true,
          },
        },
        {
          id: 'sub-demo-2',
          submittedAt: Date.now() - 900_000,
          answers: {
            'f-handle': '@zuriah',
            'f-mode': 'Brawlbots',
            'f-days': ['Saturday', 'Sunday'],
            'f-rules': true,
          },
        },
      ],
    };
  }
  if (kind === 'team') {
    return {
      id: uid,
      title: 'Create a Team',
      description: 'Register your squad captain and teammates for team events.',
      submitLabel: 'Register Team',
      maxResponses: 16,
      isOpen: true,
      fields: [
        { id: 'f-tname', type: 'short_text', label: 'Team Name', placeholder: 'e.g. Nova Vanguard', required: true },
        { id: 'f-cap', type: 'short_text', label: 'Captain Plato Handle', placeholder: '@Captain', required: true },
        { id: 'f-m2', type: 'short_text', label: 'Teammate 2 Handle', placeholder: '@Player2', required: true },
        { id: 'f-m3', type: 'short_text', label: 'Teammate 3 Handle (Optional)', placeholder: '@Player3', required: false },
      ],
      responses: [],
    };
  }
  if (kind === 'staff') {
    return {
      id: uid,
      title: 'Staff Application',
      description: 'Apply to join the Nova Blaze moderation and events team.',
      submitLabel: 'Submit Application',
      maxResponses: 0,
      isOpen: true,
      fields: [
        { id: 'f-shandle', type: 'short_text', label: 'Plato Handle', placeholder: '@YourHandle', required: true },
        {
          id: 'f-srole',
          type: 'single_choice',
          label: 'Role Applying For',
          required: true,
          options: ['Volunteer', 'Moderator', 'Event Host'],
        },
        { id: 'f-srate', type: 'rating', label: 'Daily Activity Level (1-5)', required: true },
        { id: 'f-swhy', type: 'long_text', label: 'Why do you want to join Nova Blaze staff?', placeholder: 'Tell us briefly', required: true },
      ],
      responses: [],
    };
  }
  return {
    id: uid,
    title: 'Custom Form',
    description: 'Add your own questions and customize every detail.',
    submitLabel: 'Submit Form',
    maxResponses: 0,
    isOpen: true,
    fields: [
      { id: `f-${Date.now()}`, type: 'short_text', label: 'Plato Handle', placeholder: '@YourHandle', required: true },
    ],
    responses: [],
  };
}

function loadForms(): NovaForm[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NovaForm[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [createTemplateForm('tour'), createTemplateForm('team')];
}

function compressProof(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const s = maxDim / Math.max(width, height);
          width = Math.round(width * s);
          height = Math.round(height * s);
        }
        const c = document.createElement('canvas');
        c.width = width;
        c.height = height;
        const ctx = c.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(c.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function FormsPage({ onNavigate }: FormsPageProps) {
  const [forms, setForms] = useState<NovaForm[]>(() => loadForms());
  const [activeId, setActiveId] = useState<string>(() => loadForms()[0]?.id ?? '');
  const [tab, setTab] = useState<'fill' | 'builder' | 'responses'>('fill');

  // Fill state
  const [draft, setDraft] = useState<Record<string, AnswerValue>>({});
  const [fillError, setFillError] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);

  const [newFormOpen, setNewFormOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(forms));
    } catch {
      // ignore
    }
  }, [forms]);

  const activeForm = useMemo(
    () => forms.find((f) => f.id === activeId) ?? forms[0],
    [forms, activeId],
  );

  useEffect(() => {
    setDraft({});
    setFillError(null);
    setSubmittedOk(false);
  }, [activeId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2000);
  };

  const updateForm = (updater: (f: NovaForm) => NovaForm) => {
    if (!activeForm) return;
    setForms((prev) => prev.map((f) => (f.id === activeForm.id ? updater(f) : f)));
  };

  const isCapReached =
    activeForm &&
    activeForm.maxResponses > 0 &&
    activeForm.responses.length >= activeForm.maxResponses;
  const canAccept = Boolean(activeForm && activeForm.isOpen && !isCapReached);

  // Live fill progress percentage
  const fillProgress = useMemo(() => {
    if (!activeForm) return 0;
    const answerable = activeForm.fields.filter((f) => f.type !== 'section');
    if (answerable.length === 0) return 100;
    const answered = answerable.filter((f) => {
      const v = draft[f.id];
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === 'boolean') return v;
      if (typeof v === 'number') return v > 0;
      return typeof v === 'string' && v.trim().length > 0;
    }).length;
    return Math.round((answered / answerable.length) * 100);
  }, [activeForm, draft]);

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    if (!activeForm || !canAccept) return;

    for (const f of activeForm.fields) {
      if (f.type === 'section' || !f.required) continue;
      const v = draft[f.id];
      const empty =
        v === undefined ||
        (typeof v === 'string' && !v.trim()) ||
        (Array.isArray(v) && v.length === 0) ||
        (typeof v === 'boolean' && !v) ||
        (typeof v === 'number' && v <= 0);
      if (empty) {
        setFillError(`Please complete "${f.label}".`);
        return;
      }
    }

    const sub: FormSubmission = {
      id: `sub-${Date.now()}`,
      submittedAt: Date.now(),
      answers: { ...draft },
    };
    updateForm((f) => ({ ...f, responses: [sub, ...f.responses] }));
    setDraft({});
    setFillError(null);
    setSubmittedOk(true);
    showToast('Response submitted!');
  };

  // Builder actions
  const addField = (type: FieldType) => {
    const labelMap: Record<FieldType, string> = {
      short_text: 'New Short Answer',
      long_text: 'Additional Notes',
      single_choice: 'Choose One',
      multi_choice: 'Select All That Apply',
      number: 'Enter Number',
      rating: 'Rate Experience',
      toggle: 'Confirmation Agreement',
      image: 'Upload Screenshot Proof',
      section: 'New Section',
    };
    const field: FormField = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      label: labelMap[type],
      placeholder: type === 'short_text' || type === 'long_text' ? 'Type your answer' : undefined,
      required: type !== 'section' && type !== 'image',
      options:
        type === 'single_choice' || type === 'multi_choice'
          ? ['Option 1', 'Option 2', 'Option 3']
          : undefined,
    };
    updateForm((f) => ({ ...f, fields: [...f.fields, field] }));
    showToast(`Added ${labelMap[type]}`);
  };

  const updateField = (fieldId: string, patch: Partial<FormField>) => {
    updateForm((f) => ({
      ...f,
      fields: f.fields.map((item) => (item.id === fieldId ? { ...item, ...patch } : item)),
    }));
  };

  const moveField = (idx: number, dir: -1 | 1) => {
    updateForm((f) => {
      const target = idx + dir;
      if (target < 0 || target >= f.fields.length) return f;
      const copy = [...f.fields];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return { ...f, fields: copy };
    });
  };

  const duplicateField = (idx: number) => {
    updateForm((f) => {
      const orig = f.fields[idx];
      if (!orig) return f;
      const copy: FormField = {
        ...orig,
        id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        options: orig.options ? [...orig.options] : undefined,
      };
      const next = [...f.fields];
      next.splice(idx + 1, 0, copy);
      return { ...f, fields: next };
    });
  };

  const deleteField = (fieldId: string) => {
    updateForm((f) => ({
      ...f,
      fields: f.fields.filter((item) => item.id !== fieldId),
    }));
  };

  const extractFirstTextValues = (): string[] => {
    if (!activeForm) return [];
    const primaryField =
      activeForm.fields.find((f) => f.type === 'short_text') ??
      activeForm.fields.find((f) => f.type !== 'section' && f.type !== 'image');
    if (!primaryField) return [];
    return activeForm.responses
      .map((r) => String(r.answers[primaryField.id] ?? '').trim())
      .filter(Boolean);
  };

  const sendResponsesToTool = (target: '/bracket' | '/wheel') => {
    const names = extractFirstTextValues();
    if (names.length < 2) {
      showToast('Need at least 2 responses to send');
      return;
    }
    try {
      const key = target === '/bracket' ? 'nb_prefill_bracket_names' : 'nb_prefill_wheel_names';
      window.sessionStorage.setItem(key, names.join('\n'));
    } catch {
      // ignore
    }
    onNavigate(target);
  };

  const handleCopyResponses = async () => {
    if (!activeForm) return;
    const answerable = activeForm.fields.filter((f) => f.type !== 'section' && f.type !== 'image');
    const lines = [`${activeForm.title.toUpperCase()} (${activeForm.responses.length} RESPONSES)`];
    activeForm.responses.forEach((sub, idx) => {
      const summary = answerable
        .map((f) => {
          const v = sub.answers[f.id];
          if (v === undefined) return '';
          if (Array.isArray(v)) return v.join(', ');
          if (typeof v === 'boolean') return v ? 'Yes' : 'No';
          return String(v);
        })
        .filter(Boolean)
        .join(' | ');
      lines.push(`${idx + 1}) ${summary}`);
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
    showToast('Copied all responses!');
  };

  const handleExportCsv = () => {
    if (!activeForm) return;
    const cols = activeForm.fields.filter((f) => f.type !== 'section' && f.type !== 'image');
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const header = cols.map((c) => esc(c.label)).join(',');
    const rows = activeForm.responses.map((sub) =>
      cols
        .map((c) => {
          const v = sub.answers[c.id];
          if (Array.isArray(v)) return esc(v.join('; '));
          if (typeof v === 'boolean') return esc(v ? 'Yes' : 'No');
          return esc(String(v ?? ''));
        })
        .join(','),
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'nova-form'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CSV!');
  };

  if (!activeForm) return null;

  return (
    <div className="nova-tool-page">
      <div className="nova-tool-container">
        <div className="nova-tool-topbar">
          <button type="button" className="nova-tool-back" onClick={() => onNavigate('/arena')}>
            <ArrowLeftIcon size={15} />
            <span>Arena</span>
          </button>

          <button
            type="button"
            className="nova-chip-btn nova-chip-btn--white"
            onClick={() => setNewFormOpen(true)}
          >
            <PlusIcon size={14} />
            <span>New Form</span>
          </button>
        </div>

        <header className="nova-tool-hero">
          <h1 className="nova-tool-title">FORMS</h1>
          <p className="nova-tool-subtitle">
            Create tournament sign-ups, team registrations, and custom forms — and pipe responses straight into Bracket or Wheel.
          </p>
        </header>

        {/* Saved Form Tabs */}
        <div className="nova-sheet-tabs" role="tablist" aria-label="Saved forms">
          {forms.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={f.id === activeForm.id}
              className={`nova-sheet-tab${f.id === activeForm.id ? ' is-active' : ''}`}
              onClick={() => setActiveId(f.id)}
            >
              <span>{f.title}</span>
              <span className="nova-round-pill-badge">{f.responses.length}</span>
            </button>
          ))}
        </div>

        {/* 3 Mode Switcher */}
        <div className="nova-seg-tabs" role="tablist" aria-label="Form workspace">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fill'}
            className={`nova-seg-tab${tab === 'fill' ? ' is-active' : ''}`}
            onClick={() => setTab('fill')}
          >
            Fill Form
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'builder'}
            className={`nova-seg-tab${tab === 'builder' ? ' is-active' : ''}`}
            onClick={() => setTab('builder')}
          >
            Builder
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'responses'}
            className={`nova-seg-tab${tab === 'responses' ? ' is-active' : ''}`}
            onClick={() => setTab('responses')}
          >
            Responses ({activeForm.responses.length})
          </button>
        </div>

        {/* =====================================================
            TAB 1: FILL FORM
            ===================================================== */}
        {tab === 'fill' && (
          <section aria-label="Fill form">
            <div className="nova-form-banner">
              <div className="nova-form-banner-top">
                <span className={`nova-form-status-pill${!canAccept ? ' is-closed' : ''}`}>
                  {canAccept ? 'OPEN' : isCapReached ? 'SLOTS FULL' : 'CLOSED'}
                </span>
                {activeForm.maxResponses > 0 && (
                  <span className="nova-form-slot-count">
                    {activeForm.responses.length} / {activeForm.maxResponses} SLOTS
                  </span>
                )}
              </div>
              <h2 className="nova-form-title-h2">{activeForm.title}</h2>
              {activeForm.description && <p className="nova-form-desc-p">{activeForm.description}</p>}
              {canAccept && !submittedOk && (
                <div className="nova-form-progress" aria-label={`Completion ${fillProgress}%`}>
                  <div className="nova-form-progress-fill" style={{ width: `${fillProgress}%` }} />
                </div>
              )}
            </div>

            {submittedOk ? (
              <div className="nova-white-panel" style={{ textAlign: 'center', padding: '28px 18px' }}>
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '999px',
                    background: '#0b144a',
                    color: '#6dfbfd',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '12px',
                  }}
                >
                  <CheckIcon size={24} />
                </div>
                <h3 className="nova-form-title-h2">Response Recorded</h3>
                <p className="nova-form-desc-p" style={{ marginBottom: '18px' }}>
                  Your submission for {activeForm.title} has been saved.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    className="nova-primary-pill nova-primary-pill--navy"
                    onClick={() => setSubmittedOk(false)}
                  >
                    Submit Another Response
                  </button>
                  <button
                    type="button"
                    className="nova-primary-pill"
                    style={{ background: '#eef2ff', boxShadow: 'none' }}
                    onClick={() => setTab('responses')}
                  >
                    View Responses
                  </button>
                </div>
              </div>
            ) : !canAccept ? (
              <div className="nova-glass-panel" style={{ textAlign: 'center', padding: '26px 18px' }}>
                <h3 className="nova-bracket-tour-name" style={{ marginBottom: '8px' }}>
                  {isCapReached ? 'ALL SLOTS FILLED' : 'FORM IS CLOSED'}
                </h3>
                <p className="nova-bracket-tour-sub" style={{ marginBottom: '16px' }}>
                  Switch to Builder to reopen or raise the response limit.
                </p>
                <button
                  type="button"
                  className="nova-primary-pill"
                  onClick={() => setTab('builder')}
                >
                  Open Builder
                </button>
              </div>
            ) : (
              <form className="nova-q-stack" onSubmit={handleSubmitForm} noValidate>
                {activeForm.fields.map((field) => {
                  if (field.type === 'section') {
                    return (
                      <div key={field.id} className="nova-q-card nova-q-card--section">
                        <h3 className="nova-bracket-tour-name" style={{ fontSize: '0.94rem' }}>
                          {field.label}
                        </h3>
                      </div>
                    );
                  }

                  const val = draft[field.id];
                  return (
                    <div key={field.id} className="nova-q-card">
                      <div className="nova-q-head">
                        <h3 className="nova-q-label">{field.label}</h3>
                        {field.required && <span className="nova-q-req">Required</span>}
                      </div>

                      {field.type === 'short_text' && (
                        <input
                          type="text"
                          className="nova-input nova-input--light"
                          value={String(val ?? '')}
                          onChange={(e) => setDraft((d) => ({ ...d, [field.id]: e.target.value }))}
                          placeholder={field.placeholder || 'Type your answer'}
                        />
                      )}

                      {field.type === 'long_text' && (
                        <textarea
                          className="nova-textarea nova-textarea--light"
                          style={{ minHeight: '92px' }}
                          value={String(val ?? '')}
                          onChange={(e) => setDraft((d) => ({ ...d, [field.id]: e.target.value }))}
                          placeholder={field.placeholder || 'Type your answer'}
                        />
                      )}

                      {field.type === 'number' && (
                        <input
                          type="number"
                          className="nova-input nova-input--light"
                          value={String(val ?? '')}
                          onChange={(e) => setDraft((d) => ({ ...d, [field.id]: e.target.value }))}
                          placeholder="0"
                        />
                      )}

                      {field.type === 'single_choice' && (
                        <div className="nova-choice-list">
                          {(field.options ?? []).map((opt) => {
                            const selected = val === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`nova-choice-btn${selected ? ' is-selected' : ''}`}
                                onClick={() => setDraft((d) => ({ ...d, [field.id]: opt }))}
                              >
                                <span>{opt}</span>
                                <span className="nova-choice-indicator">
                                  {selected && <CheckIcon size={12} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {field.type === 'multi_choice' && (
                        <div className="nova-choice-list">
                          {(field.options ?? []).map((opt) => {
                            const list = Array.isArray(val) ? val : [];
                            const selected = list.includes(opt);
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`nova-choice-btn is-multi${selected ? ' is-selected' : ''}`}
                                onClick={() => {
                                  const next = selected
                                    ? list.filter((x) => x !== opt)
                                    : [...list, opt];
                                  setDraft((d) => ({ ...d, [field.id]: next }));
                                }}
                              >
                                <span>{opt}</span>
                                <span className="nova-choice-indicator">
                                  {selected && <CheckIcon size={12} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {field.type === 'rating' && (
                        <div className="nova-rating-row">
                          {[1, 2, 3, 4, 5].map((n) => {
                            const active = Number(val ?? 0) >= n;
                            return (
                              <button
                                key={n}
                                type="button"
                                className={`nova-rating-btn${active ? ' is-on' : ''}`}
                                aria-label={`Rate ${n} out of 5`}
                                onClick={() => setDraft((d) => ({ ...d, [field.id]: n }))}
                              >
                                <StarIcon size={19} filled={active} />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {field.type === 'toggle' && (
                        <button
                          type="button"
                          className={`nova-choice-btn is-multi${val === true ? ' is-selected' : ''}`}
                          onClick={() => setDraft((d) => ({ ...d, [field.id]: !d[field.id] }))}
                        >
                          <span>{val === true ? 'Yes, confirmed' : 'Tap to confirm'}</span>
                          <span className="nova-choice-indicator">
                            {val === true && <CheckIcon size={12} />}
                          </span>
                        </button>
                      )}

                      {field.type === 'image' && (
                        <div>
                          <label
                            htmlFor={`proof-${field.id}`}
                            className={`nova-upload-zone${val ? ' has-img' : ''}`}
                            style={{ minHeight: '140px', marginBottom: 0 }}
                          >
                            {typeof val === 'string' && val ? (
                              <>
                                <img src={val} alt="Uploaded proof" className="nova-upload-preview" />
                                <span className="nova-upload-change-pill">Change Image</span>
                              </>
                            ) : (
                              <>
                                <span className="nova-upload-icon-box" style={{ width: '42px', height: '42px' }}>
                                  <UploadImageIcon size={20} />
                                </span>
                                <span className="nova-upload-title">TAP TO UPLOAD SCREENSHOT</span>
                              </>
                            )}
                          </label>
                          <input
                            id={`proof-${field.id}`}
                            type="file"
                            accept="image/*"
                            className="nova-sr-only"
                            onChange={async (ev: ChangeEvent<HTMLInputElement>) => {
                              const file = ev.target.files?.[0];
                              if (!file) return;
                              try {
                                const url = await compressProof(file);
                                setDraft((d) => ({ ...d, [field.id]: url }));
                              } catch {
                                showToast('Could not read image');
                              }
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}

                {fillError && <p className="nova-form-error">{fillError}</p>}

                <button type="submit" className="nova-primary-pill">
                  <span>{activeForm.submitLabel || 'Submit Form'}</span>
                  <ArrowRightIcon size={16} />
                </button>
              </form>
            )}
          </section>
        )}

        {/* =====================================================
            TAB 2: FORM BUILDER (CUSTOMIZE EVERYTHING)
            ===================================================== */}
        {tab === 'builder' && (
          <section aria-label="Form builder">
            <div className="nova-glass-panel" style={{ marginBottom: '14px' }}>
              <div className="nova-field">
                <label className="nova-field-label">Form Title</label>
                <input
                  type="text"
                  className="nova-input"
                  value={activeForm.title}
                  onChange={(e) => updateForm((f) => ({ ...f, title: e.target.value }))}
                  maxLength={48}
                />
              </div>

              <div className="nova-field">
                <label className="nova-field-label">Description</label>
                <input
                  type="text"
                  className="nova-input"
                  value={activeForm.description}
                  onChange={(e) => updateForm((f) => ({ ...f, description: e.target.value }))}
                  maxLength={120}
                />
              </div>

              <div className="nova-toggle-row">
                <div className="nova-field" style={{ marginBottom: 0 }}>
                  <label className="nova-field-label">Button Label</label>
                  <input
                    type="text"
                    className="nova-input"
                    value={activeForm.submitLabel}
                    onChange={(e) => updateForm((f) => ({ ...f, submitLabel: e.target.value }))}
                    maxLength={26}
                  />
                </div>
                <div className="nova-field" style={{ marginBottom: 0 }}>
                  <label className="nova-field-label">Max Slots (0 = ∞)</label>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    className="nova-input"
                    value={activeForm.maxResponses}
                    onChange={(e) =>
                      updateForm((f) => ({
                        ...f,
                        maxResponses: Math.max(0, Number.parseInt(e.target.value || '0', 10) || 0),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="nova-toggle-row" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className={`nova-toggle-pill${activeForm.isOpen ? ' is-on' : ''}`}
                  onClick={() => updateForm((f) => ({ ...f, isOpen: !f.isOpen }))}
                >
                  <span>Accepting Responses</span>
                  <span className="nova-toggle-dot">{activeForm.isOpen && <CheckIcon size={12} />}</span>
                </button>

                {forms.length > 1 && (
                  <button
                    type="button"
                    className="nova-toggle-pill"
                    onClick={() => {
                      const next = forms.filter((f) => f.id !== activeForm.id);
                      setForms(next);
                      setActiveId(next[0].id);
                      showToast('Deleted form');
                    }}
                  >
                    <span>Delete Form</span>
                    <TrashIcon size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Editable Fields */}
            <div className="nova-q-stack">
              {activeForm.fields.map((field, idx) => (
                <div key={field.id} className="nova-q-card">
                  <div className="nova-field" style={{ marginBottom: '10px' }}>
                    <label className="nova-field-label nova-field-label--dark">
                      Question {idx + 1}
                    </label>
                    <input
                      type="text"
                      className="nova-input nova-input--light"
                      value={field.label}
                      onChange={(e) => updateField(field.id, { label: e.target.value })}
                    />
                  </div>

                  {(field.type === 'single_choice' || field.type === 'multi_choice') && (
                    <div style={{ marginBottom: '8px' }}>
                      {(field.options ?? []).map((opt, oIdx) => (
                        <div className="nova-opt-edit-row" key={oIdx}>
                          <input
                            type="text"
                            className="nova-input nova-input--light"
                            style={{ padding: '7px 10px', fontSize: '0.84rem' }}
                            value={opt}
                            onChange={(e) => {
                              const nextOpts = [...(field.options ?? [])];
                              nextOpts[oIdx] = e.target.value;
                              updateField(field.id, { options: nextOpts });
                            }}
                          />
                          {(field.options?.length ?? 0) > 1 && (
                            <button
                              type="button"
                              className="nova-builder-icon-btn"
                              aria-label="Remove option"
                              onClick={() =>
                                updateField(field.id, {
                                  options: (field.options ?? []).filter((_, i) => i !== oIdx),
                                })
                              }
                            >
                              <CloseIcon size={12} />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        className="nova-chip-btn"
                        style={{ background: '#eef2ff', color: '#0b144a', border: 'none' }}
                        onClick={() =>
                          updateField(field.id, {
                            options: [
                              ...(field.options ?? []),
                              `Option ${(field.options?.length ?? 0) + 1}`,
                            ],
                          })
                        }
                      >
                        <PlusIcon size={13} />
                        <span>Add Option</span>
                      </button>
                    </div>
                  )}

                  <div className="nova-builder-card-tools">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="nova-builder-type-tag">
                        {FIELD_TYPES.find((t) => t.type === field.type)?.label}
                      </span>
                      {field.type !== 'section' && (
                        <button
                          type="button"
                          className="nova-chip-btn"
                          style={{
                            background: field.required ? '#0b144a' : '#eef2ff',
                            color: field.required ? '#6dfbfd' : '#0b144a',
                            border: 'none',
                            padding: '4px 10px',
                          }}
                          onClick={() => updateField(field.id, { required: !field.required })}
                        >
                          {field.required ? 'Required' : 'Optional'}
                        </button>
                      )}
                    </div>

                    <div className="nova-builder-icon-group">
                      <button
                        type="button"
                        className="nova-builder-icon-btn"
                        aria-label="Move up"
                        disabled={idx === 0}
                        onClick={() => moveField(idx, -1)}
                      >
                        <ChevronUpIcon size={14} />
                      </button>
                      <button
                        type="button"
                        className="nova-builder-icon-btn"
                        aria-label="Move down"
                        disabled={idx === activeForm.fields.length - 1}
                        onClick={() => moveField(idx, 1)}
                      >
                        <ChevronDownIcon size={14} />
                      </button>
                      <button
                        type="button"
                        className="nova-builder-icon-btn"
                        aria-label="Duplicate field"
                        onClick={() => duplicateField(idx)}
                      >
                        <DuplicateIcon size={13} />
                      </button>
                      <button
                        type="button"
                        className="nova-builder-icon-btn"
                        aria-label="Delete field"
                        onClick={() => deleteField(field.id)}
                      >
                        <TrashIcon size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Question Palette */}
            <div className="nova-glass-panel" style={{ marginTop: '14px' }}>
              <span className="nova-field-label">Add Field</span>
              <div className="nova-builder-palette">
                {FIELD_TYPES.map((ft) => (
                  <button
                    key={ft.type}
                    type="button"
                    className="nova-chip-btn nova-chip-btn--white"
                    onClick={() => addField(ft.type)}
                  >
                    <PlusIcon size={13} />
                    <span>{ft.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            TAB 3: RESPONSES + DIRECT ARENA INTEGRATIONS
            ===================================================== */}
        {tab === 'responses' && (
          <section aria-label="Form responses">
            <div className="nova-glass-panel" style={{ marginBottom: '14px' }}>
              <div className="nova-wheel-history-head" style={{ marginBottom: '12px' }}>
                <span className="nova-field-label">
                  {activeForm.responses.length} Responses
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="nova-chip-btn nova-chip-btn--white"
                    disabled={activeForm.responses.length === 0}
                    onClick={() => void handleCopyResponses()}
                  >
                    <CopyIcon size={13} />
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    className="nova-chip-btn"
                    disabled={activeForm.responses.length === 0}
                    onClick={handleExportCsv}
                  >
                    <DownloadIcon size={13} />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {/* Direct Arena Pipeline Buttons — Better than Google Forms! */}
              <div className="nova-resp-actions-grid" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className="nova-primary-pill"
                  style={{ minHeight: '42px', fontSize: '0.82rem' }}
                  disabled={activeForm.responses.length < 2}
                  onClick={() => sendResponsesToTool('/bracket')}
                >
                  <span>Send to Bracket</span>
                  <ArrowRightIcon size={14} />
                </button>
                <button
                  type="button"
                  className="nova-secondary-pill"
                  style={{ minHeight: '42px', fontSize: '0.82rem' }}
                  disabled={activeForm.responses.length < 2}
                  onClick={() => sendResponsesToTool('/wheel')}
                >
                  <span>Send to Wheel</span>
                  <ArrowRightIcon size={14} />
                </button>
              </div>
            </div>

            {/* Choice Summary Breakdown */}
            {activeForm.responses.length > 0 &&
              activeForm.fields
                .filter((f) => f.type === 'single_choice' || f.type === 'multi_choice')
                .map((f) => {
                  const counts = (f.options ?? []).map((opt) => {
                    const c = activeForm.responses.filter((r) => {
                      const v = r.answers[f.id];
                      return Array.isArray(v) ? v.includes(opt) : v === opt;
                    }).length;
                    return { opt, count: c };
                  });
                  return (
                    <div key={f.id} className="nova-white-panel" style={{ marginBottom: '12px' }}>
                      <h3 className="nova-q-label" style={{ marginBottom: '10px' }}>
                        {f.label}
                      </h3>
                      {counts.map(({ opt, count }) => {
                        const pct = Math.round((count / activeForm.responses.length) * 100);
                        return (
                          <div className="nova-summary-bar-row" key={opt}>
                            <div className="nova-summary-bar-head">
                              <span>{opt}</span>
                              <span style={{ fontFamily: 'var(--font-number)' }}>
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="nova-rank-bar">
                              <div className="nova-rank-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}

            {/* Individual Response Cards */}
            {activeForm.responses.length === 0 ? (
              <div className="nova-glass-panel" style={{ textAlign: 'center', padding: '26px 16px' }}>
                <p className="nova-bracket-tour-sub" style={{ marginBottom: '14px' }}>
                  No submissions yet. Switch to Fill Form to submit the first entry.
                </p>
                <button type="button" className="nova-primary-pill" onClick={() => setTab('fill')}>
                  Go to Form
                </button>
              </div>
            ) : (
              <div className="nova-q-stack">
                {activeForm.responses.map((sub, idx) => (
                  <article className="nova-resp-card" key={sub.id}>
                    <div className="nova-resp-head">
                      <span className="nova-list-row-badge">
                        ENTRY {String(activeForm.responses.length - idx).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        className="nova-builder-icon-btn"
                        aria-label="Delete response"
                        onClick={() =>
                          updateForm((f) => ({
                            ...f,
                            responses: f.responses.filter((r) => r.id !== sub.id),
                          }))
                        }
                      >
                        <TrashIcon size={13} />
                      </button>
                    </div>

                    {activeForm.fields
                      .filter((f) => f.type !== 'section')
                      .map((f) => {
                        const v = sub.answers[f.id];
                        if (v === undefined || v === '') return null;
                        return (
                          <div className="nova-resp-row" key={f.id}>
                            <span className="nova-resp-q">{f.label}</span>
                            {f.type === 'image' && typeof v === 'string' ? (
                              <img src={v} alt={f.label} className="nova-resp-proof-img" />
                            ) : (
                              <span className="nova-resp-a">
                                {Array.isArray(v)
                                  ? v.join(', ')
                                  : typeof v === 'boolean'
                                    ? v
                                      ? 'Yes'
                                      : 'No'
                                    : f.type === 'rating'
                                      ? `${v} / 5`
                                      : String(v)}
                              </span>
                            )}
                          </div>
                        );
                      })}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* New Form Template Sheet */}
      {newFormOpen &&
        createPortal(
          <div className="nova-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setNewFormOpen(false)}>
            <div className="nova-sheet" onClick={(e) => e.stopPropagation()}>
              <h3 className="nova-bracket-tour-name" style={{ marginBottom: '12px' }}>
                CREATE NEW FORM
              </h3>
              <div className="nova-format-grid">
                {(
                  [
                    { k: 'tour', t: 'Tournament Reg', d: 'Handle, game, days, proof, rules' },
                    { k: 'team', t: 'Create Team', d: 'Team name, captain, teammates' },
                    { k: 'staff', t: 'Staff Apply', d: 'Role, activity rating, pitch' },
                    { k: 'blank', t: 'Blank Form', d: 'Build from scratch with 9 field types' },
                  ] as const
                ).map((item, i) => (
                  <button
                    key={item.k}
                    type="button"
                    className={`nova-format-card${i === 0 ? ' is-active' : ''}`}
                    onClick={() => {
                      const created = createTemplateForm(item.k);
                      setForms((prev) => [...prev, created]);
                      setActiveId(created.id);
                      setTab('builder');
                      setNewFormOpen(false);
                      showToast(`Created "${created.title}"`);
                    }}
                  >
                    <span className="nova-format-name">{item.t}</span>
                    <span className="nova-format-desc">{item.d}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="nova-secondary-pill"
                style={{ width: '100%' }}
                onClick={() => setNewFormOpen(false)}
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
