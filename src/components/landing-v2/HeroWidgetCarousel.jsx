'use client';

import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { HERO_WIDGET_CARDS } from './weatherScenes';
import HeroWidgetCard from './HeroWidgetCard';

const HERO_CARD_COUNT = HERO_WIDGET_CARDS.length;
const CENTER_SLOT = 3;
const LEFT_SPAN = CENTER_SLOT;
const RIGHT_SPAN = Math.max(1, HERO_CARD_COUNT - 1 - CENTER_SLOT);
const OUTER_REACH_PX = 390;
const ARC_DROP_PX = 18;
const MAX_ROTATION_DEG = 5;
const CARD_STEP_PX = 130;
const DRAG_STEP_DIVISOR = 195;
const DRAG_THRESHOLD_PX = 6;
const MIN_SHIFT_DX_PX = 14;
const VELOCITY_WINDOW_MS = 110;

// Konstanta fisika pegas sub-step ala CardSwap (integrasi 1/240 detik per frame)
const TAU = Math.PI * 2;
const SUB_STEP = 1 / 240;
const AXES = ['x', 'y', 'r', 's', 'o'];
const SPRING_SPEED = 0.92;
const SPRING_BOUNCE = 0.28;
const AUTOPLAY_DELAY_MS = 4500;
const HOVER_SPREAD = 0.04;
const PARALLAX_STRENGTH = 10;
const CARD_WRAPPER_STYLE = { willChange: 'transform, opacity' };

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;

function getSlotTargets(pos, spreadAmount = 0) {
  const offset = pos - CENTER_SLOT;
  const wingSpan = offset < 0 ? LEFT_SPAN : RIGHT_SPAN;
  const t = offset / wingSpan; // Terpetakan halus [-1..+1] agar bentang kiri & kanan simetris
  const absT = Math.abs(t);
  const absOffset = Math.abs(offset);
  const spread = 1 + spreadAmount;

  return {
    x: Math.sign(t) * (absT * OUTER_REACH_PX) * spread,
    y: Math.min(24, Math.pow(absT, 1.45) * ARC_DROP_PX),
    r: clamp(t * MAX_ROTATION_DEG, -6.5, 6.5),
    s: Math.max(0.76, 1 - absT * 0.22),
    o: Math.max(0.88, 1 - Math.max(0, absT - 0.65) * 0.34),
    zIndex: 35 - Math.round(absOffset * 5),
  };
}

function computeDragSteps(finalDx, finalDy, velocityX, total) {
  const velocityBonus = clamp(velocityX * 0.1, -90, 90);
  const projectedX = finalDx + velocityBonus;
  const absDx = Math.abs(finalDx);
  const absDist = Math.hypot(finalDx, finalDy);

  const hasClearDrag =
    absDx >= MIN_SHIFT_DX_PX ||
    Math.abs(projectedX) >= 28 ||
    (absDist >= 20 && absDx >= 5);

  if (!hasClearDrag) return 0;

  const direction = absDx >= 5 ? Math.sign(finalDx) : Math.sign(projectedX) || 1;
  let steps = Math.round(projectedX / DRAG_STEP_DIVISOR);

  if (steps === 0 || (absDx >= MIN_SHIFT_DX_PX && Math.sign(steps) !== direction)) {
    steps = direction;
  }

  const maxStep = total - 1;
  return clamp(steps, -maxStep, maxStep);
}

function integrateCardSpring(card, target, omega, zeta, dt) {
  const k = omega * omega;
  const d = 2 * zeta * omega;
  const steps = Math.max(1, Math.ceil(dt / SUB_STEP));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    for (const axis of AXES) {
      const vel = card.v[axis] + (k * (target[axis] - card[axis]) - d * card.v[axis]) * h;
      card.v[axis] = vel;
      card[axis] += vel * h;
    }
  }
}

function stepScalar(value, velocity, target, omega, zeta, dt) {
  const k = omega * omega;
  const d = 2 * zeta * omega;
  const steps = Math.max(1, Math.ceil(dt / SUB_STEP));
  const h = dt / steps;
  let x = value;
  let v = velocity;
  for (let i = 0; i < steps; i++) {
    v += (k * (target - x) - d * v) * h;
    x += v * h;
  }
  return [x, v];
}

/**
 * Dek 8 kartu cuaca horizontal dengan mesin fisika pegas sub-step terinspirasi CardSwap:
 * kartu berbaris kiri-ke-kanan, setiap kartu bisa di-drag ke segala arah dengan momentum penuh,
 * kartu lain bergeser bergelombang mengisi slot, dan kartu ujung berpindah lewat belakang dek.
 */
function HeroWidgetCarousel({ autoplay = true, delay = AUTOPLAY_DELAY_MS }) {
  const total = HERO_WIDGET_CARDS.length;
  const rootRef = useRef(null);
  const slotRefs = useRef([]);
  const apiRef = useRef(null);
  const settingsRef = useRef({ autoplay, delay });

  useEffect(() => {
    settingsRef.current = { autoplay, delay };
  }, [autoplay, delay]);

  const [centerCardId, setCenterCardId] = useState(HERO_WIDGET_CARDS[CENTER_SLOT].id);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !total) return undefined;

    const deck = HERO_WIDGET_CARDS.map((cardData, index) => {
      const initial = getSlotTargets(index, 0);
      return {
        id: cardData.id,
        el: slotRefs.current[index],
        index,
        pos: index,
        from: index,
        hold: 0,
        nudge: 0,
        phase: 'rest',
        under: false,
        wrapStartX: initial.x,
        wrapStartY: initial.y,
        wrapStartO: initial.o,
        x: initial.x,
        y: initial.y,
        r: initial.r,
        s: initial.s,
        o: initial.o,
        v: { x: 0, y: 0, r: 0, s: 0, o: 0 },
      };
    });

    const state = {
      order: deck.map((c) => c.index),
      raf: 0,
      last: 0,
      timer: 0,
      hovered: false,
      overCard: false,
      inView: true,
      drag: null,
      dragged: false,
      spread: 0,
      spreadV: 0,
      px: 0,
      pxV: 0,
      py: 0,
      pyV: 0,
      tx: 0,
      ty: 0,
    };

    const writeCard = (card) => {
      const el = card.el;
      if (!el) return;

      const xPx = card.x + state.px * (card.under ? 0.35 : 1);
      const yPx = card.y + state.py * (card.under ? 0.35 : 1);
      el.style.transform = `translate3d(${xPx.toFixed(2)}px, ${yPx.toFixed(2)}px, 0px) rotate(${card.r.toFixed(3)}deg) scale(${card.s.toFixed(4)})`;

      let zIdx;
      if (card.phase === 'drag') {
        zIdx = 50;
      } else if (card.under) {
        zIdx = 2;
      } else {
        zIdx = 35 - Math.round(Math.abs(card.pos - CENTER_SLOT) * 5);
      }
      el.style.zIndex = String(zIdx);

      const clampedOp = clamp(card.o, 0, 1);
      el.style.opacity = clampedOp.toFixed(3);
      el.style.visibility = clampedOp <= 0.005 ? 'hidden' : 'visible';
      el.style.pointerEvents = clampedOp < 0.05 ? 'none' : 'auto';
    };

    const computeTarget = (card, time) => {
      if (card.phase === 'wrap') {
        const dest = getSlotTargets(card.pos, state.spread);
        const span = Math.abs(dest.x - card.wrapStartX) || 1;
        const progress = clamp(Math.abs(card.x - card.wrapStartX) / span, 0, 1);
        const arc = Math.sin(progress * Math.PI);
        return {
          x: dest.x,
          y: lerp(card.wrapStartY, dest.y, progress) - arc * 26,
          r: dest.r,
          s: Math.max(0.54, dest.s - arc * 0.24),
          o: Math.max(0, lerp(card.wrapStartO, dest.o, progress) * (1 - arc * 0.55)),
        };
      }

      const activePos = (time < card.hold ? card.from : card.pos) + card.nudge;
      return getSlotTargets(activePos, state.spread);
    };

    const frame = (time) => {
      state.raf = 0;
      const dt = state.last ? Math.min(0.05, (time - state.last) / 1000) : 1 / 60;
      state.last = time;

      const restOmega = TAU * 1.38 * SPRING_SPEED;
      const restZeta = 1 - 0.58 * SPRING_BOUNCE;
      const wrapOmega = TAU * 1.15 * SPRING_SPEED;
      const wrapZeta = 0.96;

      let busy = false;
      const spreadTarget = state.hovered ? HOVER_SPREAD : 0;
      [state.spread, state.spreadV] = stepScalar(state.spread, state.spreadV, spreadTarget, TAU * 1.3, 0.9, dt);
      [state.px, state.pxV] = stepScalar(state.px, state.pxV, state.tx, TAU * 1.1, 1, dt);
      [state.py, state.pyV] = stepScalar(state.py, state.pyV, state.ty, TAU * 1.1, 1, dt);

      if (
        Math.abs(state.spread - spreadTarget) > 0.0005 ||
        Math.abs(state.spreadV) > 0.0005 ||
        Math.abs(state.px - state.tx) > 0.05 ||
        Math.abs(state.py - state.ty) > 0.05 ||
        Math.abs(state.pxV) + Math.abs(state.pyV) > 0.05
      ) {
        busy = true;
      }

      for (const card of deck) {
        if (card.phase === 'drag') {
          busy = true;
          writeCard(card);
          continue;
        }

        const target = computeTarget(card, time);
        const isWrapping = card.phase === 'wrap';
        integrateCardSpring(
          card,
          target,
          isWrapping ? wrapOmega : restOmega,
          isWrapping ? wrapZeta : restZeta,
          dt
        );

        if (isWrapping) {
          const span = Math.abs(target.x - card.wrapStartX) || 1;
          const progress = Math.abs(card.x - card.wrapStartX) / span;
          if (progress >= 0.92 && Math.abs(target.x - card.x) < 22) {
            card.under = false;
            card.phase = 'rest';
          } else {
            busy = true;
          }
        }

        if (card.hold > time || card.phase !== 'rest') busy = true;

        for (const axis of AXES) {
          const limit = axis === 'o' || axis === 's' ? 0.002 : 0.04;
          if (Math.abs(target[axis] - card[axis]) > limit || Math.abs(card.v[axis]) > limit) {
            busy = true;
          }
        }

        writeCard(card);
      }

      if (busy) {
        state.raf = requestAnimationFrame(frame);
      } else {
        state.last = 0;
      }
    };

    const wake = () => {
      if (!state.raf) state.raf = requestAnimationFrame(frame);
    };

    const isPaused = () => {
      const s = settingsRef.current;
      return (
        !s.autoplay ||
        total < 2 ||
        state.overCard ||
        Boolean(state.drag) ||
        !state.inView ||
        (typeof document !== 'undefined' && document.visibilityState === 'hidden')
      );
    };

    const schedule = () => {
      clearTimeout(state.timer);
      state.timer = 0;
      if (isPaused()) return;
      state.timer = window.setTimeout(() => {
        state.timer = 0;
        shift(-1);
      }, Math.max(800, settingsRef.current.delay));
    };

    const shift = (stepsRight, releasedCardIndex = -1) => {
      const normalized = ((stepsRight % total) + total) % total;
      if (normalized === 0) return false;

      const time = performance.now();
      const wrapThreshold = Math.floor((total - 1) / 2);

      state.order = [
        ...state.order.slice(total - normalized),
        ...state.order.slice(0, total - normalized),
      ];

      state.order.forEach((cardIndex, newPos) => {
        const card = deck[cardIndex];
        const oldPos = card.pos;
        card.nudge = 0;
        if (oldPos === newPos && card.phase === 'rest') return;

        card.from = oldPos;
        card.pos = newPos;

        const didWrap = Math.abs(newPos - oldPos) > wrapThreshold;
        if (didWrap) {
          card.phase = 'wrap';
          card.under = true;
          card.wrapStartX = card.x;
          card.wrapStartY = card.y;
          card.wrapStartO = card.o;
          card.hold = 0;
        } else {
          if (card.phase !== 'wrap') {
            card.phase = 'rest';
            card.under = false;
          }
          // Kartu yang baru dilepas langsung meluncur tanpa jeda; tetangganya mengikuti bergelombang
          card.hold =
            cardIndex === releasedCardIndex
              ? 0
              : time + Math.abs(newPos - CENTER_SLOT) * (24 / SPRING_SPEED);
        }
      });

      const newCenterIndex = state.order[CENTER_SLOT];
      setCenterCardId(deck[newCenterIndex].id);
      wake();
      schedule();
      return true;
    };

    const stopDragListeners = () => {
      window.removeEventListener('pointermove', onDragMove);
      window.removeEventListener('pointerup', onDragEnd);
      window.removeEventListener('pointercancel', onDragEnd);
      window.removeEventListener('blur', onDragBlur);
    };

    const onHoverMove = (event) => {
      if (event.pointerType === 'touch' || state.drag) return;
      const box = root.getBoundingClientRect();
      const nx = clamp(((event.clientX - box.left) / Math.max(1, box.width)) * 2 - 1, -1, 1);
      const ny = clamp(((event.clientY - box.top) / Math.max(1, box.height)) * 2 - 1, -1, 1);
      state.tx = nx * PARALLAX_STRENGTH;
      state.ty = ny * PARALLAX_STRENGTH * 0.5;
      state.hovered = true;
      const overCard = Boolean(event.target.closest?.('[data-deck-index]'));
      if (overCard !== state.overCard) {
        state.overCard = overCard;
        schedule();
      }
      wake();
    };

    const onHoverLeave = (event) => {
      if (event.pointerType === 'touch' || state.drag) return;
      state.hovered = false;
      state.overCard = false;
      state.tx = 0;
      state.ty = 0;
      schedule();
      wake();
    };

    const onDragMove = (event) => {
      const drag = state.drag;
      if (!drag) return;
      if (drag.pointerId !== undefined && event.pointerId !== undefined && event.pointerId !== drag.pointerId) {
        return;
      }

      drag.latestX = event.clientX;
      drag.latestY = event.clientY;
      const dx = drag.latestX - drag.startX;
      const dy = drag.latestY - drag.startY;
      const now = performance.now();

      drag.samples.push({ x: drag.latestX, y: drag.latestY, t: now });
      while (drag.samples.length > 2 && now - drag.samples[0].t > VELOCITY_WINDOW_MS) {
        drag.samples.shift();
      }

      const card = deck[drag.index];
      if (!drag.active && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
        drag.active = true;
        state.dragged = true;
        drag.offsetX = card.x - dx;
        drag.offsetY = card.y - dy;
        card.phase = 'drag';
        card.under = false;
        card.v = { x: 0, y: 0, r: 0, s: 0, o: 0 };
        if (drag.pointerId !== undefined) {
          try {
            drag.captureEl?.setPointerCapture?.(drag.pointerId);
          } catch {
            // Abaikan jika browser/jsdom menolak capture pada event sintetis
          }
        }
      }

      if (drag.active) {
        const base = getSlotTargets(card.pos, state.spread);
        card.x = drag.offsetX + dx;
        card.y = drag.offsetY + dy;
        card.r = clamp(base.r + dx * 0.04, -18, 18);
        card.s = Math.max(base.s, 1.04);
        card.o = 1;

        // Efek antisipasi halus pada tetangga kiri/kanan saat kartu ditarik
        const nudgeVal = clamp(dx / CARD_STEP_PX, -1, 1) * 0.14;
        deck.forEach((other) => {
          if (other.index !== card.index && other.phase === 'rest') {
            const dist = Math.abs(other.pos - card.pos);
            other.nudge = dist === 1 ? nudgeVal : 0;
          }
        });

        writeCard(card);
        wake();
      }
    };

    const finishDrag = (endEvent) => {
      const drag = state.drag;
      if (!drag) return;
      if (
        endEvent &&
        drag.pointerId !== undefined &&
        endEvent.pointerId !== undefined &&
        endEvent.pointerId !== drag.pointerId
      ) {
        return;
      }

      state.drag = null;
      stopDragListeners();
      drag.captureEl?.removeEventListener('lostpointercapture', finishDrag);
      if (drag.pointerId !== undefined) {
        try {
          if (drag.captureEl?.hasPointerCapture?.(drag.pointerId)) {
            drag.captureEl.releasePointerCapture(drag.pointerId);
          }
        } catch {
          // Abaikan jika capture sudah dilepas
        }
      }

      const card = deck[drag.index];
      if (!drag.active) {
        schedule();
        return;
      }

      deck.forEach((c) => {
        c.nudge = 0;
      });

      const isPointerUp = endEvent?.type === 'pointerup';
      const endX = isPointerUp && typeof endEvent.clientX === 'number' ? endEvent.clientX : drag.latestX;
      const endY = isPointerUp && typeof endEvent.clientY === 'number' ? endEvent.clientY : drag.latestY;
      const finalDx = endX - drag.startX;
      const finalDy = endY - drag.startY;

      const now = performance.now();
      const recent = drag.samples.filter((sample) => now - sample.t <= VELOCITY_WINDOW_MS);
      let vx = 0;
      let vy = 0;
      if (recent.length >= 2) {
        const first = recent[0];
        const lastSample = recent[recent.length - 1];
        const dt = lastSample.t - first.t;
        if (dt >= 8) {
          vx = clamp(((lastSample.x - first.x) / dt) * 1000, -1100, 1100);
          vy = clamp(((lastSample.y - first.y) / dt) * 1000, -900, 900);
        }
      }

      card.v.x = vx * 0.45;
      card.v.y = vy * 0.45;
      card.phase = 'rest';

      const steps = computeDragSteps(finalDx, finalDy, vx, total);
      const didShift = steps !== 0 && shift(steps, drag.index);

      if (!didShift) {
        wake();
        schedule();
      }

      window.requestAnimationFrame(() => {
        state.dragged = false;
      });
    };

    const onDragEnd = (event) => finishDrag(event);
    const onDragBlur = () => finishDrag({ type: 'blur' });

    const onDown = (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      const targetEl = event.target.closest?.('[data-deck-index]');
      if (!targetEl || !root.contains(targetEl)) return;

      if (state.drag) {
        finishDrag({ type: 'pointercancel', pointerId: state.drag.pointerId });
      }

      state.dragged = false;
      const index = Number(targetEl.getAttribute('data-deck-index'));
      state.drag = {
        pointerId: event.pointerId,
        index,
        captureEl: targetEl,
        startX: event.clientX,
        startY: event.clientY,
        latestX: event.clientX,
        latestY: event.clientY,
        offsetX: 0,
        offsetY: 0,
        active: false,
        samples: [{ x: event.clientX, y: event.clientY, t: performance.now() }],
      };

      window.addEventListener('pointermove', onDragMove);
      window.addEventListener('pointerup', onDragEnd);
      window.addEventListener('pointercancel', onDragEnd);
      window.addEventListener('blur', onDragBlur);
      targetEl.addEventListener('lostpointercapture', finishDrag);
      schedule();
    };

    const onClick = (event) => {
      if (state.dragged) {
        state.dragged = false;
        return;
      }
      const targetEl = event.target.closest?.('[data-deck-index]');
      if (!targetEl || !root.contains(targetEl)) return;
      const index = Number(targetEl.getAttribute('data-deck-index'));
      const pos = deck[index].pos;
      if (pos !== CENTER_SLOT) {
        shift(CENTER_SLOT - pos);
      }
    };

    const onVisibility = () => schedule();

    apiRef.current = {
      shiftLeft: () => shift(1),
      shiftRight: () => shift(-1),
      syncSettings: () => schedule(),
    };

    deck.forEach((card) => writeCard(card));

    let intersectionObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver((entries) => {
        state.inView = entries[entries.length - 1]?.isIntersecting ?? true;
        schedule();
      });
      intersectionObserver.observe(root);
    }

    root.addEventListener('pointermove', onHoverMove);
    root.addEventListener('pointerleave', onHoverLeave);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', onVisibility);
    schedule();

    return () => {
      cancelAnimationFrame(state.raf);
      clearTimeout(state.timer);
      stopDragListeners();
      intersectionObserver?.disconnect();
      root.removeEventListener('pointermove', onHoverMove);
      root.removeEventListener('pointerleave', onHoverLeave);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibility);
      apiRef.current = null;
    };
  }, [total]);

  useEffect(() => {
    apiRef.current?.syncSettings?.();
  }, [autoplay, delay]);

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      apiRef.current?.shiftLeft();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      apiRef.current?.shiftRight();
    }
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative w-full max-w-[1400px] mx-auto pt-2 pb-2 focus-visible:outline-2 focus-visible:outline-white rounded-2xl"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Dek kartu pratinjau cuaca SkyRadar, seret kartu ke segala arah untuk menggeser atau klik kartu ke tengah"
    >
      <div className="relative h-[272px] sm:h-[296px] w-full flex items-center justify-center touch-none select-none overflow-x-clip overflow-y-visible">
        {HERO_WIDGET_CARDS.map((card, index) => {
          const isCenter = centerCardId === card.id;
          return (
            <button
              key={card.id}
              type="button"
              ref={(node) => {
                slotRefs.current[index] = node;
              }}
              data-deck-index={index}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              aria-label={`Tampilkan kartu ${card.title}: ${card.subtitle}, ${card.value}`}
              aria-pressed={isCenter}
              style={CARD_WRAPPER_STYLE}
              className="absolute cursor-grab active:cursor-grabbing rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <HeroWidgetCard card={card} isActive={isCenter} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

HeroWidgetCarousel.propTypes = {
  autoplay: PropTypes.bool,
  delay: PropTypes.number,
};

export default HeroWidgetCarousel;
