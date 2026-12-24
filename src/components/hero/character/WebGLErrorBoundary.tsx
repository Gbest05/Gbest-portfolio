"use client";

import { Component, type ReactNode } from "react";

interface WebGLErrorBoundaryProps {
  readonly fallback: ReactNode;
  readonly children: ReactNode;
  readonly onError?: () => void;
}

interface WebGLErrorBoundaryState {
  readonly hasError: boolean;
}

/**
 * Isolates WebGL / Three.js runtime errors so the hero layout and typography
 * always remain intact with a graceful fallback.
 */
export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError?.();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
