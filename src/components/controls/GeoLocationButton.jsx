import React from 'react';
import PropTypes from 'prop-types';
import { Navigation, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

function GeoLocationButton({ onClick, loading }) {
  const label = loading ? 'Mendeteksi lokasi...' : 'Gunakan lokasi saya';

  return (
    <div>
      <Button
        type="button"
        onClick={onClick}
        disabled={loading}
        size="icon"
        title={label}
        aria-label={label}
        className="w-11 h-11 bg-white text-neutral-800 hover:bg-gray-50 border border-slate-200 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-800 rounded-xl shadow-md transition-colors duration-300 cursor-pointer"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
        ) : (
          <Navigation className="h-5 w-5 fill-slate-600 dark:fill-neutral-300 text-slate-600 dark:text-neutral-300" aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}

GeoLocationButton.propTypes = {
  onClick: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
};

export default GeoLocationButton;
