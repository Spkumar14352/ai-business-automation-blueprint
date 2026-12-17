import Image from "next/image";
import { UserRound } from "lucide-react";
import { author, brand } from "@/config/site";

export function AboutAuthor() {
  const hasAuthor = Boolean(author.name);
  return (
    <section aria-labelledby="about-title" className="section bg-ink-2">
      <div className={`container-x grid gap-8 lg:gap-20 ${hasAuthor ? "lg:grid-cols-2" : ""}`}>
        <div>
          <p className="eyebrow flex items-center gap-3"><span aria-hidden className="h-px w-8 bg-line-2" />The publisher</p>
          <h2 id="about-title" className="mt-5 font-display text-display-lg">{brand.publisher}</h2>
          <p className="mt-4 leading-relaxed text-paper/90 md:mt-6 md:text-lg">{brand.about}</p>
          <p className="mt-4 leading-relaxed text-muted">{brand.productFocus}</p>
          <p className="mt-6 font-mono md:mt-8 text-xs uppercase tracking-[0.14em] text-lime">{brand.statement}</p>
        </div>
        {hasAuthor && <div className="rounded-card border border-line bg-card p-5 md:p-9">
          <p className="eyebrow">The author</p>
          <div className="mt-5 flex items-center gap-5">
            {author.photo ? (
              <Image src={author.photo} alt={author.name ?? "Author"} width={80} height={80} className="size-20 rounded-full object-cover" />
            ) : (
              <span className="grid size-14 place-items-center rounded-full border border-dashed border-line-2 md:size-20"><UserRound aria-hidden className="size-7 text-faint" /></span>
            )}
            <div>
              <p className="font-display text-2xl md:text-3xl">{author.name ?? "Author details coming soon"}</p>
              {author.linkedin && <a href={author.linkedin} rel="noopener noreferrer" target="_blank" className="text-sm text-muted underline-offset-4 hover:text-paper hover:underline">LinkedIn</a>}
            </div>
          </div>
          {hasAuthor && author.bio && <p className="mt-6 leading-relaxed text-muted">{author.bio}</p>}
          {hasAuthor && author.experience && <p className="mt-3 leading-relaxed text-muted">{author.experience}</p>}
          {!hasAuthor && <p className="mt-6 text-sm text-faint">The author&apos;s name, photo and biography will be added once approved.</p>}
        </div>}
      </div>
    </section>
  );
}
