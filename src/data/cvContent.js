// Copy for the printable CV that lives outside portfolioData: the key project list
// and the skill summary. The Indonesian wording is a draft for the owner to review.

export const cvKeyProjectsTitle = {
  en: 'Key Enterprise Projects (Telkominfra)',
  id: 'Proyek Unggulan Enterprise (Telkominfra)',
};

export const cvKeyProjects = [
  {
    title: 'Asset Management & WFM System v2.1',
    description: {
      en: 'PM & CM work orders, dynamic QR code tagging, GPS tracking, Oracle DB.',
      id: 'Work order PM & CM, pelabelan QR code dinamis, pelacakan GPS, dan basis data Oracle.',
    },
  },
  {
    title: 'LION — NOC Submarine Cable GIS',
    description: {
      en: 'Web GIS submarine cable mapping, KML/KMZ overlay, vessel hazard buffer alerts.',
      id: 'Pemetaan kabel laut berbasis Web GIS, overlay KML/KMZ, dan peringatan zona bahaya kapal.',
    },
  },
  {
    title: 'NOC-RAN — Radio Access Center',
    description: {
      en: 'Nationwide 4G/5G cellular tower monitoring, alarm telemetry, Redis caching.',
      id: 'Pemantauan menara seluler 4G/5G secara nasional, telemetri alarm, dan caching Redis.',
    },
  },
  {
    title: 'RENATA — HR Talent & E-Learning',
    description: {
      en: 'Recruitment pipeline, corporate LMS, technical skill competency matrix.',
      id: 'Alur rekrutmen, LMS perusahaan, dan matriks kompetensi keterampilan teknis.',
    },
  },
  {
    title: 'WBS — Whistleblowing System',
    description: {
      en: 'Encrypted compliance incident reporting, tiered investigation workflows.',
      id: 'Pelaporan insiden kepatuhan terenkripsi dan alur investigasi bertingkat.',
    },
  },
  {
    title: 'KEPO & TSA — Docs & Tower Audit',
    description: {
      en: 'Dynamic PDF watermarking repository & tower site activity telemetry audit.',
      id: 'Repositori dokumen PDF dengan watermark dinamis dan audit telemetri aktivitas situs menara.',
    },
  },
];

export const cvSkillLines = [
  {
    label: { en: 'Frontend', id: 'Frontend' },
    value: {
      en: 'React, Next.js, Vue, Nuxt, Tailwind CSS, TypeScript',
      id: 'React, Next.js, Vue, Nuxt, Tailwind CSS, TypeScript',
    },
  },
  {
    label: { en: 'Backend', id: 'Backend' },
    value: {
      en: 'Laravel, Express.js, PHP, Node.js, MySQL, PostgreSQL, Redis',
      id: 'Laravel, Express.js, PHP, Node.js, MySQL, PostgreSQL, Redis',
    },
  },
  {
    label: { en: 'Mobile', id: 'Mobile' },
    value: {
      en: 'Flutter, Kotlin Native, Android SDK, Firebase',
      id: 'Flutter, Kotlin Native, Android SDK, Firebase',
    },
  },
  {
    label: { en: 'Tools & AI', id: 'Alat & AI' },
    value: {
      en: 'Git/GitHub, Docker, AI Prompting, Systems Thinking',
      id: 'Git/GitHub, Docker, AI Prompting, Berpikir Sistem',
    },
  },
];
