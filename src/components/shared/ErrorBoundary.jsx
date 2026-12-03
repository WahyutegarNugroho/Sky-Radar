'use client';

import React from 'react';
import PropTypes from 'prop-types';
import ErrorPageView, { classifyAppError } from './ErrorPageView';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught:', error, errorInfo);
  }

  handleReset() {
    this.setState({ hasError: false, error: null });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }

  render() {
    if (this.state.hasError) {
      const info = classifyAppError(this.state.error);
      return (
        <ErrorPageView
          variant={info.variant}
          code={info.code}
          title={info.title}
          description={info.description}
          primaryLabel={info.primaryLabel}
          onRetry={this.handleReset}
          secondaryLabel="Kembali ke Beranda"
          secondaryHref="/"
          errorDetail={this.props.showError ? this.state.error?.message || null : null}
        />
      );
    }
    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  showError: PropTypes.bool,
};

ErrorBoundary.defaultProps = {
  showError: typeof window !== 'undefined' && window.location.hostname === 'localhost',
};
