/*
  What this file does:
  A SAFETY WRAPPER. If one part of the page crashes (for example a typing mistake in content.ts makes the Skills
  section fail), React would normally turn the WHOLE page blank. This wrapper catches the crash inside its part,
  shows a short friendly message there, and the rest of the website keeps working.
  Use it like this:  <ErrorBoundary label="Skills" id="skills"> <Skills /> </ErrorBoundary>

  This is one of the very few places that needs a "class" component. React has no function version of an
  error boundary yet, so the class is the right tool here.

  Tailwind classes used here:
    scroll-mt-20 = when a navbar link jumps here, stop a little lower so the sticky navbar does not cover the box
    border-dashed = a dashed border
*/

import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode; // the part of the page to protect
  label: string; // a name for the part, shown in the message (for example "Skills")
  id?: string; // optional: the section id, so the navbar link still has a place to jump to
}

interface ErrorBoundaryState {
  failed: boolean; // did something inside crash?
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };

  // React calls this when a child crashes. The state change makes us show the message.
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  // React also calls this, so we can write the details in the browser console (press F12 to see them).
  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`The "${this.props.label}" part of the page crashed:`, error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.failed) {
      return (
        <section
          id={this.props.id}
          role="alert"
          className="mx-6 my-10 scroll-mt-20 border border-dashed border-accent p-6 text-center"
        >
          <p className="font-display text-3xl">This part could not be shown</p>
          <p className="mt-2 text-muted">
            Something went wrong in "{this.props.label}". Check src/data/content.ts for a typing mistake (a missing
            quote, comma or bracket), then refresh the page. The rest of the website still works.
          </p>
        </section>
      );
    }

    return this.props.children;
  }
}
