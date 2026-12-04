/**
 * Replace emoji used as Notion callout icons with line icons that match the
 * site, so pages do not depend on each device's emoji font.
 */

/** 24x24 stroke icon bodies (drawn with stroke="currentColor"). */
const ICONS = {
  pin: '<path d="M9 3h6l-1 6 3 3H7l3-3-1-6Z"/><path d="M12 12v9"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
  warning: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17h.01"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16h.01"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  question:
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>',
  note: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m14 6 4 4"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  rocket:
    '<path d="M12 15c4-2 7-6 7-11-5 0-9 3-11 7l4 4Z"/><path d="M8 11 5 12l-2 4 4-1M13 16l-1 3-4 2 1-4"/>',
  flame:
    '<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7a6 6 0 0 0 6 6Z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
  sparkles:
    '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M19 15v4M17 17h4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  party:
    '<path d="M4 20 9 7l8 8-13 5Z"/><path d="M14 4l.5 2M19 9l-2 .5M17 3l-1.5 2.5"/>',
  briefcase:
    '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a23 23 0 0 0 18 0"/>',
  school:
    '<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v6c3.5 2.7 8.5 2.7 12 0v-6M22 9v7"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',
  people:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6"/>',
  laptop:
    '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  robot:
    '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M10 17h4"/>',
  heart:
    '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  trophy:
    '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  money:
    '<circle cx="12" cy="12" r="9"/><path d="M15 9a3 3 0 0 0-3-1.5c-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2A3 3 0 0 1 9 15M12 6v1.5M12 16.5V18"/>',
} as const

type IconName = keyof typeof ICONS

/** Emoji (without variation selectors) mapped to an icon. */
const EMOJI_TO_ICON: Record<string, IconName> = {
  '📌': 'pin',
  '📍': 'pin',
  '💡': 'bulb',
  '⚠': 'warning',
  '🚧': 'warning',
  '❗': 'alert',
  '‼': 'alert',
  '🚨': 'alert',
  '❕': 'alert',
  '✅': 'check',
  '✔': 'check',
  '☑': 'check',
  ℹ: 'info',
  '❓': 'question',
  '❔': 'question',
  '🤔': 'question',
  '📝': 'note',
  '✏': 'note',
  '🖊': 'note',
  '📄': 'note',
  '📋': 'note',
  '🎯': 'target',
  '📊': 'chart',
  '📈': 'chart',
  '📉': 'chart',
  '🚀': 'rocket',
  '🔥': 'flame',
  '📚': 'book',
  '📖': 'book',
  '📔': 'book',
  '📕': 'book',
  '📘': 'book',
  '📗': 'book',
  '🔗': 'link',
  '⭐': 'star',
  '🌟': 'star',
  '✨': 'sparkles',
  '📧': 'mail',
  '✉': 'mail',
  '📩': 'mail',
  '📨': 'mail',
  '📅': 'calendar',
  '🗓': 'calendar',
  '📆': 'calendar',
  '⏰': 'clock',
  '⏳': 'clock',
  '⌛': 'clock',
  '🕒': 'clock',
  '🎉': 'party',
  '🎊': 'party',
  '🥳': 'party',
  '💼': 'briefcase',
  '🏫': 'school',
  '🎓': 'school',
  '🎤': 'mic',
  '🎙': 'mic',
  '👥': 'people',
  '🤝': 'people',
  '👋': 'people',
  '💻': 'laptop',
  '🖥': 'laptop',
  '🔍': 'search',
  '🔎': 'search',
  '⚙': 'gear',
  '🛠': 'gear',
  '🔧': 'gear',
  '🤖': 'robot',
  '❤': 'heart',
  '💙': 'heart',
  '💜': 'heart',
  '🏆': 'trophy',
  '🥇': 'trophy',
  '🌍': 'globe',
  '🌏': 'globe',
  '🌎': 'globe',
  '🌐': 'globe',
  '💰': 'money',
  '💵': 'money',
}

/** Any pictographic character (emoji) at all. */
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u

function iconSVG(name: IconName): string {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ICONS[name] +
    '</svg>'
  )
}

/** Icon for an emoji; emoji without a mapping get a neutral info icon. */
export function iconForEmoji(emoji: string): string {
  const key = emoji.replace(/[︎️‍]/g, '').trim()
  return iconSVG(EMOJI_TO_ICON[key] || EMOJI_TO_ICON[[...key][0]] || 'info')
}

/**
 * Swap emoji callout icons in rendered page HTML for SVG icons. Image icons
 * (custom uploads) and non-emoji text are left untouched.
 */
export function replaceCalloutEmoji(html: string): string {
  return html.replace(
    /<div class="Icon">([^<]{1,16})<\/div>/g,
    (match, text: string) =>
      EMOJI_PATTERN.test(text)
        ? `<div class="Icon Icon--svg">${iconForEmoji(text)}</div>`
        : match
  )
}
