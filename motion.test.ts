import test from 'node:test';
import assert from 'node:assert/strict';
import { bannerFrame, clampProgress, giftFrame } from './lib/motion.ts';

test('banner scroll progress clamps invalid inputs and preserves endpoints', () => {
  assert.equal(bannerFrame(0).progress, 0);
  assert.equal(bannerFrame(1).progress, 1);
  assert.equal(bannerFrame(-1).progress, 0);
  assert.equal(bannerFrame(2).progress, 1);
  for (const value of [NaN, Infinity, -Infinity]) assert.equal(bannerFrame(value).progress, 0);
});

test('banner scroll easing is smooth, monotonic, and reversible', () => {
  const frames = Array.from({ length: 101 }, (_, index) => bannerFrame(index / 100).progress);
  assert.equal(frames[50], 0.5);
  for (let index = 1; index < frames.length; index++) assert.ok(frames[index] >= frames[index - 1]);
  for (let index = 100; index >= 0; index--) assert.equal(bannerFrame(index / 100).progress, frames[index]);
});
test('motion progress stays finite and bounded', () => {
  for (const value of [-4, 0, 0.5, 1, 12, NaN, Infinity]) {
    const progress = clampProgress(value);
    assert.ok(progress >= 0 && progress <= 1);
    assert.ok(Object.values(giftFrame(value)).every(Number.isFinite));
  }
});
test('gift begins closed and finishes open with reward revealed', () => {
  assert.equal(giftFrame(0).lift, 0);
  assert.equal(giftFrame(0).reveal, 0);
  assert.equal(giftFrame(1).lift, 220);
  assert.equal(giftFrame(1).reveal, 1);
});
test('story progresses across three clear stages', () => {
  assert.equal(giftFrame(0).stage, 0);
  assert.equal(giftFrame(0.5).stage, 1);
  assert.equal(giftFrame(1).stage, 2);
});
test('scrolling backward exactly reverses the animation', () => {
  const forward = Array.from({ length: 101 }, (_, index) => giftFrame(index / 100));
  for (let index = 100; index >= 0; index--) assert.deepEqual(giftFrame(index / 100), forward[index]);
  for (let index = 1; index <= 100; index++) assert.ok(forward[index].lift >= forward[index - 1].lift);
});
