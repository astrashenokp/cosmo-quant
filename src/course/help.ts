// Outside places to ask, kept in one file so they are easy to re-check.
// Facts and age rules: docs/research/08-help-and-resources.md (read 31.12.2026).
export const PLACES = [
  {
    name: "Quantum Computing Stack Exchange",
    url: "https://quantumcomputing.stackexchange.com/",
    note: {
      en: "Questions and answers. Reading needs no account. To post: 13+, in the EU 16+.",
      uk: "Запитання й відповіді. Читати можна без акаунта. Щоб писати: від 13 років, у ЄС — від 16.",
    },
  },
  {
    name: "QWorld Discord",
    url: "https://discord.com/invite/akCvr7U87g",
    note: {
      en: "The chat of QWorld, the organisation behind textbooks used in “Measurement”, “Gates” and “Sphere and phase”. 13+, or older where your country requires it.",
      uk: "Чат QWorld, організації, чиї підручники використано в темах «Вимірювання», «Вентилі» та «Сфера і фаза». Від 13 років або старше, якщо так вимагає твоя країна.",
    },
  },
] as const;
