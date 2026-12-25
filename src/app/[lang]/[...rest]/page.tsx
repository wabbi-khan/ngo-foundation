import { notFound } from "next/navigation";

// Any unknown path inside /en or /ar shows the localized 404 page.
export default function CatchAll() {
  notFound();
}
