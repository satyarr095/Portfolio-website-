import { Suspense, lazy } from "react";
import { reducedMotion } from "../../lib/fx.js";

const StackField = lazy(() => import("./StackField.jsx"));
const ContactWash = lazy(() => import("./ContactWash.jsx"));
const GrainField = lazy(() => import("./GrainField.jsx"));

export function StackScene() {
  if (reducedMotion()) return null;
  return (
    <Suspense fallback={null}>
      <StackField />
    </Suspense>
  );
}

export function ContactScene() {
  if (reducedMotion()) return null;
  return (
    <Suspense fallback={null}>
      <ContactWash />
    </Suspense>
  );
}

export function GrainScene() {
  if (reducedMotion()) return null;
  return (
    <Suspense fallback={null}>
      <GrainField />
    </Suspense>
  );
}
