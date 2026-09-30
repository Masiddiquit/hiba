export function clampProgress(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

export function bannerFrame(value: number) {
  const progress = clampProgress(value);
  return { progress: progress * progress * (3 - 2 * progress) };
}

export function giftFrame(value: number) {
  const progress = clampProgress(value);
  const opening = clampProgress((progress - 0.28) / 0.5);
  const eased = opening * opening * (3 - 2 * opening);
  return {
    progress, turn: -30 + progress * 105, tilt: -18 + progress * 9,
    lift: eased * 220, lidTurn: eased * -22, rewardRise: eased * 170,
    reveal: clampProgress((progress - 0.44) / 0.24),
    stage: progress < 0.33 ? 0 : progress < 0.7 ? 1 : 2,
  };
}
