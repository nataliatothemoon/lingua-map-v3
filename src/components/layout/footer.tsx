import { Label } from "@/components/ui/label";
import { ETERNA_URL } from "@/lib/base-path";

export function Footer() {
  return (
    <footer className="no-print border-t hairline bg-ink-950">
      <div className="mx-auto flex w-full max-w-352 flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <Label className="text-ivory-500">Lingua Map · an ETERNA build · educational use only</Label>
        <a href={ETERNA_URL} className="text-label text-ivory-300 hover:text-ivory-50">
          eternalabs.tech
        </a>
      </div>
    </footer>
  );
}
