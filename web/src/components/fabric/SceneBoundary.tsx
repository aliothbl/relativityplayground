import { Component, type ReactNode } from "react";

/**
 * If the 3D chunk fails to load or WebGL dies, show the SVG fallback instead (AC-4); `onError`
 * lets the island switch its renderer state to "svg" so `data-renderer` tells the truth.
 */
export default class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override componentDidCatch(): void {
    this.props.onError?.();
  }
  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
