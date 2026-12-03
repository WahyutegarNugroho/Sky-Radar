import React, { useState, useRef } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { WEATHER_SCENES } from './weatherScenes';
import WeatherSkyCanvas from './WeatherSkyCanvas';
import SkyPhoneMockup from './SkyPhoneMockup';
import SkyWidgetGrid from './SkyWidgetGrid';

/**
 * Stage showcase 6 kondisi cuaca (Cerah hingga Malam Hujan):
 * dilengkapi sliding pill spring (layoutId), garis progres vertikal,
 * serta transisi langit/mockup/widget yang sinkron saat scroll atau klik.
 */
function SkyShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef(null);
  const lastScrollBucketRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const bucket = Math.min(
      WEATHER_SCENES.length - 1,
      Math.max(0, Math.floor(progress * (WEATHER_SCENES.length - 0.001)))
    );
    if (bucket !== lastScrollBucketRef.current) {
      lastScrollBucketRef.current = bucket;
      setActiveIndex(bucket);
    }
  });

  const activeScene = WEATHER_SCENES[activeIndex];
  const progressRatio = activeIndex / Math.max(1, WEATHER_SCENES.length - 1);

  return (
    <section
      id="sky-showcase"
      ref={sectionRef}
      aria-labelledby="sky-showcase-heading"
      className="relative w-full lg:min-h-[460vh]"
    >
      {/* Veil kosinus alpha #FBFCFE -> transparan langsung di atas kanvas WebGL agar melarut sempurna tanpa garis atau pita warna */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-28 sm:h-36 z-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(251, 252, 254, 1) 0%, rgba(251, 252, 254, 0.96) 10%, rgba(251, 252, 254, 0.85) 24%, rgba(251, 252, 254, 0.66) 38%, rgba(251, 252, 254, 0.44) 52%, rgba(251, 252, 254, 0.24) 68%, rgba(251, 252, 254, 0.09) 84%, rgba(251, 252, 254, 0) 100%)',
        }}
      />

      <div className="relative lg:sticky lg:top-0 w-full min-h-screen flex items-center pt-16 pb-10 lg:pt-18 lg:pb-14 overflow-hidden">
        <WeatherSkyCanvas
          weatherType={activeScene.weatherType}
          skyStops={activeScene.skyStops}
          cloudLight={activeScene.cloudLight}
          cloudShadow={activeScene.cloudShadow}
          cloudCover={activeScene.cloudCover}
          sunBeams={false}
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Heading + Animated 6-Weather Stepper */}
            <div className="lg:col-span-4 flex flex-col">
              <p className="text-sm font-medium text-white/90 mb-2">
                Simulasi Atmosfer Langit
              </p>
              <h2
                id="sky-showcase-heading"
                className="text-3xl sm:text-5xl font-bold tracking-tight leading-none text-white mb-4 drop-shadow-sm"
              >
                Langit yang bergerak mengikuti cuaca.
              </h2>
              <p className="text-sm sm:text-base text-white/95 leading-relaxed mb-4">
                Gulir halaman atau pilih kondisi di bawah untuk melihat perubahan awan, hujan, dan kondisi cuaca tiap kota.
              </p>

              <div
                className="relative bg-white/85 rounded-2xl p-2 border border-white shadow-xl flex flex-col gap-1"
                role="group"
                aria-label="Pilih simulasi kondisi cuaca"
              >
                {/* Vertical connector rail behind dots */}
                <div
                  className="pointer-events-none absolute left-[27px] top-7 bottom-7 w-0.5 bg-slate-300/80 z-0"
                  aria-hidden="true"
                >
                  <motion.div
                    className="w-full bg-[#2A62F4] origin-top rounded-full"
                    initial={false}
                    animate={{ height: `${Math.round(progressRatio * 100)}%` }}
                    transition={{ type: 'spring', stiffness: 240, damping: 28 }}
                  />
                </div>

                {WEATHER_SCENES.map((scene, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-pressed={isActive}
                      className={`relative z-10 w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D55E0] ${
                        isActive
                          ? 'text-[#0B1424] font-semibold'
                          : 'text-[#0B1424]/85 hover:bg-white/50 font-medium'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeWeatherPill"
                          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                          className="absolute inset-0 rounded-xl bg-white shadow-sm -z-10"
                          aria-hidden="true"
                        />
                      )}

                      <span className="inline-flex items-center gap-3 text-sm sm:text-base">
                        <span
                          className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 transition-colors duration-300 ${
                            isActive
                              ? 'bg-[#2A62F4] border-[#2A62F4]'
                              : 'bg-white border-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{scene.label}</span>
                      </span>

                      <span className="text-xs font-medium tabular-nums text-slate-600 shrink-0">
                        {scene.city} &middot; {scene.temp}&deg;
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Center: Dynamic Phone Mockup */}
            <div className="lg:col-span-4 flex justify-center">
              <SkyPhoneMockup scene={activeScene} />
            </div>

            {/* Right: 2x4 Telemetry Widgets */}
            <div className="lg:col-span-4">
              <SkyWidgetGrid sceneId={activeScene.id} metrics={activeScene.metrics} />
            </div>
          </div>
        </div>

      </div>

      {/* Veil kosinus alpha transparan -> #FBFCFE di luar stage sticky agar pertemuan bawah mulus 100% tanpa garis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 sm:h-36 lg:h-40 z-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(251, 252, 254, 0) 0%, rgba(251, 252, 254, 0.035) 12%, rgba(251, 252, 254, 0.115) 24%, rgba(251, 252, 254, 0.24) 36%, rgba(251, 252, 254, 0.40) 48%, rgba(251, 252, 254, 0.58) 60%, rgba(251, 252, 254, 0.75) 72%, rgba(251, 252, 254, 0.89) 84%, rgba(251, 252, 254, 0.97) 93%, rgba(251, 252, 254, 1) 100%)',
        }}
      />
    </section>
  );
}

export default SkyShowcaseSection;
