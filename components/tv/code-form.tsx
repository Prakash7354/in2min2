// The box on in2min2.com/tv where a code is typed. A plain form, no scripts:
// smart TV browsers can be old, and a form always works with a remote.

import { Icon } from "@/components/icons";

export function TvCodeForm({ code = "", error }: { code?: string; error?: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#0b1530] px-6 py-10 text-white">
      <form action="/tv" method="get" className="grid w-full max-w-2xl gap-7 text-center">
        <p className="m-0 text-[clamp(26px,4vw,44px)] font-extrabold tracking-tight">in<span className="text-[#ffb627]">2</span>min<span className="text-[#ffb627]">2</span></p>
        <h1 className="m-0 text-[clamp(30px,5.5vw,64px)] font-extrabold leading-tight">Show the photos on this screen</h1>
        <p className="m-0 text-[clamp(18px,2.4vw,28px)] text-[#c8d6ea]"><Icon name="pen" className="mr-2 inline-block size-[1.15em] align-[-0.2em]" />Type the code from your in2min2 event, or <b className="text-white">demo</b> to try it.</p>
        <input name="code" defaultValue={code} autoFocus autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={24}
          aria-label="Event code" placeholder="Code"
          className="w-full rounded-2xl border-4 border-[#19a9a8] bg-white px-6 py-5 text-center font-mono text-[clamp(36px,7vw,84px)] font-extrabold uppercase tracking-[0.18em] text-[#0b1530] outline-none focus:border-[#ffb627]" />
        {error && <p role="alert" className="m-0 rounded-xl bg-[#5a1d27] px-4 py-3 text-[clamp(16px,2vw,24px)] font-semibold"><Icon name="alert" className="mr-2 inline-block size-[1.15em] align-[-0.2em]" /> {error}</p>}
        <div className="flex flex-wrap justify-center gap-4">
          <button type="submit" name="show" value="wheel" className="min-w-56 rounded-2xl bg-[#ffb627] px-8 py-4 text-[clamp(20px,2.6vw,30px)] font-extrabold text-[#0b1530]"><Icon name="images" className="mr-2 inline-block size-[1.15em] align-[-0.2em]" />Photo wheel</button>
          <button type="submit" name="show" value="slideshow" className="min-w-56 rounded-2xl border-2 border-white/60 px-8 py-4 text-[clamp(20px,2.6vw,30px)] font-bold text-white"><Icon name="play" className="mr-2 inline-block size-[1.15em] align-[-0.2em]" />Slideshow</button>
          {/* On a phone this comes first: a guest there wants to watch and add, not be the big screen. */}
          <button type="submit" name="show" value="phone" className="w-full rounded-2xl bg-[#19a9a8] px-8 py-4 text-[clamp(20px,2.6vw,30px)] font-extrabold text-[#0b1530] [@media(pointer:coarse)_and_(max-width:600px)]:order-first"><Icon name="phone" className="mr-2 inline-block size-[1.15em] align-[-0.2em]" />I’m on my phone: watch and add photos</button>
        </div>
        <p className="m-0 text-[clamp(14px,1.6vw,20px)] text-[#9fb2d0]"><Icon name="info" className="mr-2 inline-block size-[1.15em] align-[-0.2em]" />The TV and the phones do not need the same wifi. Each one only needs internet.</p>
        <p className="m-0 text-[clamp(14px,1.6vw,20px)] text-[#9fb2d0]"><Icon name="link" className="mr-2 inline-block size-[1.15em] align-[-0.2em]" />The code is the last part of your invitation link. It is on your invitation link: in2min2.com/e/<b>code</b></p>
      </form>
    </main>
  );
}
