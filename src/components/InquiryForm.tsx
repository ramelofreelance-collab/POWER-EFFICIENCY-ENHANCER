import { useState, useEffect, FormEvent } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

interface InquiryFormProps {
  defaultProduct?: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  productInterest: string;
  message: string;
}

export function InquiryForm({ defaultProduct = '' }: InquiryFormProps) {
  const [form, setForm] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    productInterest: defaultProduct,
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (defaultProduct) {
      setForm((prev) => ({ ...prev, productInterest: defaultProduct }));
    }
  }, [defaultProduct]);

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormData, string>> = {};
    if (!form.firstName.trim()) next.firstName = 'Please enter your first name.';
    if (!form.lastName.trim()) next.lastName = 'Please enter your last name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.productInterest) {
      next.productInterest = 'Please select a package or interest.';
    }
    if (form.phone.trim() && form.phone.replace(/[^\d+]/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const refId = `SPL-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refId);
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
    setSubmittedRef(null);
  };

  const inputBase =
    'w-full rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] px-4 py-3 text-sm text-[#14291E] dark:text-white placeholder:text-[#789182] dark:placeholder:text-[#5B7265] focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29] transition-colors';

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
          {submittedRef ? (
            <div className="py-6 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-[#EDF6E6] dark:bg-[#162B1E] text-[#3E7817] dark:text-[#A8FF29] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#14291E] dark:text-white">
                  Consultation Request Received
                </h3>
                <p className="text-sm text-[#435E4E] dark:text-[#9DB0A5] max-w-md mx-auto">
                  Thank you, <strong className="text-[#14291E] dark:text-white">{form.firstName} {form.lastName}</strong>.
                  Our AVDTECH specialist will contact you at{' '}
                  <strong className="text-[#14291E] dark:text-white">{form.email}</strong> within
                  24 hours regarding the{' '}
                  <strong className="text-[#14291E] dark:text-white">{form.productInterest}</strong>.
                </p>
              </div>
              <div className="inline-block font-mono-tabular text-xs font-semibold text-[#3E7817] dark:text-[#A8FF29] px-4 py-2 rounded-md border border-[#D4E1CC] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#070D0A]">
                Reference ID: {submittedRef}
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
                    placeholder="John"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className={inputBase}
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
                    placeholder="Smith"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className={inputBase}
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
                    placeholder="john@company.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={inputBase}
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
                    placeholder="+63 917 000 0000"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className={inputBase}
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
                    placeholder="Your Company Inc."
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className={inputBase}
                  />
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
                    onChange={(e) => setForm({ ...form, productInterest: e.target.value })}
                    className={inputBase}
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
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                >
                  Tell Us About You
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  placeholder="Describe your current electrical setup, monthly bill, challenges, or goals..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className={inputBase}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-display font-bold text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85B02] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B120E]"
              >
                <span>Submit Inquiry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
