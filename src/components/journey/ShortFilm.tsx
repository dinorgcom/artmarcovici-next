"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

const film = "/book/film/wir-sehen-uns-wieder";

export default function ShortFilm({
  lang,
  audioRef,
}: {
  lang: "en" | "de";
  audioRef: RefObject<HTMLAudioElement | null>;
}) {
  const de = lang === "de";
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const player = dialog.current!;
    function syncHash() {
      if (window.location.hash === "#film") {
        audioRef.current?.pause();
        setOpen(true);
        if (!player.open) player.showModal();
      } else {
        player.close();
      }
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [audioRef]);

  return (
    <>
      <a
        href="#film"
        aria-haspopup="dialog"
        className="inline-flex items-center gap-2 rounded-full bg-[#161513]/95 px-4 py-2 text-xs text-white hover:text-accent focus-visible:outline-2 focus-visible:outline-white"
      >
        <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" className="fill-accent">
          <path d="M3 1.5v13L14 8z" />
        </svg>
        {de ? "Kurzfilm" : "Short film"}
        <span className="text-[11px] tabular-nums text-white/65">1:06</span>
      </a>
      <dialog
        ref={dialog}
        lang={lang}
        aria-labelledby="short-film-title"
        className="fixed inset-0 m-auto w-[min(96vw,1060px)] max-h-[96dvh] max-w-none overflow-auto rounded-lg bg-[#151412] text-white shadow-2xl backdrop:bg-black/85"
        onKeyDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => {
          setOpen(false);
          if (location.hash === "#film") {
            history.replaceState(history.state, "", location.pathname + location.search);
          }
        }}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <h2 id="short-film-title" className="font-serif text-lg sm:text-2xl">
              {de ? "Wir sehen uns wieder" : "We’ll Meet Again"}
            </h2>
            <p className="mt-1 text-xs text-white/70">
              {de ? "Hermann und Clara · Kurzfilm" : "Hermann and Clara · German with English subtitles"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={de ? "Film schließen" : "Close film"}
            className="h-10 w-10 shrink-0 rounded-full bg-white/10 text-2xl hover:bg-white/20"
          >
            ×
          </button>
        </div>
        {open && (
          <video
            controls
            playsInline
            preload="metadata"
            poster={film + ".jpg"}
            aria-labelledby="short-film-title"
            className="block aspect-video max-h-[calc(96dvh-6rem)] w-full bg-black"
          >
            <source src={film + ".mp4"} type="video/mp4" />
            <track kind="subtitles" src={film + ".de.vtt"} srcLang="de" label="Deutsch" />
            <track kind="subtitles" src={film + ".en.vtt"} srcLang="en" label="English" default={!de} />
            <a href={film + ".mp4"}>{de ? "Film öffnen" : "Open film"}</a>
          </video>
        )}
      </dialog>
    </>
  );
}
