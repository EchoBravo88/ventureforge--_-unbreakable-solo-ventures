import React, { Component, ErrorInfo, ReactNode, ComponentType, PropsWithChildren } from 'react';
import LogService from '../../services/LogService';

// FIX: Switched to PropsWithChildren for better type inference and to resolve downstream errors.
type Props = PropsWithChildren<{
  errorFallback: ComponentType<{ error: Error; resetError: () => void }>;
}>

interface State {
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  // FIX: Using a constructor to initialize state and bind methods to ensure 'this' context is correct, addressing property access errors.
  constructor(props: Props) {
    super(props);
    this.state = { error: null };
    this.resetError = this.resetError.bind(this);
  }

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    LogService.logCritical(error, { componentStack: errorInfo.componentStack });
  }
  
  resetError() {
    this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      const FallbackComponent = this.props.errorFallback;
      return <FallbackComponent error={this.state.error} resetError={this.resetError} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;