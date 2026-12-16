export const MEMBER_FLAVORS = {
  dea: {
    key: 'latte',
    memberName: 'Dea',
    flavor: 'Latte',
    drinkName: 'Kohi Latte',
    japaneseName: 'ラテ',
    color: '#DFC8AC',
    ink: '#221914',
    mutedInk: '#4E3D33',
    onColor: '#221914',
    outline: 'rgba(34, 25, 20, 0.32)',
    fallbackImage: '/images/members/latte.webp',
    roastProfile: 'Medium Light · Velvety Milk',
    composition: ['Double Espresso', 'Steamed Milk', 'Karamel Halus'],
    tastingNotes: 'Hangat, lembut, dan manis karamel yang menenangkan sejak nada pertama.',
  },
  latte: {
    key: 'latte',
    memberName: 'Dea',
    flavor: 'Latte',
    drinkName: 'Kohi Latte',
    japaneseName: 'ラテ',
    color: '#DFC8AC',
    ink: '#221914',
    mutedInk: '#4E3D33',
    onColor: '#221914',
    outline: 'rgba(34, 25, 20, 0.32)',
    fallbackImage: '/images/members/latte.webp',
    roastProfile: 'Medium Light · Velvety Milk',
    composition: ['Double Espresso', 'Steamed Milk', 'Karamel Halus'],
    tastingNotes: 'Hangat, lembut, dan manis karamel yang menenangkan sejak nada pertama.',
  },
  fatin: {
    key: 'macchiato',
    memberName: 'Faatin',
    flavor: 'Macchiato',
    drinkName: 'Kohi Macchiato',
    japaneseName: 'マキアート',
    color: '#D99152',
    ink: '#221914',
    mutedInk: '#3A1E14',
    onColor: '#221914',
    outline: 'rgba(34, 25, 20, 0.32)',
    fallbackImage: '/images/members/macchiato.webp',
    roastProfile: 'Medium Dark · Layered Crema',
    composition: ['Ristretto Shot', 'Micro-foam Susu', 'Crema Keemasan'],
    tastingNotes: 'Berlapis tegas antara pahit espresso dan manis crema keemasan yang berenergi.',
  },
  macchiato: {
    key: 'macchiato',
    memberName: 'Faatin',
    flavor: 'Macchiato',
    drinkName: 'Kohi Macchiato',
    japaneseName: 'マキアート',
    color: '#D99152',
    ink: '#221914',
    mutedInk: '#3A1E14',
    onColor: '#221914',
    outline: 'rgba(34, 25, 20, 0.32)',
    fallbackImage: '/images/members/macchiato.webp',
    roastProfile: 'Medium Dark · Layered Crema',
    composition: ['Ristretto Shot', 'Micro-foam Susu', 'Crema Keemasan'],
    tastingNotes: 'Berlapis tegas antara pahit espresso dan manis crema keemasan yang berenergi.',
  },
  vinci: {
    key: 'affogato',
    memberName: 'Vinci',
    flavor: 'Affogato',
    drinkName: 'Kohi Affogato',
    japaneseName: 'アフォガート',
    color: '#7E5B4C',
    ink: '#F4EFE6',
    mutedInk: '#E3D8C6',
    onColor: '#F4EFE6',
    outline: 'rgba(244, 239, 230, 0.38)',
    fallbackImage: '/images/members/affogato.webp',
    roastProfile: 'Dark Roast · Bold Contrast',
    composition: ['Hot Espresso', 'Gelato Vanila', 'Coklat Pekat'],
    tastingNotes: 'Kontras dingin dan kuat dalam satu sajian dengan karakter tenang yang membekas.',
  },
  affogato: {
    key: 'affogato',
    memberName: 'Vinci',
    flavor: 'Affogato',
    drinkName: 'Kohi Affogato',
    japaneseName: 'アフォガート',
    color: '#7E5B4C',
    ink: '#F4EFE6',
    mutedInk: '#E3D8C6',
    onColor: '#F4EFE6',
    outline: 'rgba(244, 239, 230, 0.38)',
    fallbackImage: '/images/members/affogato.webp',
    roastProfile: 'Dark Roast · Bold Contrast',
    composition: ['Hot Espresso', 'Gelato Vanila', 'Coklat Pekat'],
    tastingNotes: 'Kontras dingin dan kuat dalam satu sajian dengan karakter tenang yang membekas.',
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
