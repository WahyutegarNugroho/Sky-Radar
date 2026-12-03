import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Search, Loader2, MapPin, X, AlertCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

function SearchBar({ onLocationSelect, currentUser }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowHistory(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (currentUser && !query.trim()) {
      fetch('/api/search-history')
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setHistory(Array.isArray(data) ? data : []))
        .catch(() => {});
    }
  }, [currentUser, query]);

  const saveSearchHistory = async (item) => {
    if (!currentUser || !item) return;
    try {
      await fetch('/api/search-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: item.display_name.split(',')[0],
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
        }),
      });
    } catch (err) { /* silent fail */ }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setIsOpen(true);
    setShowHistory(false);
    setSearchError(null);
    setHasSearched(false);
    setResults([]);
    try {
      const response = await fetch(`/api/geocode/search?q=${encodeURIComponent(query)}&limit=5`);
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      } else {
        setSearchError('Gagal mencari lokasi. Silakan coba lagi.');
      }
    } catch (err) {
      setSearchError('Gagal mencari lokasi. Periksa koneksi Anda.');
      console.error('Error during geocoding search:', err);
    } finally {
      setLoading(false);
      setHasSearched(true);
    }
  };

  const handleSelect = (item) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    onLocationSelect([lat, lon], item.display_name?.split(',')[0] || item.query || '');
    setIsOpen(false);
    setShowHistory(false);
    setQuery(item.display_name?.split(',')[0] || item.query || '');
    saveSearchHistory(item);
  };

  const handleHistorySelect = (item) => {
    onLocationSelect([item.lat, item.lng], item.query);
    setIsOpen(false);
    setShowHistory(false);
    setQuery(item.query);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setShowHistory(false);
    setSearchError(null);
    setHasSearched(false);
  };

  const handleFocus = () => {
    if (!query.trim() && currentUser && history.length > 0) {
      setShowHistory(true);
    }
  };

  return (
    <div className="relative w-full pointer-events-auto" ref={dropdownRef}>
      <form onSubmit={handleSearch} className="flex items-center gap-1.5 p-1 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-sm transition-colors duration-300">
        <div className="flex-1 flex items-center px-2.5 gap-2 min-w-0">
          <Search className="w-4 h-4 text-slate-500 dark:text-neutral-400 shrink-0" aria-hidden="true" />
          <input
            type="text"
            aria-label="Cari lokasi"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={handleFocus}
            placeholder="Cari kota atau wilayah"
            className="w-full min-w-0 bg-transparent border-none outline-none text-base sm:text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-slate-500 dark:placeholder:text-neutral-400 py-1.5"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Hapus kata kunci lokasi"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <Button
          type="submit"
          disabled={loading || !query.trim()}
          size="sm"
          className="h-11 sm:h-10 min-w-[44px] bg-[#2A62F4] hover:bg-[#1E50D8] text-white text-xs sm:text-sm font-semibold px-3.5 rounded-lg cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : 'Cari'}
        </Button>
      </form>

      <AnimatePresence>
        {showHistory && !query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute top-14 left-0 right-0 z-[1300] bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-lg overflow-hidden transition-colors duration-300"
          >
            <div className="px-3 py-2 text-xs text-slate-600 dark:text-neutral-300 font-semibold">Pencarian Terakhir</div>
            {history.length === 0 ? (
              <div className="px-3 py-3 text-xs text-slate-600 dark:text-neutral-300 text-center">Belum ada riwayat pencarian.</div>
            ) : (
              <div className="flex flex-col pb-1 max-h-48 overflow-y-auto custom-scrollbar">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleHistorySelect(item)}
                    className="flex items-center gap-2.5 px-3 min-h-[44px] hover:bg-slate-50 dark:hover:bg-neutral-800 text-left transition-colors cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-neutral-400 shrink-0" aria-hidden="true" />
                    <span className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 truncate">{item.query}</span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute top-14 left-0 right-0 z-[1300] bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-lg max-h-60 overflow-y-auto custom-scrollbar overflow-hidden transition-colors duration-300"
          >
            {loading && (
              <div className="flex items-center justify-center gap-2 p-4 text-slate-600 dark:text-neutral-300 text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Mencari lokasi...</span>
              </div>
            )}
            {!loading && searchError && (
              <div role="alert" className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
                <span>{searchError}</span>
              </div>
            )}
            {!loading && !searchError && results.length === 0 && hasSearched && (
              <span className="flex items-center justify-center p-4 text-xs text-slate-600 dark:text-neutral-300">
                Lokasi tidak ditemukan.
              </span>
            )}
            {!loading && !searchError && results.length > 0 && (
              <div className="flex flex-col py-1">
                {results.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex items-start gap-3 px-4 py-2.5 min-h-[44px] hover:bg-slate-50 dark:hover:bg-neutral-800 text-left transition-colors group cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-slate-500 dark:text-neutral-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-xs sm:text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                        {item.display_name.split(',')[0]}
                      </span>
                      <span className="text-xs text-slate-600 dark:text-neutral-400 truncate">{item.display_name}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

SearchBar.propTypes = {
  onLocationSelect: PropTypes.func.isRequired,
  currentUser: PropTypes.object,
};

export default SearchBar;