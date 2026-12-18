export function passwordIssue(password: string) {
  if (password.length < 8) return "SHORT" as const;
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(password) || !/\d/.test(password)) return "SHORT" as const;
  return null;
}
