// Design-layer identity for the three Kohi Sekai members.
// Names, photos, and taglines come from the CMS. Only flavor names and stage
// colors live here, because they are a visual proposal, not official data.

export const MEMBER_FLAVORS = {
  dea: {
    key: 'latte',
    memberName: 'Dea',
    flavor: 'Latte',
    drinkName: 'Kohi Latte',
    japaneseName: 'カフェラテ',
    color: '#F3DFC6',
    ink: '#231310',
    mutedInk: '#5F443B',
    onColor: '#231310',
    outline: 'rgba(35, 19, 16, 0.35)',
    fallbackImage: '/images/members/latte.webp',
    roastProfile: 'Medium Light · Velvety Milk',
    composition: ['Double Espresso', 'Steamed Susu Segar', 'Karamel Halus'],
    tastingNotes: 'Hangat, lembut, dan manis karamel yang menenangkan.',
  },
  latte: {
    key: 'latte',
    memberName: 'Dea',
    flavor: 'Latte',
    drinkName: 'Kohi Latte',
    japaneseName: 'カフェラテ',
    color: '#F3DFC6',
    ink: '#231310',
    mutedInk: '#5F443B',
    onColor: '#231310',
    outline: 'rgba(35, 19, 16, 0.35)',
    fallbackImage: '/images/members/latte.webp',
    roastProfile: 'Medium Light · Velvety Milk',
    composition: ['Double Espresso', 'Steamed Susu Segar', 'Karamel Halus'],
    tastingNotes: 'Hangat, lembut, dan manis karamel yang menenangkan.',
  },
  fatin: {
    key: 'macchiato',
    memberName: 'Faatin',
    flavor: 'Macchiato',
    drinkName: 'Kohi Macchiato',
    japaneseName: 'マキアート',
    color: '#E8892F',
    ink: '#231310',
    mutedInk: '#3A1E14',
    onColor: '#231310',
    outline: 'rgba(35, 19, 16, 0.35)',
    fallbackImage: '/images/members/macchiato.webp',
    roastProfile: 'Medium Dark · Layered Crema',
    composition: ['Ristretto Shot', 'Micro-foam Susu', 'Emas Crema'],
    tastingNotes: 'Berlapis tegas antara pahit espresso dan manis crema keemasan.',
  },
  macchiato: {
    key: 'macchiato',
    memberName: 'Faatin',
    flavor: 'Macchiato',
    drinkName: 'Kohi Macchiato',
    japaneseName: 'マキアート',
    color: '#E8892F',
    ink: '#231310',
    mutedInk: '#3A1E14',
    onColor: '#231310',
    outline: 'rgba(35, 19, 16, 0.35)',
    fallbackImage: '/images/members/macchiato.webp',
    roastProfile: 'Medium Dark · Layered Crema',
    composition: ['Ristretto Shot', 'Micro-foam Susu', 'Emas Crema'],
    tastingNotes: 'Berlapis tegas antara pahit espresso dan manis crema keemasan.',
  },
  vinci: {
    key: 'affogato',
    memberName: 'Vinci',
    flavor: 'Affogato',
    drinkName: 'Kohi Affogato',
    japaneseName: 'アフォガート',
    color: '#8E4B9E',
    ink: '#FFFBF7',
    mutedInk: '#FFFBF7',
    onColor: '#8E4B9E',
    outline: 'rgba(255, 251, 247, 0.45)',
    fallbackImage: '/images/members/affogato.webp',
    roastProfile: 'Dark Roast · Bold Contrast',
    composition: ['Hot Espresso', 'Gelato Vanila Susu', 'Sentuhan Ceri Kopi'],
    tastingNotes: 'Kontras dingin-panas yang berani dengan jejak ceri kopi.',
  },
  affogato: {
    key: 'affogato',
    memberName: 'Vinci',
    flavor: 'Affogato',
    drinkName: 'Kohi Affogato',
    japaneseName: 'アフォガート',
    color: '#8E4B9E',
    ink: '#FFFBF7',
    mutedInk: '#FFFBF7',
    onColor: '#8E4B9E',
    outline: 'rgba(255, 251, 247, 0.45)',
    fallbackImage: '/images/members/affogato.webp',
    roastProfile: 'Dark Roast · Bold Contrast',
    composition: ['Hot Espresso', 'Gelato Vanila Susu', 'Sentuhan Ceri Kopi'],
    tastingNotes: 'Kontras dingin-panas yang berani dengan jejak ceri kopi.',
  },
}

const DEFAULT_FLAVOR_LIST = [
  MEMBER_FLAVORS.dea,
  MEMBER_FLAVORS.fatin,
  MEMBER_FLAVORS.vinci,
]

export function getMemberFlavor(memberOrName, index = 0) {
  const raw = typeof memberOrName === 'string'
    ? memberOrName
    : `${memberOrName?.member_id || ''} ${memberOrName?.nama_panggung || ''} ${memberOrName?.tagline || ''} ${memberOrName?.name || ''}`
  const normalized = raw.toLowerCase()

  if (normalized.includes('dea') || normalized.includes('latte')) return MEMBER_FLAVORS.dea
  if (normalized.includes('fatin') || normalized.includes('faatin') || normalized.includes('macchiato')) return MEMBER_FLAVORS.fatin
  if (normalized.includes('vinci') || normalized.includes('affogato')) return MEMBER_FLAVORS.vinci

  return DEFAULT_FLAVOR_LIST[index % DEFAULT_FLAVOR_LIST.length]
}

export function getMemberVisual(member, index = 0) {
  return getMemberFlavor(member, index)
}
