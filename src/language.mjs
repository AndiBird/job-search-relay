// Respect the first supported browser preference, including regional variants.
export function detectLanguage(languages, fallback) {
  for (const tag of [...(Array.isArray(languages) ? languages : []), fallback]) {
    const code = String(tag).toLowerCase().split(/[-_]/)[0];
    if (code === 'en' || code === 'es') return code;
  }
  return 'en';
}
