import { Component, type ReactNode } from "react";
import { TbAlertTriangle } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Empty } from "@/components/ui/kolam/empty";

/** Keeps one broken page from taking down the app. Give it a `key` to reset it when the page changes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Empty
        className="m-auto max-w-lg"
        icon={<TbAlertTriangle />}
        title="This page could not be shown"
        description="It may have changed since you opened the app. Reload to get the latest version."
        action={<Button onClick={() => window.location.reload()}>Reload</Button>}
      />
    );
  }
}
