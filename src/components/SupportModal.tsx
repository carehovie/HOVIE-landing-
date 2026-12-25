import { type ChangeEvent, type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, ImagePlus, LifeBuoy, Mail, Send, Trash2, X } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';

const SUPPORT_EMAIL = 'care.hovie@gmail.com';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ISSUE_TYPES = [
  'APK Download / Install',
  'Playback / Streaming',
  'Subtitles / Audio',
  'App Crash / Bug',
  'Movie / Show Request',
  'Other',
] as const;

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
}

interface FormErrors {
  email?: string;
  issueType?: string;
  message?: string;
  attachment?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildMailtoHref(subject: string, body: string): string {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function triggerMailClient(href: string) {
  const link = document.createElement('a');
  link.href = href;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function logSupportFeedback(email: string, issueType: string, message: string, attachmentName?: string) {
  const id = `sup_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`;
  const formattedMessage = `[${issueType}] ${message}${attachmentName ? ` (Screenshot: ${attachmentName})` : ''}`.slice(
    0,
    1000
  );
  try {
    await setDoc(doc(db, 'feedback', id), {
      id,
      email: email.slice(0, 256),
      message: formattedMessage,
      createdAt: new Date().toISOString().slice(0, 64),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, `feedback/${id}`);
    } catch {
      // Structured error logged without blocking the email app handoff
    }
  }
}

export function SupportModal({ open, onClose, onNotify }: SupportModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emailId = useId();
  const issueTypeId = useId();
  const messageId = useId();
  const fileId = useId();

  const [email, setEmail] = useState('');
  const [issueType, setIssueType] = useState<string>(ISSUE_TYPES[0]);
  const [message, setMessage] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedPayload, setSubmittedPayload] = useState<{
    subject: string;
    body: string;
    mailtoHref: string;
    attachmentName?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const clearAttachment = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setAttachmentFile(null);
    setErrors((prev) => ({ ...prev, attachment: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'Please choose a PNG, JPG, WEBP, or GIF image.',
      }));
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'Screenshot must be 5 MB or smaller.',
      }));
      e.target.value = '';
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setAttachmentFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, attachment: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const nextErrors: FormErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address so we can reply.';
    } else if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 256) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!issueType) {
      nextErrors.issueType = 'Please select an issue type.';
    }

    if (trimmedMessage.length < 5) {
      nextErrors.message = 'Please describe your issue in at least 5 characters.';
    } else if (trimmedMessage.length > 800) {
      nextErrors.message = 'Please keep your description under 800 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const subject = `[HOVIE Support] ${issueType}`;
    const bodyLines = [
      `Reply-To Email: ${trimmedEmail}`,
      `Issue Type: ${issueType}`,
      '',
      'Description:',
      trimmedMessage,
      ...(attachmentFile
        ? [
            '',
            `Selected Screenshot: ${attachmentFile.name} (${formatFileSize(attachmentFile.size)})`,
            'Note: Please attach this screenshot file to your email before sending.',
          ]
        : []),
    ];
    const body = bodyLines.join('\n');
    const mailtoHref = buildMailtoHref(subject, body);

    void logSupportFeedback(trimmedEmail, issueType, trimmedMessage, attachmentFile?.name);
    triggerMailClient(mailtoHref);

    setSubmittedPayload({
      subject,
      body,
      mailtoHref,
      attachmentName: attachmentFile?.name,
    });
    setCopied(false);
    onNotify(`Opening email draft to ${SUPPORT_EMAIL}`);
  };

  const handleCopyDetails = async () => {
    if (!submittedPayload) return;
    const text = `To: ${SUPPORT_EMAIL}\nSubject: ${submittedPayload.subject}\n\n${submittedPayload.body}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('Support details copied to clipboard');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      onNotify('Unable to copy automatically — please use Open Email App');
    }
  };

  const handleReset = () => {
    setSubmittedPayload(null);
    setCopied(false);
    setMessage('');
    clearAttachment();
    setErrors({});
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
      className={`smooth-modal fixed inset-0 z-[106] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md ${
        open ? 'is-open' : ''
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0a0f] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.92)] sm:p-6">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close support dialog"
          className="absolute right-3.5 top-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#E50914]"
        >
          <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111116]">
            <LifeBuoy className="h-5 w-5 text-[#E50914]" strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3
              id="support-modal-title"
              className="text-lg font-extrabold leading-tight tracking-[-0.02em] text-[#F5F5F7]"
            >
              Support Request
            </h3>
            <p className="mt-0.5 truncate text-xs font-medium text-[#A1A1AA]">
              Sends to <span className="text-[#F5F5F7]">{SUPPORT_EMAIL}</span>
            </p>
          </div>
        </div>

        {submittedPayload ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-white/10 bg-[#111116] p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E50914]/20 text-[#E50914]">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.8} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#F5F5F7]">Email draft prepared</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                    Your mail app should now open a pre-filled message to{' '}
                    <span className="font-semibold text-[#F5F5F7]">{SUPPORT_EMAIL}</span>.
                  </p>
                </div>
              </div>

              {submittedPayload.attachmentName && (
                <div className="mt-3 border-t border-white/10 pt-3 text-xs leading-relaxed text-[#D4D4D8]">
                  Remember to attach{' '}
                  <span className="font-semibold text-[#F5F5F7]">{submittedPayload.attachmentName}</span> in your email
                  compose window before clicking Send.
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <a
                href={submittedPayload.mailtoHref}
                className="btn-crimson h-11 w-full text-sm whitespace-nowrap"
              >
                <Mail className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                <span>Open Email App</span>
              </a>

              <button
                type="button"
                onClick={handleCopyDetails}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-[#111116] px-5 text-sm font-semibold text-[#F5F5F7] transition hover:border-white/30 hover:bg-white/10 whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#E50914]" strokeWidth={2.5} aria-hidden="true" />
                    <span>Copied Details</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                    <span>Copy Request Details</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-1 text-center text-xs font-medium text-[#A1A1AA] transition hover:text-[#F5F5F7]"
            >
              Send another request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor={emailId} className="mb-1.5 block text-xs font-semibold text-[#D4D4D8]">
                Your Email
              </label>
              <input
                id={emailId}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="you@example.com"
                maxLength={256}
                aria-invalid={Boolean(errors.email)}
                className="h-11 w-full rounded-xl border border-white/12 bg-[#111116] px-3.5 text-sm text-[#F5F5F7] placeholder:text-[#71717A] transition focus:border-[#E50914] focus:outline-none"
              />
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#ff6b74]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={issueTypeId} className="mb-1.5 block text-xs font-semibold text-[#D4D4D8]">
                Issue Type
              </label>
              <div className="relative">
                <select
                  id={issueTypeId}
                  value={issueType}
                  onChange={(e) => {
                    setIssueType(e.target.value);
                    if (errors.issueType) setErrors((prev) => ({ ...prev, issueType: undefined }));
                  }}
                  aria-invalid={Boolean(errors.issueType)}
                  className="h-11 w-full appearance-none rounded-xl border border-white/12 bg-[#111116] pr-10 pl-3.5 text-sm text-[#F5F5F7] transition focus:border-[#E50914] focus:outline-none"
                >
                  {ISSUE_TYPES.map((type) => (
                    <option key={type} value={type} className="bg-[#0a0a0f] text-[#F5F5F7]">
                      {type}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </div>
              {errors.issueType && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#ff6b74]">
                  {errors.issueType}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor={messageId} className="block text-xs font-semibold text-[#D4D4D8]">
                  Describe Issue
                </label>
                <span className="text-[11px] font-medium text-[#8E8E93] tabular-nums">
                  {message.length}/800
                </span>
              </div>
              <textarea
                id={messageId}
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="Share what happened, your Android version, or the title you need help with..."
                maxLength={800}
                aria-invalid={Boolean(errors.message)}
                className="w-full resize-none rounded-xl border border-white/12 bg-[#111116] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5F5F7] placeholder:text-[#71717A] transition focus:border-[#E50914] focus:outline-none"
              />
              {errors.message && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#ff6b74]">
                  {errors.message}
                </p>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#D4D4D8]">
                Screenshot <span className="font-normal text-[#8E8E93]">(Optional)</span>
              </span>

              <input
                ref={fileInputRef}
                id={fileId}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="sr-only"
              />

              {attachmentFile && previewUrl ? (
                <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#111116] p-2.5">
                  <img
                    src={previewUrl}
                    alt="Selected screenshot preview"
                    className="h-14 w-14 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#F5F5F7]">{attachmentFile.name}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#8E8E93] tabular-nums">
                      {formatFileSize(attachmentFile.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearAttachment}
                    aria-label="Remove attached screenshot"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/50 text-[#A1A1AA] transition hover:border-[#E50914]/60 hover:text-[#F5F5F7]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor={fileId}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-[#111116] px-4 py-3 text-xs font-semibold text-[#D4D4D8] transition hover:border-white/30 hover:text-[#F5F5F7]"
                >
                  <ImagePlus className="h-4 w-4 shrink-0 text-[#E50914]" strokeWidth={2.2} aria-hidden="true" />
                  <span>Attach Screenshot (PNG, JPG, up to 5 MB)</span>
                </label>
              )}

              {errors.attachment && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#ff6b74]">
                  {errors.attachment}
                </p>
              )}
            </div>

            <button type="submit" className="btn-crimson h-11 w-full text-sm whitespace-nowrap">
              <Send className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              <span>Send Support Request</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
