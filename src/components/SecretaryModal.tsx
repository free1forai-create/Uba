import { FormEvent, useEffect, useState } from 'react';
import { X, ExternalLink, Copy, Check, MessageSquare } from 'lucide-react';
import { RIT_DEPARTMENTS, SECRETARY_WHATSAPP_NUMBER } from '../data/ubaData';
import { buildWhatsAppUrl } from '../utils/ubaLogic';

interface SecretaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SecretaryModal({ isOpen, onClose }: SecretaryModalProps) {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState(RIT_DEPARTMENTS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [readyUrl, setReadyUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleClose = () => {
    setError('');
    setReadyUrl(null);
    setCopied(false);
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please write your view, idea, or need before sending.');
      return;
    }
    setError('');
    const url = buildWhatsAppUrl(
      SECRETARY_WHATSAPP_NUMBER,
      name,
      department,
      message
    );
    setReadyUrl(url);
  };

  const handleCopy = async () => {
    if (!readyUrl) return;
    try {
      await navigator.clipboard.writeText(readyUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#241C16]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="secretary-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="animate-soft-fade-up relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#4B3321]/18 bg-[#F6F1E6] p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6A4D35]">
              Direct WhatsApp handoff
            </p>
            <h3
              id="secretary-modal-title"
              className="font-display mt-1 text-2xl font-bold text-[#1E3B27] sm:text-3xl"
            >
              Talk to Secretary
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Talk to Secretary"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[#4B3321] transition-colors hover:bg-[#EDE5D4] focus-visible:outline-2 focus-visible:outline-[#2E5639]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#62564B]">
          Share your views, campus suggestions, or village needs. Sending prepares a pre-filled WhatsApp link to the chapter secretary.
        </p>

        {!readyUrl ? (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sec-name"
                  className="block text-sm font-medium text-[#241C16]"
                >
                  Your name (optional)
                </label>
                <input
                  id="sec-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Optional"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#241C16] placeholder:text-[#62564B]/60 focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="sec-dept"
                  className="block text-sm font-medium text-[#241C16]"
                >
                  Department
                </label>
                <select
                  id="sec-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3 py-2.5 text-sm text-[#241C16] focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
                >
                  {RIT_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="sec-message"
                className="block text-sm font-medium text-[#241C16]"
              >
                Views and needs *
              </label>
              <textarea
                id="sec-message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Write a village need, idea for a drive, or question for the secretary..."
                className="mt-1.5 w-full rounded-xl border border-[#4B3321]/22 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#241C16] placeholder:text-[#62564B]/60 focus:border-[#2E5639] focus:outline-none focus:ring-2 focus:ring-[#2E5639]/25"
              />
              {error && (
                <p className="mt-1 text-xs font-medium text-[#7A271A]" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#4B3321]/14 bg-[#EDE5D4]/65 px-3.5 py-2.5 text-xs text-[#62564B]">
              Demo number placeholder: <span className="font-semibold text-[#4B3321]">{SECRETARY_WHATSAPP_NUMBER}</span> (editable in <span className="font-mono">src/data/ubaData.ts</span>).
            </div>

            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#4B3321]/24 px-6 py-2.5 text-sm font-medium text-[#4B3321] transition-colors hover:bg-[#EDE5D4]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#2E5639] px-7 py-2.5 text-sm font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E3B27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5639]"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Send
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#2E5639]/25 bg-[#DCE5D5]/55 p-5">
              <p className="text-sm font-semibold text-[#1E3B27]">
                Your WhatsApp message is ready
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B3321]">
                Tap below to open WhatsApp with your encoded message. (Replace <span className="font-semibold">{SECRETARY_WHATSAPP_NUMBER}</span> in the data file with the real number before going live.)
              </p>
              <p className="mt-3 break-all rounded-lg border border-[#4B3321]/14 bg-[#FBF8F1] px-3 py-2 font-mono text-[11px] text-[#62564B]">
                {readyUrl}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={readyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#2E5639] px-6 py-2.5 text-sm font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E3B27]"
              >
                Open in WhatsApp
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#4B3321]/26 px-5 py-2.5 text-sm font-medium text-[#4B3321] transition-colors hover:bg-[#EDE5D4]"
              >
                {copied ? <Check className="h-4 w-4 text-[#2E5639]" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReadyUrl(null)}
              className="text-xs font-medium text-[#4B3321] underline underline-offset-4 hover:text-[#1E3B27]"
            >
              Edit message
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
