// The closing card of a social clip, drawn over whatever is on the screen.
//   endSlide(b, [big, small])                 navy, words, then in2min2.com
//   endSlide(b, [big, small], { cream: true }) cream with navy words (lighter clips)
//   logoSlide(b)                              the logo and in2min2.com only (close-up clips)
const card = (b, inner, bg, fg) => b.run(`(() => { const d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:22px;text-align:center;padding:0 34px;background:${bg};color:${fg};font-family:Georgia,serif;opacity:0;transition:opacity .5s";
  d.innerHTML = ${JSON.stringify(inner)};
  document.body.append(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = 1; })); })()`);
const NAVY = "radial-gradient(circle at 50% 42%,#252d58,#10142a 80%)", CREAM = "radial-gradient(circle at 50% 42%,#fffaf0,#f1e6d0 85%)";
export const endSlide = (b, [big, small], { cream = false } = {}) => card(b,
  `<div style="font-size:42px;line-height:1.2;font-weight:700">${big}</div><div style="font-size:22px;color:${cream ? "#8a6414" : "#e8c774"}">${small}</div><div style="font-size:26px;margin-top:18px;letter-spacing:.04em">in2min2.com</div>`,
  cream ? CREAM : NAVY, cream ? "#12183a" : "#fdf8ee");
export const logoSlide = (b) => card(b,
  `<img src="/brand/in2min2-logo-lockup-dark.svg" style="width:300px;height:auto" alt=""><div style="font-size:26px;letter-spacing:.04em;margin-top:8px">in2min2.com</div>`, NAVY, "#fdf8ee");

// Words only, on a navy or cream screen, each line fading in `gap` seconds after the one before
// (0 = all at once). Replaces the last one shown. Used by the Say it clip and the stills.
//   wordsSlide(b, [{ t: "Replies in a group chat?", big: true }, { t: "small gold line", small: true }], { cream, gap })
export const wordsSlide = (b, lines, { cream = false, gap = 0.5 } = {}) => b.run(`(() => { document.getElementById("cs-words")?.remove();
  const d = document.createElement("div"); d.id = "cs-words";
  d.style.cssText = "position:fixed;inset:0;z-index:99998;display:grid;place-content:center;justify-items:center;gap:26px;text-align:center;padding:0 40px;background:${cream ? CREAM : NAVY};color:${cream ? "#12183a" : "#fdf8ee"};font-family:Georgia,serif";
  ${JSON.stringify(lines)}.forEach((l, i) => { const p = document.createElement("div");
    p.textContent = l.t; p.style.cssText = "opacity:0;transform:translateY(14px);transition:opacity .6s ease " + (i * ${gap}) + "s,transform .6s ease " + (i * ${gap}) + "s;" +
      (l.small ? "font-size:24px;letter-spacing:.06em;color:${cream ? "#8a6414" : "#e8c774"}" : "font-size:50px;line-height:1.15;font-weight:700");
    d.append(p); });
  document.body.append(d); requestAnimationFrame(() => requestAnimationFrame(() => [...d.children].forEach((p) => { p.style.opacity = 1; p.style.transform = "none"; }))); })()`);
