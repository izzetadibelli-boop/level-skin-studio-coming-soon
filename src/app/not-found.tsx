import Link from "next/link";
import { getContent } from "@/lib/content";

export default async function NotFound() {
  const content = await getContent();
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center sm:px-6">
      <img src="/brand/logo.svg?v=brown2" alt="LeVEL Skin Studio" className="h-48 w-48" />
      <h1 className="mt-4 font-serif text-5xl">404</h1>
      <p className="mt-4 text-mute">
        {content.copy.notFound.text.fr}
        <br />
        {content.copy.notFound.text.nl}
        <br />
        {content.copy.notFound.text.en}
      </p>
      <Link href="/fr" className="btn mt-8">
        {content.copy.notFound.home.fr}
      </Link>
    </main>
  );
}
