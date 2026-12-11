export const validators = {
  isRequired: (val: string): boolean => typeof val === 'string' && val.trim().length > 0,
  isValidEmail: (email: string): boolean =>
    typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
  isValidPassword: (pass: string): boolean =>
    typeof pass === 'string' && pass.length >= 6,
  isValidPhone: (phone: string): boolean =>
    typeof phone === 'string' && /^[0-9+\-\s]{8,15}$/.test(phone.trim()),
  isPositiveNumber: (num: string): boolean =>
    num.trim().length > 0 && !Number.isNaN(Number(num)) && Number(num) > 0,
};