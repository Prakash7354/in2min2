// The closing card of a social clip, drawn over whatever is on the screen.
export const endSlide = (b, [big, small]) => b.run(`(() => { const d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;z-index:99999;display:grid;place-content:center;gap:22px;text-align:center;padding:0 34px;background:radial-gradient(circle at 50% 42%,#252d58,#10142a 80%);color:#fdf8ee;font-family:Georgia,serif;opacity:0;transition:opacity .5s";
  d.innerHTML = '<div style="font-size:42px;line-height:1.2;font-weight:700">' + ${JSON.stringify(big)} + '</div><div style="font-size:22px;color:#e8c774">' + ${JSON.stringify(small)} + '</div><div style="font-size:26px;margin-top:18px;letter-spacing:.04em">in2min2.com</div>';
  document.body.append(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = 1; })); })()`);
