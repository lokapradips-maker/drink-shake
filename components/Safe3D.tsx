import { Component, Suspense, type ReactNode } from "react";
import { webglAvailable } from "../lib/hooks";

/** Keeps the page usable if WebGL is unavailable or a 3D scene fails */
export class Safe3D extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed || !webglAvailable) return this.props.fallback ?? null;
    return <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}
