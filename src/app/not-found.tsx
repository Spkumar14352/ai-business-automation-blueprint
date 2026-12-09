import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-20 text-center">
      <div>
        <p className="font-mono text-sm text-lime">404</p>
        <h1 className="mt-4 font-display text-display-lg">This page doesn&apos;t exist.</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">The link may be old or mistyped.</p>
        <div className="mt-8 flex justify-center gap-3"><ButtonLink href="/">Go to the store</ButtonLink><ButtonLink href="/support" variant="secondary">Contact support</ButtonLink></div>
      </div>
    </div>
  );
}
