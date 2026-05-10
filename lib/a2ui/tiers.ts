export enum Tier {
  Controlled = 'controlled',
  Declarative = 'declarative',
  OpenEnded = 'open-ended',
}

export const TIER_META: Record<Tier, { label: string; color: string; darkColor: string }> = {
  [Tier.Controlled]: { label: 'Controlled', color: '#DCE8DD', darkColor: '#B7DD7E' },
  [Tier.Declarative]: { label: 'Declarative', color: '#DEE3E8', darkColor: '#A8C9EE' },
  [Tier.OpenEnded]: { label: 'Open Ended', color: '#E8DCDB', darkColor: '#F0997B' },
};
