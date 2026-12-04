import { url } from '../data/url';

export const languages = { pl: 'Polski', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'pl';

export const categoryKeys = ['robotyka', 'elektronika', 'cad', 'embedded', 'automatyka'] as const;
export type Category = (typeof categoryKeys)[number];

export const ui = {
  pl: {
    'nav.projects': 'Projekty',
    'nav.hand': 'Ręka robotyczna',
    'nav.guides': 'Poradniki',
    'hero.hand': 'Poznaj rękę',
    'hand.tile.badge': 'Projekt inżynierski',
    'hand.tile.tagline': 'Ścięgnowa dłoń z serwami Feetech',
    'hand.tile.desc': 'Drukowana 3D ręka sterowana z ESP32-S3 — panel w przeglądarce, kalibracja i ochrona serw w firmware.',
    'hand.tile.cta': 'Poznaj rękę',
    'guides.tile.badge': 'Nowe wpisy',
    'guides.tile.tagline': 'Praktyczne notatki z warsztatu',
    'guides.tile.desc': 'Jak robię rzeczy, które robię: ESP32-S3, własne PCB, serwa, PLC. Krok po kroku, bez lania wody.',
    'guides.tile.cta': 'Czytaj poradniki',
    'guides.title': 'Poradniki',
    'guides.lead': 'Krótkie, konkretne instrukcje z rzeczy, które sam zbudowałem.',
    'guide.back': 'Wszystkie poradniki',
    'guide.min': 'min',
    'nav.about': 'O mnie',
    'nav.contact': 'Kontakt',
    'nav.aria': 'Główna nawigacja',
    'nav.skip': 'Przejdź do treści',
    'nav.home': 'strona główna',
    'nav.theme': 'Przełącz motyw jasny / ciemny',
    'nav.switchLang': 'Switch to English',
    'hero.cta': 'Zobacz projekty',
    'hero.contact': 'Kontakt',
    'projects.title': 'Projekty',
    'projects.tech': 'Technologie',
    'about.title': 'O mnie',
    'about.lead': 'Student mechatroniki, który najchętniej prowadzi projekt od szkicu do działającego prototypu.',
    'about.photoAlt': 'Bartosz Zawłocki',
    'about.cert': 'Certyfikat',
    'skills.title': 'Umiejętności',
    'contact.title': 'Kontakt',
    'contact.lead': 'Praktyki, współpraca albo pytanie o projekt — napisz.',
    'project.back': 'Wszystkie projekty',
    'project.specAria': 'Specyfikacja projektu',
    'project.role': 'Rola',
    'project.duration': 'Czas trwania',
    'project.github': 'Kod na GitHubie',
    'project.demo': 'Zobacz demo',
    'project.newer': '← Poprzedni',
    'project.older': 'Następny →',
    'project.other': 'Inne projekty',
    'cat.robotyka': 'Robotyka',
    'cat.elektronika': 'Elektronika',
    'cat.cad': 'CAD / Mechanika',
    'cat.embedded': 'Embedded',
    'cat.automatyka': 'Automatyka',
  },
  en: {
    'nav.projects': 'Projects',
    'nav.hand': 'Robotic hand',
    'nav.guides': 'Guides',
    'hero.hand': 'Meet the hand',
    'hand.tile.badge': 'Engineering thesis project',
    'hand.tile.tagline': 'Tendon-driven hand on Feetech servos',
    'hand.tile.desc': '3D-printed hand driven by an ESP32-S3 — browser panel, calibration and servo protection in firmware.',
    'hand.tile.cta': 'Meet the hand',
    'guides.tile.badge': 'New posts',
    'guides.tile.tagline': 'Practical notes from the bench',
    'guides.tile.desc': 'How I build what I build: ESP32-S3, custom PCBs, servos, PLCs. Step by step, no filler.',
    'guides.tile.cta': 'Read the guides',
    'guides.title': 'Guides',
    'guides.lead': 'Short, concrete write-ups from things I actually built.',
    'guide.back': 'All guides',
    'guide.min': 'min',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.aria': 'Main navigation',
    'nav.skip': 'Skip to content',
    'nav.home': 'home page',
    'nav.theme': 'Toggle light / dark theme',
    'nav.switchLang': 'Przełącz na polski',
    'hero.cta': 'See projects',
    'hero.contact': 'Contact',
    'projects.title': 'Projects',
    'projects.tech': 'Technologies',
    'about.title': 'About',
    'about.lead': 'A mechatronics student who likes taking a project from the first sketch to a working prototype.',
    'about.photoAlt': 'Bartosz Zawłocki',
    'about.cert': 'Certification',
    'skills.title': 'Skills',
    'contact.title': 'Contact',
    'contact.lead': 'Internships, collaboration or a question about a project — get in touch.',
    'project.back': 'All projects',
    'project.specAria': 'Project specification',
    'project.role': 'Role',
    'project.duration': 'Duration',
    'project.github': 'Code on GitHub',
    'project.demo': 'Watch demo',
    'project.newer': '← Previous',
    'project.older': 'Next →',
    'project.other': 'Other projects',
    'cat.robotyka': 'Robotics',
    'cat.elektronika': 'Electronics',
    'cat.cad': 'CAD / Mechanical',
    'cat.embedded': 'Embedded',
    'cat.automatyka': 'Automation',
  },
} as const;

export function useTranslations(lang: Lang) {
  return (key: keyof (typeof ui)['pl']) => ui[lang][key];
}

export function homePath(lang: Lang) {
  return url(lang === 'pl' ? '' : 'en/');
}

export function aboutPath(lang: Lang) {
  return url(lang === 'pl' ? 'o-mnie/' : 'en/about/');
}

export function projectPath(lang: Lang, slug: string) {
  return url(lang === 'pl' ? `projekty/${slug}/` : `en/projects/${slug}/`);
}

export function handPath(lang: Lang) {
  return url(lang === 'pl' ? 'reka/' : 'en/hand/');
}

export function guidesPath(lang: Lang) {
  return url(lang === 'pl' ? 'poradniki/' : 'en/guides/');
}

export function guidePath(lang: Lang, slug: string) {
  return url(lang === 'pl' ? `poradniki/${slug}/` : `en/guides/${slug}/`);
}
