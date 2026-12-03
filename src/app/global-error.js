'use client';

import '../index.css';
import PropTypes from 'prop-types';
import ErrorPageView, { classifyAppError } from '@/components/shared/ErrorPageView';

export default function GlobalError({ error, reset }) {
  const info = classifyAppError(error);
  const handleRetry = () => {
    if (info.variant === 'update' && typeof window !== 'undefined') {
      window.location.reload();
      return;
    }
    reset?.();
  };

  return (
    <html lang="id">
      <body className="antialiased">
        <ErrorPageView
          variant={info.variant}
          code={info.code}
          title={info.title}
          description={info.description}
          primaryLabel={info.primaryLabel}
          onRetry={handleRetry}
          secondaryLabel="Kembali ke Beranda"
          secondaryHref="/"
          errorDetail={process.env.NODE_ENV === 'development' ? error?.message : null}
          errorDigest={error?.digest || null}
        />
      </body>
    </html>
  );
}

GlobalError.propTypes = {
  error: PropTypes.shape({
    name: PropTypes.string,
    message: PropTypes.string,
    digest: PropTypes.string,
  }),
  reset: PropTypes.func,
};
