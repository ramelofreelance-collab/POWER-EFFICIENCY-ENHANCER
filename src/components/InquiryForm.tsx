import { useState, useEffect, FormEvent } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  Loader2,
  Copy,
  Check,
} from 'lucide-react';
import { auth, ADMIN_EMAIL, formatUserFriendlyFirestoreError } from '../services/firebase';
import {
  submitConsultationInquiry,
  markInquirySyncedToGhl,
} from '../services/inquiriesService';
import { captureLeadToGhl } from '../services/ghlService';
import {
  ConsultationFormData,
  ConsultationField,
  FormErrors,
  MAX_MESSAGE_LENGTH,
  validateField,
  validateConsultationForm,
} from '../utils/formValidation';

interface InquiryFormProps {
  defaultProduct?: string;
}

interface SubmissionReceipt {
  referenceId: string;
  submittedAt: string;
  firstName: string;
  lastName: string;
  email: string;
  productInterest: string;
}

export function InquiryForm({ defaultProduct = '' }: InquiryFormProps) {
  const [form, setForm] = useState<ConsultationFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    productInterest: defaultProduct,
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ConsultationField, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (defaultProduct) {
      setForm((prev) => ({ ...prev, productInterest: defaultProduct }));
      setErrors((prev) => ({ ...prev, productInterest: undefined }));
    }
  }, [defaultProduct]);

  const handleFieldChange = (field: ConsultationField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (submitError) setSubmitError(null);
    if (touched[field] || errors[field]) {
      const nextErr = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: nextErr }));
    }
  };

  const handleFieldBlur = (field: ConsultationField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErr = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: nextErr }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateConsultationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        company: true,
        productInterest: true,
        message: true,
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitConsultationInquiry(form);

      // Best-effort automatic capture to GoHighLevel if configured on the server
      void captureLeadToGhl({
        referenceId: result.referenceId,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        productInterest: form.productInterest,
        message: form.message.trim(),
      }).then((captureRes) => {
        const currentUser = auth.currentUser;
        if (
          captureRes.ok &&
          captureRes.contactId &&
          currentUser?.emailVerified &&
          currentUser.email === ADMIN_EMAIL
        ) {
          void markInquirySyncedToGhl(result.referenceId, captureRes.contactId).catch(
            () => undefined
          );
        }
      });

      setReceipt({
        referenceId: result.referenceId,
        submittedAt: result.submittedAt,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        productInterest: form.productInterest,
      });
    } catch (err) {
      setSubmitError(formatUserFriendlyFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      productInterest: defaultProduct,
      message: '',
    });
    setErrors({});
    setTouched({});
    setSubmitError(null);
    setReceipt(null);
    setCopiedRef(false);
  };

  const handleCopyRef = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.referenceId);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      setCopiedRef(false);
    }
  };

  const getInputClass = (field: ConsultationField) =>
    `w-full rounded-lg border px-4 py-3 text-sm text-[#14291E] dark:text-white placeholder:text-[#789182] dark:placeholder:text-[#5B7265] bg-[#FBFDF9] dark:bg-[#070D0A] focus:outline-none transition-colors ${
      errors[field]
        ? 'border-red-500 dark:border-red-500 focus:border-red-500'
        : 'border-[#C9D8C0] dark:border-[#1E3327] focus:border-[#3E7817] dark:focus:border-[#A8FF29]'
    }`;

  return (
    <section
      id="inquire"
      className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F2F7EE] dark:bg-[#070C09]"
    >
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
            Get Started Today
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
            Request Your{' '}
            <span className="text-[#3E7817] dark:text-[#A8FF29]">Free Consultation</span>
          </h2>
          <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
            Fill out the form below and one of our industrial automation and power efficiency
            experts will reach out within 24 hours.
          </p>
        </div>

        <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-6 sm:p-8 lg:p-10">
          {receipt ? (
            <div className="py-6 text-center space-y-5" role="status" aria-live="polite">
              <div className="w-14 h-14 rounded-full bg-[#EDF6E6] dark:bg-[#162B1E] text-[#3E7817] dark:text-[#A8FF29] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#14291E] dark:text-white">
                  Consultation Request Saved
                </h3>
                <p className="text-sm text-[#435E4E] dark:text-[#9DB0A5] max-w-md mx-auto leading-relaxed">
                  Thank you,{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    {receipt.firstName} {receipt.lastName}
                  </strong>
                  . Your inquiry for{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    {receipt.productInterest}
                  </strong>{' '}
                  has been securely recorded. Our AVDTECH specialist will contact you at{' '}
                  <strong className="text-[#14291E] dark:text-white">{receipt.email}</strong>{' '}
                  within 24 hours.
                </p>
              </div>

              <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-[#D4E1CC] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#070D0A] text-xs">
                <span className="font-mono-tabular font-bold text-[#3E7817] dark:text-[#A8FF29]">
                  Reference ID: {receipt.referenceId}
                </span>
                <span aria-hidden="true" className="text-[#8CA497]">
                  ·
                </span>
                <span className="font-mono-tabular text-[#526E5E] dark:text-[#869C90]">
                  {receipt.submittedAt}
                </span>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex items-center gap-1 text-[#14291E] dark:text-white hover:text-[#3E7817] dark:hover:text-[#A8FF29] font-semibold transition-colors cursor-pointer"
                >
                  {copiedRef ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#14291E] dark:text-white hover:bg-[#F2F7EE] dark:hover:bg-[#121F17] transition-colors cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    First Name *
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    maxLength={60}
                    autoComplete="given-name"
                    placeholder="John"
                    value={form.firstName}
                    aria-invalid={Boolean(errors.firstName)}
                    onChange={(e) => handleFieldChange('firstName', e.target.value)}
                    onBlur={() => handleFieldBlur('firstName')}
                    className={getInputClass('firstName')}
                  />
                  {errors.firstName && (
                    <p className="text-xs text-red-600 dark:text-red-400">{errors.firstName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Last Name *
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    maxLength={60}
                    autoComplete="family-name"
                    placeholder="Smith"
                    value={form.lastName}
                    aria-invalid={Boolean(errors.lastName)}
                    onChange={(e) => handleFieldChange('lastName', e.target.value)}
                    onBlur={() => handleFieldBlur('lastName')}
                    className={getInputClass('lastName')}
                  />
                  {errors.lastName && (
                    <p className="text-xs text-red-600 dark:text-red-400">{errors.lastName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="john@company.com"
                    value={form.email}
                    aria-invalid={Boolean(errors.email)}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    onBlur={() => handleFieldBlur('email')}
                    className={getInputClass('email')}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    placeholder="+63 917 000 0000"
                    value={form.phone}
                    aria-invalid={Boolean(errors.phone)}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    onBlur={() => handleFieldBlur('phone')}
                    className={getInputClass('phone')}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 dark:text-red-400">{errors.phone}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="company"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Company Name
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    maxLength={100}
                    autoComplete="organization"
                    placeholder="Your Company Inc."
                    value={form.company}
                    aria-invalid={Boolean(errors.company)}
                    onChange={(e) => handleFieldChange('company', e.target.value)}
                    onBlur={() => handleFieldBlur('company')}
                    className={getInputClass('company')}
                  />
                  {errors.company && (
                    <p className="text-xs text-red-600 dark:text-red-400">{errors.company}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="productInterest"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Product Interest *
                  </label>
                  <select
                    id="productInterest"
                    name="productInterest"
                    required
                    value={form.productInterest}
                    aria-invalid={Boolean(errors.productInterest)}
                    onChange={(e) => handleFieldChange('productInterest', e.target.value)}
                    onBlur={() => handleFieldBlur('productInterest')}
                    className={getInputClass('productInterest')}
                  >
                    <option value="" disabled>
                      Select a product...
                    </option>
                    <option value="Residential Package">Residential Package</option>
                    <option value="Commercial Package">Commercial Package</option>
                    <option value="Industrial Package">Industrial Package</option>
                    <option value="Business Opportunities">Business Opportunities</option>
                  </select>
                  {errors.productInterest && (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {errors.productInterest}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Tell Us About You
                  </label>
                  <span className="font-mono-tabular text-xs text-[#547060] dark:text-[#7D9286]">
                    {form.message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Describe your current electrical setup, monthly bill, challenges, or goals..."
                  value={form.message}
                  aria-invalid={Boolean(errors.message)}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  onBlur={() => handleFieldBlur('message')}
                  className={getInputClass('message')}
                />
                {errors.message && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] disabled:opacity-65 disabled:cursor-not-allowed text-white font-display font-bold text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85B02] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B120E]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Saving Inquiry...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Inquiry</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-[#547060] dark:text-[#7D9286]">
                By submitting, you agree to our privacy policy. We will never share or sell your
                information.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
