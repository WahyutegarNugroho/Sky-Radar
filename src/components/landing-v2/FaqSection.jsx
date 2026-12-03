import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'Dari mana sumber data radar dan citra satelit SkyRadar?',
    a: 'Curah hujan diambil dari NASA GIBS GPM IMERG (interval 30 menit), citra awan inframerah dari satelit Himawari-9 (NASA GIBS Band 13), dan metrik suhu, angin, serta kualitas udara dari Open-Meteo.',
  },
  {
    q: 'Apakah saya harus membuat akun untuk memantau peta?',
    a: 'Tidak. Anda dapat langsung menekan Buka Peta Tanpa Login untuk melihat peta radar, satelit, dan prakiraan cuaca di seluruh lokasi.',
  },
  {
    q: 'Apa keuntungan masuk menggunakan akun SkyRadar?',
    a: 'Dengan akun, Anda dapat menyimpan bookmark beberapa kota sekaligus, membandingkan cuaca antar lokasi, serta menyimpan gaya peta dan ambang peringatan cuaca ke cloud.',
  },
  {
    q: 'Apakah SkyRadar hanya menampilkan cuaca untuk Jakarta?',
    a: 'Tidak. Anda dapat mencari kota mana pun lewat bilah pencarian atau menggeser peta ke seluruh wilayah Indonesia untuk melihat radar hujan, suhu, angin, dan kualitas udara.',
  },
];

/**
 * Akordeon pertanyaan umum khusus produk SkyRadar pada kanvas terang #FBFCFE.
 */
function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const uid = useId();

  return (
    <section
      id="faq"
      aria-labelledby="faq-v2-heading"
      className="w-full bg-[#FBFCFE] text-[#0B1424] py-16 sm:py-24"
    >
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          id="faq-v2-heading"
          className="text-3xl sm:text-5xl font-bold tracking-tight leading-none text-[#0B1424] mb-8"
        >
          Pertanyaan Seputar SkyRadar
        </h2>

        <div className="flex flex-col divide-y divide-slate-200 border-y border-slate-200">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `${uid}-faq-${idx}`;
            return (
              <div key={item.q} className="py-2">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full min-h-[48px] py-3 flex items-center justify-between gap-4 text-left text-base sm:text-lg font-semibold text-[#0B1424] hover:text-[#2A62F4] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D55E0]"
                >
                  <span>{item.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    className={`shrink-0 inline-flex items-center justify-center ${
                      isOpen ? 'text-[#2A62F4]' : 'text-slate-600'
                    }`}
                    aria-hidden="true"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.24, ease: 'easeOut' },
                      }}
                      className="overflow-hidden"
                    >
                      <motion.p
                        initial={{ y: -6 }}
                        animate={{ y: 0 }}
                        exit={{ y: -4 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="pb-4 text-base text-slate-700 leading-relaxed max-w-[65ch]"
                      >
                        {item.a}
                      </motion.p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
