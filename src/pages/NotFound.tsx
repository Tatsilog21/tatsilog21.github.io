import { Link } from "react-router";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-[60vh] place-items-center px-gutter py-section text-center">
      <Seo
        title="Page not found"
        description="The page you were looking for does not exist or has moved."
      />
      <div className="mx-auto max-w-xl">
        <h1 className="font-display text-3xl md:text-4xl">
          This page does not exist
        </h1>
        <p className="mt-4 text-muted-foreground">
          The address may be mistyped, or the page may have moved.
        </p>
        <Button asChild className="mt-8">
          <Link to="/">Back to the home page</Link>
        </Button>
      </div>
    </main>
  );
}
