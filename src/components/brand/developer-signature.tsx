const DEVELOPERS = [{ name: "Chani Pappenheim", role: "Developer", email: "c0556741517@gmail.com" }];

// Fixed credit strip at the bottom of every page; each name types itself out in a loop
export function DeveloperSignature() {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 flex h-10 items-center justify-center border-t border-line bg-paper/90 backdrop-blur-sm print:hidden">
      <div dir="ltr" className="flex items-center gap-4 font-mono text-[10px] leading-none">
        {DEVELOPERS.map((developer, index) => (
          <a key={developer.email} href={`mailto:${developer.email}`} title={developer.email} className="group flex items-center gap-1.5">
            <span aria-hidden className="text-coral">
              ✳
            </span>
            <span className="flex flex-col" style={{ minWidth: `${developer.name.length}ch` }}>
              <span
                className="dev-signature-text text-muted transition-colors group-hover:text-coral"
                style={{ animationDelay: `${index * 0.85}s`, ["--sig-chars" as string]: developer.name.length }}
              >
                {developer.name}
              </span>
              <span className="text-[9px] tracking-wide text-muted/60">{developer.role}</span>
            </span>
          </a>
        ))}
      </div>
    </footer>
  );
}
