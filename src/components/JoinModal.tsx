import { FormEvent, useEffect, useState } from 'react';
import { X, CheckCircle2, Sprout } from 'lucide-react';
import {
  RIT_DEPARTMENTS,
  SITE_META,
  TRACK_OPTIONS,
  YEAR_OPTIONS,
} from '../data/ubaData';
import { JoinFormInput, validateJoinForm } from '../utils/ubaLogic';

interface JoinModalProps {
  isOpen: boolean;
  triggerLabel?: string;
  onClose: () => void;
}

const INITIAL_FORM: JoinFormInput = {
  name: '',
  department: RIT_DEPARTMENTS[0],
  year: YEAR_OPTIONS[0],
  track: TRACK_OPTIONS[0],
  contact: '',
  note: '',
};

/**
 * Join form modal — strictly demo: validates fields, displays a warm
 * success message, and stores NOTHING in localStorage or memory history.
 */
export function JoinModal({ isOpen, triggerLabel, onClose }: JoinModalProps) {
  const [form, setForm] = useState<JoinFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof JoinFormInput, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleClose = () => {
    setSubmitted(false);
    setErrors({});
    setForm(INITIAL_FORM);
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateJoinForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setForm(INITIAL_FORM);
    setSubmitted(true);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#241C16]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="animate-soft-fade-up relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#4B3321]/18 bg-[#F6F1E6] p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            {triggerLabel && (
              <p className="text-xs font-medium text-[#2E5639]">
                {triggerLabel}
              </p>
            )}
            <h3
              id="join-modal-title"
              className="font-display mt-1 text-2xl font-bold text-[#1E3B27] sm:text-3xl"
            >
              Join UBA Club
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close join form"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#4B3321] transition-colors hover:bg-[#EDE5D4] focus-visible:outline-2 focus-visible:outline-[#2E5639]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 rounded-2xl border border-[#2E5639]/25 bg-[#DCE5D5]/55 p-6 text-center">
            <CheckCircle2
              className="mx-auto h-11 w-11 text-[#2E5639]"
              aria-hidden="true"
            />
            <h4 className="font-display mt-3 text-xl font-bold text-[#1E3B27]">
              {SITE_META.joinSuccessTitle}
            </h4>
            <p className="mt-2.5 text-sm leading-relaxed text-[#241C16]/85">
              {SITE_META.joinSuccessBody}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2E5639] px-7 py-2.5 text-sm font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E3B27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5639]"
            >
              Back to page
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-[#62564B]">
              <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-[#4F7D52]" aria-hidden="true" />
              <span>
                Demo form only: submitting shows a confirmation message and stores nothing.
              </span>
            </p>

            <div>
              <label
                htmlFor="join-name"
                className="block text-sm font-medium text-[#241C16]"
              >
                Your name *
              </label>
              <input
                id="join-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Placeholder or sample name"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#241C16] placeholder:text-[#62564B]/60 focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-[#7A271A]" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="join-dept"
                  className="block text-sm font-medium text-[#241C16]"
                >
                  Department *
                </label>
                <select
                  id="join-dept"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3 py-2.5 text-sm text-[#241C16] focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
                >
                  {RIT_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <p className="mt-1 text-xs font-medium text-[#7A271A]" role="alert">
                    {errors.department}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="join-year"
                  className="block text-sm font-medium text-[#241C16]"
                >
                  Year of study
                </label>
                <select
                  id="join-year"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3 py-2.5 text-sm text-[#241C16] focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
                >
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="join-track"
                className="block text-sm font-medium text-[#241C16]"
              >
                Track you want to try
              </label>
              <select
                id="join-track"
                value={form.track}
                onChange={(e) => setForm({ ...form, track: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3 py-2.5 text-sm text-[#241C16] focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
              >
                {TRACK_OPTIONS.map((track) => (
                  <option key={track} value={track}>
                    {track}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="join-contact"
                className="block text-sm font-medium text-[#241C16]"
              >
                Email or WhatsApp number *
              </label>
              <input
                id="join-contact"
                type="text"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="name@ritchennai.edu.in or +91 XXXXX XXXXX"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#241C16] placeholder:text-[#62564B]/60 focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
              />
              {errors.contact && (
                <p className="mt-1 text-xs font-medium text-[#7A271A]" role="alert">
                  {errors.contact}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="join-note"
                className="block text-sm font-medium text-[#241C16]"
              >
                Anything you would like to share (optional)
              </label>
              <textarea
                id="join-note"
                rows={2}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Questions, skills, or when you are free on Saturdays"
                className="mt-1.5 w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#241C16] placeholder:text-[#62564B]/60 focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
              />
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#4B3321]/24 px-6 py-2.5 text-sm font-medium text-[#4B3321] transition-colors hover:bg-[#EDE5D4] focus-visible:outline-2 focus-visible:outline-[#2E5639]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2E5639] px-7 py-2.5 text-sm font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E3B27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5639]"
              >
                Submit interest
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
