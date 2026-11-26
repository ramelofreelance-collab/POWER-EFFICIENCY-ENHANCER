export interface ConsultationFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  productInterest: string;
  message: string;
}

export type ConsultationField = keyof ConsultationFormData;
export type FormErrors = Partial<Record<ConsultationField, string>>;

export const ALLOWED_PRODUCTS = [
  'Residential Package',
  'Commercial Package',
  'Industrial Package',
  'Business Opportunities',
] as const;

export const MAX_MESSAGE_LENGTH = 1000;

const NAME_PATTERN = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ\s'.-]*$/;
const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const PHONE_CHARS_PATTERN = /^\+?[\d\s().-]+$/;

export function validateField(
  field: ConsultationField,
  value: string
): string | undefined {
  const trimmed = value.trim();

  switch (field) {
    case 'firstName': {
      if (!trimmed) return 'First name is required.';
      if (trimmed.length < 2) return 'First name must be at least 2 characters.';
      if (trimmed.length > 60) return 'First name must be 60 characters or fewer.';
      if (!NAME_PATTERN.test(trimmed)) {
        return 'First name can only include letters, spaces, hyphens, or apostrophes.';
      }
      return undefined;
    }

    case 'lastName': {
      if (!trimmed) return 'Last name is required.';
      if (trimmed.length < 2) return 'Last name must be at least 2 characters.';
      if (trimmed.length > 60) return 'Last name must be 60 characters or fewer.';
      if (!NAME_PATTERN.test(trimmed)) {
        return 'Last name can only include letters, spaces, hyphens, or apostrophes.';
      }
      return undefined;
    }

    case 'email': {
      if (!trimmed) return 'Email address is required.';
      if (trimmed.length > 254 || trimmed.includes('..') || !EMAIL_PATTERN.test(trimmed)) {
        return 'Enter a valid email address (e.g., name@company.com).';
      }
      const domainPart = trimmed.split('@')[1] || '';
      const tld = domainPart.split('.').pop() || '';
      if (tld.length < 2 || !/^[a-zA-Z]+$/.test(tld)) {
        return 'Email domain must end with a valid extension (e.g., .com, .ph).';
      }
      return undefined;
    }

    case 'phone': {
      if (!trimmed) return undefined; // Optional field
      if (!PHONE_CHARS_PATTERN.test(trimmed)) {
        return 'Phone number may only contain digits, spaces, hyphens, parentheses, and a leading +.';
      }
      if ((trimmed.match(/\+/g) || []).length > 1 || (trimmed.includes('+') && !trimmed.startsWith('+'))) {
        return 'The + country code prefix can only appear at the beginning.';
      }
      const digitsOnly = trimmed.replace(/\D/g, '');
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        return 'Enter a valid phone number with 7 to 15 digits (e.g., +63 917 000 0000).';
      }
      return undefined;
    }

    case 'company': {
      if (trimmed.length > 100) {
        return 'Company name must be 100 characters or fewer.';
      }
      return undefined;
    }

    case 'productInterest': {
      if (!trimmed) return 'Please select a package or product interest.';
      if (!ALLOWED_PRODUCTS.includes(trimmed as (typeof ALLOWED_PRODUCTS)[number])) {
        return 'Please select a valid product option from the list.';
      }
      return undefined;
    }

    case 'message': {
      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        return `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
      }
      return undefined;
    }
  }
}

export function validateConsultationForm(data: ConsultationFormData): FormErrors {
  const fields: ConsultationField[] = [
    'firstName',
    'lastName',
    'email',
    'phone',
    'company',
    'productInterest',
    'message',
  ];
  const errors: FormErrors = {};
  for (const field of fields) {
    const err = validateField(field, data[field]);
    if (err) errors[field] = err;
  }
  return errors;
}
