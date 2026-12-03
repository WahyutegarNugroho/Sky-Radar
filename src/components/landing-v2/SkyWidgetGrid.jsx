import { useState, useEffect, useRef, useId } from 'react';
import PropTypes from 'prop-types';
import { motion, useMotionValue, animate } from 'framer-motion';
import { Sun, Wind, Droplets, Eye, Moon, Gauge, Compass, ShieldCheck } from 'lucide-react';
import { useHasMounted } from '@/hooks/useHasMounted';

const DATA_SPRING = { type: 'spring', stiffness: 160, damping: 24, mass: 0.85 };

const DROPLET_GRID = [
  [0, 0, 0, 1, 0, 0, 0],
  [0, 0, 1, 1, 1, 0, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 0],
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [0, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 1, 1, 0, 0],
];

const COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => idx * 15);
const UV_ARC_SEGMENTS = [
  { color: '#22C55E', startDeg: -210, endDeg: -162 },
  { color: '#EAB308', startDeg: -156, endDeg: -108 },
  { color: '#F97316', startDeg: -102, endDeg: -54 },
  { color: '#EC4899', startDeg: -48, endDeg: 0 },
  { color: '#A855F7', startDeg: 6, endDeg: 30 },
];

const round2 = (n) => Math.round(n * 100) / 100;

function polarToCartesian(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: round2(cx + r * Math.cos(rad)),
    y: round2(cy + r * Math.sin(rad)),
  };
}

const UV_ZERO_DOT = polarToCartesian(44, 44, 32, -210);

/**
 * Memutar elemen SVG secara presisi di sekitar titik pusat (cx, cy) menggunakan
 * atribut native SVG `transform="rotate(deg cx cy)"` agar bebas bug transform-box di browser.
 */
function SvgRotateGroup({ angle, cx, cy, canAnimate, children }) {
  const gRef = useRef(null);
  const mv = useMotionValue(angle);
  const prevRef = useRef(angle);

  useEffect(() => {
    if (!canAnimate || prevRef.current === angle) {
      prevRef.current = angle;
      gRef.current?.setAttribute('transform', `rotate(${round2(angle)} ${cx} ${cy})`);
      return undefined;
    }
    prevRef.current = angle;
    const controls = animate(mv, angle, {
      ...DATA_SPRING,
      onUpdate: (latest) => {
        gRef.current?.setAttribute('transform', `rotate(${latest.toFixed(2)} ${cx} ${cy})`);
      },
    });
    return () => controls.stop();
  }, [angle, cx, cy, canAnimate, mv]);

  return (
    <g ref={gRef} transform={`rotate(${round2(angle)} ${cx} ${cy})`}>
      {children}
    </g>
  );
}

SvgRotateGroup.propTypes = {
  angle: PropTypes.number.isRequired,
  cx: PropTypes.number.isRequired,
  cy: PropTypes.number.isRequired,
  canAnimate: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
};

function describeArc(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg <= 180 ? 0 : 1;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Menginterpolasi angka secara halus saat data cuaca berubah (scroll atau klik).
 */
function AnimatedNumber({ value }) {
  const numericTarget = Number(value);
  const isNumeric = Number.isFinite(numericTarget);
  const spanRef = useRef(null);
  const mv = useMotionValue(isNumeric ? numericTarget : 0);
  const prevTargetRef = useRef(numericTarget);

  useEffect(() => {
    if (!isNumeric) {
      if (spanRef.current) spanRef.current.textContent = String(value);
      return undefined;
    }
    if (prevTargetRef.current === numericTarget) return undefined;
    prevTargetRef.current = numericTarget;

    const controls = animate(mv, numericTarget, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (spanRef.current) {
          spanRef.current.textContent = String(Math.round(latest));
        }
      },
    });
    return () => controls.stop();
  }, [value, isNumeric, numericTarget, mv]);

  return <span ref={spanRef}>{value}</span>;
}

AnimatedNumber.propTypes = {
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
};

function getActivityPercent(uvValue) {
  if (uvValue <= 0) return 6;
  if (uvValue <= 2) return 26;
  if (uvValue <= 5) return 58;
  return 86;
}

function parseMinutes(text) {
  const match = String(text).match(/^(\d+)\s*(.*)$/);
  if (!match) return { num: null, suffix: text };
  return { num: Number(match[1]), suffix: match[2] };
}

/**
 * Grid 2x4 kartu telemetri kaca transparan (ATM dari referensi):
 * tiap perpindahan cuaca via scroll atau klik memicu animasi angka, gauge UV,
 * equalizer AQI, dial kompas angin, kurva tekanan, matriks tetes air, dan kabut jarak pandang.
 */
function SkyWidgetGrid({ sceneId, metrics }) {
  const canAnimate = useHasMounted();
  const uid = useId();
  const windAngleRef = useRef(metrics.wind.angle);
  const [displayWindAngle, setDisplayWindAngle] = useState(metrics.wind.angle);

  useEffect(() => {
    const prev = windAngleRef.current;
    const delta = ((((metrics.wind.angle - prev) % 360) + 540) % 360) - 180;
    if (delta === 0) return undefined;
    const next = prev + delta;
    windAngleRef.current = next;
    const rafId = requestAnimationFrame(() => {
      setDisplayWindAngle(next);
    });
    return () => cancelAnimationFrame(rafId);
  }, [metrics.wind.angle]);
  const uvClamped = Math.max(0, Math.min(11, metrics.uv.value));
  const uvSweepDeg = round2((uvClamped / 11) * 240);
  const uvDotColor =
    uvClamped >= 6 ? '#F97316' : uvClamped >= 3 ? '#EAB308' : '#22C55E';

  const aqiRatio = Math.max(0, Math.min(1, metrics.aqi.value / 100));
  const aqiFilledTicks = Math.max(2, Math.round(aqiRatio * 14));
  const aqiBarColor = metrics.aqi.value <= 50 ? '#10B981' : '#F59E0B';
  const aqiMinBar = Math.min(...metrics.aqi.bars);
  const aqiMaxBar = Math.max(...metrics.aqi.bars);
  const aqiSpanBar = Math.max(4, aqiMaxBar - aqiMinBar);
  const aqiAbsScale = Math.min(1, metrics.aqi.value / 70);

  const pressureNum = Number(metrics.pressure.value) || 1010;
  // Tekanan tinggi (>1010) menanjak ke atas kanan; tekanan rendah (<1010) melandai turun
  const pressureDelta = Math.max(-5, Math.min(5, (pressureNum - 1010) * 1.1));
  const pressureStartY = round2(11 + pressureDelta * 0.6);
  const pressureCtrlY = 11;
  const pressureEndY = round2(11 - pressureDelta);
  const pressureCurvePath = `M 4 ${pressureStartY} Q 54 ${pressureCtrlY} 104 ${pressureEndY}`;

  const visibilityKm = Number(metrics.visibility.value) || 10;
  const fogOpacity = round2(Math.max(0.18, Math.min(0.85, 1 - visibilityKm / 18)));

  const humidityFilledRows = Math.round((metrics.humidity.value / 100) * DROPLET_GRID.length);
  const parsedActivity = parseMinutes(metrics.activity.value);

  const cardClass =
    'bg-white/75 backdrop-blur-md text-[#0B1424] border border-white/75 rounded-[22px] p-3.5 shadow-[0_12px_28px_-10px_rgba(11,20,36,0.20)] flex flex-col justify-between gap-1.5 transition-colors duration-300';
  const headerClass =
    'flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-700';

  const enterInitial = canAnimate ? { opacity: 0.45, y: 3 } : false;
  const fadeTransition = canAnimate
    ? { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
    : { duration: 0 };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
      {/* 1. Indeks UV (Busur Pelangi + Knob Animasi) */}
      <div className={cardClass}>
        <div className={headerClass}>
          <Sun className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
          <span>Indeks UV</span>
        </div>

        <div className="relative flex flex-col items-center justify-center pt-0.5">
          <svg viewBox="0 0 88 64" className="w-[92px] h-[64px] overflow-visible" aria-hidden="true">
            {UV_ARC_SEGMENTS.map((seg, i) => (
              <path
                key={i}
                d={describeArc(44, 44, 32, seg.startDeg, seg.endDeg)}
                fill="none"
                stroke={seg.color}
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.88"
              />
            ))}
            <SvgRotateGroup angle={uvSweepDeg} cx={44} cy={44} canAnimate={canAnimate}>
              <circle
                cx={UV_ZERO_DOT.x}
                cy={UV_ZERO_DOT.y}
                r="4.5"
                fill="#FFFFFF"
                stroke={uvDotColor}
                strokeWidth="2.5"
                className="transition-colors duration-300"
              />
            </SvgRotateGroup>
          </svg>
          <div className="absolute top-5 flex flex-col items-center tabular-nums">
            <span className="text-2xl font-bold leading-none">
              <AnimatedNumber value={metrics.uv.value} />
            </span>
          </div>
          <motion.span
            key={`uv-lvl-${sceneId}`}
            initial={enterInitial}
            animate={{ opacity: 1, y: 0 }}
            transition={fadeTransition}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900/8 text-[11px] font-semibold text-slate-800 -mt-1"
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: uvDotColor }}
              aria-hidden="true"
            />
            {metrics.uv.level}
          </motion.span>
        </div>
      </div>

      {/* 2. Aktivitas Luar / Paparan Aman */}
      <div className={cardClass}>
        <div className={headerClass}>
          <ShieldCheck className="w-3.5 h-3.5 text-[#1D55E0]" aria-hidden="true" />
          <span>{metrics.activity.label}</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-2xl font-bold tracking-tight tabular-nums leading-none">
            {parsedActivity.num !== null ? (
              <>
                <AnimatedNumber value={parsedActivity.num} />{' '}
                <span className="text-sm font-semibold text-slate-700">{parsedActivity.suffix}</span>
              </>
            ) : (
              <motion.span
                key={`act-val-${sceneId}`}
                initial={enterInitial}
                animate={{ opacity: 1, y: 0 }}
                transition={fadeTransition}
              >
                {metrics.activity.value}
              </motion.span>
            )}
          </p>

          <div className="w-full h-1.5 rounded-full bg-slate-900/10 overflow-hidden" aria-hidden="true">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
              initial={false}
              animate={{ width: `${getActivityPercent(metrics.uv.value)}%` }}
              transition={canAnimate ? DATA_SPRING : { duration: 0 }}
            />
          </div>

          <motion.p
            key={`act-note-${sceneId}`}
            initial={enterInitial}
            animate={{ opacity: 1, y: 0 }}
            transition={fadeTransition}
            className="text-xs text-slate-700 leading-snug line-clamp-2"
          >
            {metrics.activity.note}
          </motion.p>
        </div>
      </div>

      {/* 3. Kualitas Udara (Mini Segmented Gauge + Equalizer Bar Animasi) */}
      <div className={cardClass}>
        <div className={headerClass}>
          <Gauge className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>Kualitas Udara</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="relative w-16 h-11 flex items-end justify-center shrink-0">
            <svg viewBox="0 0 64 42" className="w-16 h-11 overflow-visible" aria-hidden="true">
              {Array.from({ length: 14 }, (_, idx) => {
                const deg = -180 + (idx / 13) * 180;
                const p1 = polarToCartesian(32, 36, 22, deg);
                const p2 = polarToCartesian(32, 36, 28, deg);
                const active = idx < aqiFilledTicks;
                return (
                  <line
                    key={idx}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={active ? aqiBarColor : 'rgba(15, 23, 42, 0.14)'}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    className="transition-colors duration-300"
                    style={{ transitionDelay: `${idx * 18}ms` }}
                  />
                );
              })}
            </svg>
            <span className="absolute bottom-0 text-base font-bold leading-none tabular-nums">
              <AnimatedNumber value={metrics.aqi.value} />
            </span>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">Kondisi</p>
            <motion.p
              key={`aqi-st-${sceneId}`}
              initial={enterInitial}
              animate={{ opacity: 1, y: 0 }}
              transition={fadeTransition}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-900"
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: aqiBarColor }}
                aria-hidden="true"
              />
              {metrics.aqi.status}
            </motion.p>
          </div>
        </div>

        <div className="flex items-end gap-[3px] h-6 pt-0.5" aria-hidden="true">
          {metrics.aqi.bars.map((val, idx) => {
            const rel = (val - aqiMinBar) / aqiSpanBar;
            const barPct = round2(28 + rel * 44 + aqiAbsScale * 24);
            return (
              <motion.span
                key={idx}
                className="flex-1 rounded-full"
                style={{ backgroundColor: aqiBarColor, opacity: 0.85 }}
                initial={false}
                animate={{ height: `${Math.max(28, Math.min(100, barPct))}%` }}
                transition={
                  canAnimate
                    ? { ...DATA_SPRING, delay: idx * 0.015 }
                    : { duration: 0 }
                }
              />
            );
          })}
        </div>
      </div>

      {/* 4. Angin + Dial Kompas 24-Tick */}
      <div className={cardClass}>
        <div className={headerClass}>
          <Wind className="w-3.5 h-3.5 text-[#1D55E0]" aria-hidden="true" />
          <span>Angin</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="tabular-nums">
            <p className="text-2xl font-bold leading-none">
              <AnimatedNumber value={metrics.wind.speed} />
            </p>
            <p className="text-xs font-medium text-slate-700 mt-0.5">{metrics.wind.unit}</p>
          </div>

          <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
            {COMPASS_TICKS.map((deg) => {
              const p1 = polarToCartesian(32, 32, deg % 90 === 0 ? 22 : 25, deg);
              const p2 = polarToCartesian(32, 32, 28, deg);
              return (
                <line
                  key={deg}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="rgba(15,23,42,0.28)"
                  strokeWidth={deg % 90 === 0 ? '1.3' : '0.8'}
                />
              );
            })}
            <text x="32" y="13" textAnchor="middle" fontSize="6" fontWeight="700" fill="#0B1424">U</text>
            <text x="53" y="34" textAnchor="middle" fontSize="6" fontWeight="700" fill="#475569">T</text>
            <text x="32" y="56" textAnchor="middle" fontSize="6" fontWeight="700" fill="#475569">S</text>
            <text x="11" y="34" textAnchor="middle" fontSize="6" fontWeight="700" fill="#475569">B</text>
            <SvgRotateGroup angle={displayWindAngle} cx={32} cy={32} canAnimate={canAnimate}>
              <polygon points="32,19 37,40 32,36 27,40" fill="#3B82F6" />
            </SvgRotateGroup>
          </svg>
        </div>

        <p className="text-[11px] font-medium text-slate-700 tabular-nums">
          Arah {metrics.wind.dir} &middot; Hembusan <AnimatedNumber value={metrics.wind.gusts} /> km/jam
        </p>
      </div>

      {/* 5. Tekanan Udara + Garis Tren Animasi */}
      <div className={cardClass}>
        <div className={headerClass}>
          <Compass className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
          <span>Tekanan</span>
        </div>

        <p className="text-2xl font-bold tracking-tight tabular-nums leading-none">
          <AnimatedNumber value={pressureNum} />{' '}
          <span className="text-xs font-semibold text-slate-700">{metrics.pressure.unit}</span>
        </p>

        <svg viewBox="0 0 112 22" className="w-full h-5" aria-hidden="true">
          <line
            x1="4"
            y1="11"
            x2="108"
            y2="11"
            stroke="rgba(15,23,42,0.22)"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />
          <motion.path
            d={pressureCurvePath}
            fill="none"
            stroke="#0B1424"
            strokeWidth="1.8"
            strokeLinecap="round"
            initial={false}
            animate={{ d: pressureCurvePath }}
            transition={canAnimate ? DATA_SPRING : { duration: 0 }}
          />
          <motion.circle
            cx="104"
            cy={pressureEndY}
            r="3"
            fill="#0B1424"
            initial={false}
            animate={{ cy: pressureEndY }}
            transition={canAnimate ? DATA_SPRING : { duration: 0 }}
          />
        </svg>
      </div>

      {/* 6. Kelembapan + Matriks Tetes Air Animasi */}
      <div className={cardClass}>
        <div className={headerClass}>
          <Droplets className="w-3.5 h-3.5 text-[#0369A1]" aria-hidden="true" />
          <span>Kelembapan</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-2xl font-bold tabular-nums leading-none">
              <AnimatedNumber value={metrics.humidity.value} />
              <span className="text-sm font-semibold">%</span>
            </p>
            <p className="text-[11px] text-slate-700 tabular-nums mt-1.5">
              Titik embun <AnimatedNumber value={metrics.humidity.dewPoint} />&deg;C
            </p>
          </div>

          <div className="flex flex-col gap-[2.5px] shrink-0" aria-hidden="true">
            {DROPLET_GRID.map((row, rowIdx) => {
              const rowFromBottom = DROPLET_GRID.length - rowIdx;
              const isFilled = rowFromBottom <= humidityFilledRows;
              return (
                <div key={rowIdx} className="flex gap-[2.5px]">
                  {row.map((cell, colIdx) =>
                    cell ? (
                      <motion.span
                        key={colIdx}
                        className="w-1.5 h-1.5 rounded-full"
                        initial={false}
                        animate={{
                          backgroundColor: isFilled ? '#2563EB' : 'rgba(37, 99, 235, 0.16)',
                          scale: isFilled ? 1 : 0.85,
                        }}
                        transition={
                          canAnimate
                            ? { duration: 0.3, delay: (DROPLET_GRID.length - rowIdx) * 0.02 }
                            : { duration: 0 }
                        }
                      />
                    ) : (
                      <span key={colIdx} className="w-1.5 h-1.5" />
                    )
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7. Jarak Pandang + Siluet Pegunungan & Kabut Dinamis */}
      <div className={cardClass}>
        <div className={headerClass}>
          <Eye className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
          <span>Jarak Pandang</span>
        </div>

        <p className="text-2xl font-bold tracking-tight tabular-nums leading-none">
          <AnimatedNumber value={visibilityKm} />{' '}
          <span className="text-xs font-semibold text-slate-700">{metrics.visibility.unit}</span>
        </p>

        <div className="relative w-full h-7 rounded-lg bg-slate-900/6 overflow-hidden" aria-hidden="true">
          <svg viewBox="0 0 120 28" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 28 L18 14 L38 22 L62 8 L88 20 L108 12 L120 19 L120 28 Z" fill="#94A3B8" opacity="0.55" />
            <path d="M0 28 L24 18 L48 24 L76 13 L102 22 L120 17 L120 28 Z" fill="#64748B" opacity="0.65" />
          </svg>
          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/55 to-transparent"
            initial={false}
            animate={{ opacity: fogOpacity }}
            transition={canAnimate ? { duration: 0.45 } : { duration: 0 }}
          />
        </div>
      </div>

      {/* 8. Fase Bulan + Bola Bulan 3D */}
      <div className={cardClass}>
        <div className="flex items-center justify-between gap-1">
          <div className={headerClass}>
            <Moon className="w-3.5 h-3.5 text-slate-800" aria-hidden="true" />
            <span>Fase Bulan</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-slate-900/8 text-[10px] font-semibold text-slate-800">
            &uarr; Naik
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-base font-bold leading-tight">{metrics.moon.phase}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mt-1">
              Iluminasi
            </p>
            <p className="text-lg font-bold tabular-nums leading-none">
              <AnimatedNumber value={metrics.moon.illumination} />%
            </p>
          </div>

          <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
            <defs>
              <radialGradient id={`${uid}-moon`} cx="62%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#F1F5F9" />
                <stop offset="68%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#64748B" />
              </radialGradient>
            </defs>
            <circle cx="24" cy="24" r="20" fill={`url(#${uid}-moon)`} />
            <circle cx="19" cy="18" r="3" fill="#94A3B8" opacity="0.45" />
            <circle cx="29" cy="29" r="2.2" fill="#94A3B8" opacity="0.4" />
            <circle cx="27" cy="15" r="1.5" fill="#94A3B8" opacity="0.35" />
            <path d="M12 7 A20 20 0 0 0 12 41 A13 20 0 0 1 12 7 Z" fill="#0F172A" opacity="0.72" />
          </svg>
        </div>
      </div>
    </div>
  );
}

SkyWidgetGrid.propTypes = {
  sceneId: PropTypes.string.isRequired,
  metrics: PropTypes.shape({
    uv: PropTypes.object.isRequired,
    activity: PropTypes.object.isRequired,
    aqi: PropTypes.object.isRequired,
    wind: PropTypes.object.isRequired,
    pressure: PropTypes.object.isRequired,
    humidity: PropTypes.object.isRequired,
    visibility: PropTypes.object.isRequired,
    moon: PropTypes.object.isRequired,
  }).isRequired,
};

export default SkyWidgetGrid;
