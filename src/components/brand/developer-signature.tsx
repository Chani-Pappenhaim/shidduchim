import Link from "next/link";

const DEVELOPERS = [{ name: "Chani Pappenheim", role: "Developer", email: "c0556741517@gmail.com" }];

// Fixed strip at the bottom of every page: the policy links and the developer credit, whose name types itself out once
export function DeveloperSignature() {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 flex h-10 items-center justify-center gap-4 sm:gap-6 border-t border-line bg-paper/90 backdrop-blur-sm print:hidden">
      <Link href="/privacy" className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline">
        מדיניות פרטיות
      </Link>
      <Link href="/terms" className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline">
        תנאי שימוש
      </Link>
      <div dir="ltr" className="flex items-center gap-4 font-mono text-[10px] leading-none">
        {DEVELOPERS.map((developer, index) => (
          <a key={developer.email} href={`mailto:${developer.email}`} title={developer.email} className="group flex items-center gap-1.5">
            <span aria-hidden className="text-coral">
              ✳
            </span>
            <span className="flex flex-col" style={{ minWidth: `${developer.name.length}ch` }}>
              <span
                className="dev-signature-text text-muted transition-colors group-hover:text-ink"
                style={{ animationDelay: `${index * 0.85}s`, ["--sig-chars" as string]: developer.name.length }}
              >
                {developer.name}
              </span>
              <span className="text-[10px] tracking-wide text-muted">{developer.role}</span>
            </span>
          </a>
        ))}
      </div>
    </footer>
  );
}
