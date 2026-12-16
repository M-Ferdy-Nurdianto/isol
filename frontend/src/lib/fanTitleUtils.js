export const PERIOD_PRIORITY = {
  'tahunan': 1,
  'all time': 2,
  'all-time': 2,
  'bulanan': 3,
  'mingguan': 4
}

export function groupTitlesByPeriod(titles) {
  if (!titles || !Array.isArray(titles) || titles.length === 0) return []

  const groupsMap = new Map()

  titles.forEach(t => {
    const rawPeriod = (t.period || 'Lainnya').trim()
    const periodKey = rawPeriod.toLowerCase()

    if (!groupsMap.has(periodKey)) {
      groupsMap.set(periodKey, {
        periodKey,
        periodName: rawPeriod.charAt(0).toUpperCase() + rawPeriod.slice(1),
        minRank: t.rank || 1,
        badge: t.badge || (t.rank === 1 ? 'gold' : t.rank === 2 ? 'silver' : 'bronze'),
        members: []
      })
    }

    const group = groupsMap.get(periodKey)
    if (t.rank && t.rank < group.minRank) {
      group.minRank = t.rank
      group.badge = t.badge || (t.rank === 1 ? 'gold' : t.rank === 2 ? 'silver' : 'bronze')
    }

    group.members.push({
      memberName: t.memberName || 'Member',
      rank: t.rank || 1,
      chekiCount: t.chekiCount || 0,
      badge: t.badge || (t.rank === 1 ? 'gold' : t.rank === 2 ? 'silver' : 'bronze'),
      title: t.title
    })
  })

  const result = Array.from(groupsMap.values()).map(group => {
    group.members.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank
      return (b.chekiCount || 0) - (a.chekiCount || 0)
    })

    const uniqueMemberNames = [...new Set(group.members.map(m => m.memberName))]
    group.memberNames = uniqueMemberNames
    group.displayLabel = `Top ${group.minRank} ${group.periodName} · ${uniqueMemberNames.join(', ')}`
    return group
  })

  result.sort((a, b) => {
    const orderA = PERIOD_PRIORITY[a.periodKey] || 99
    const orderB = PERIOD_PRIORITY[b.periodKey] || 99
    return orderA - orderB
  })

  return result
}

export function getRankBadgeStyle(rank) {
  if (rank === 1) {
    return {
      badge: 'bg-[var(--rank-1-bg)] text-[var(--rank-1-sub)] border-[var(--rank-1-border)] hover:opacity-90',
      icon: 'text-[var(--rank-1-border)]'
    }
  }
  if (rank === 2) {
    return {
      badge: 'bg-[var(--rank-2-bg)] text-[var(--rank-2-sub)] border-[var(--rank-2-border)] hover:opacity-90',
      icon: 'text-[var(--rank-2-border)]'
    }
  }
  return {
    badge: 'bg-[var(--rank-3-bg)] text-[var(--rank-3-sub)] border-[var(--rank-3-border)] hover:opacity-90',
    icon: 'text-[var(--rank-3-border)]'
  }
}

export function sortIndividualTitles(titles) {
  if (!titles || !Array.isArray(titles) || titles.length === 0) return []

  return [...titles]
    .map((t) => {
      const rawPeriod = (t.period || 'Lainnya').trim()
      const periodKey = rawPeriod.toLowerCase()
      const periodName = rawPeriod.charAt(0).toUpperCase() + rawPeriod.slice(1)
      const rank = t.rank || 1
      const memberName = t.memberName || 'Member'
      return {
        ...t,
        rank,
        periodKey,
        periodName,
        memberName,
        displayLabel: `Top ${rank} ${periodName} · ${memberName}`
      }
    })
    .sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank
      const orderA = PERIOD_PRIORITY[a.periodKey] || 99
      const orderB = PERIOD_PRIORITY[b.periodKey] || 99
      if (orderA !== orderB) return orderA - orderB
      return (b.chekiCount || 0) - (a.chekiCount || 0)
    })
}
