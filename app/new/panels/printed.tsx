"use client";

// The printed programme (owner, 11 Dec 2026): three templates filled from what
// is already typed. The host picks one here and prints; no words are typed twice.

import { unpublishedChanges } from "@/lib/draft";
import { looksForBorder, printStyle, PRINT_INKS, PRINT_LETTERS, type PaperChoice } from "@/lib/programme";
import { useB2 } from "../context";
import { Chips, Row, Section, Toggle } from "../ui";

export function PrintedProgramme() {
  const { d, update, say } = useB2();
  const style = printStyle(d.paper, d.border);
  const looks = looksForBorder(d.border);
  const stale = unpublishedChanges(d);
  const set = (patch: PaperChoice) => update((x) => ({ ...x, paper: { ...x.paper, ...patch } }));

  return (
    <Section icon="printer" title="Printed programme" line="Filled in for you. Pick a style, then print or save as PDF.">
      <Chips label="Style of the printed programme" value={style.look} options={looks.map((l) => ({ key: l.key, label: l.label }))}
        onChange={(k) => k && set({ look: k })} />
      <p className="b2-caption">{looks.find((l) => l.key === style.look)?.line}</p>
      {style.look === "gold" && (
        <Chips label="Colour" small value={style.ink} options={PRINT_INKS.map((i) => ({ key: i.key, label: i.label }))}
          onChange={(k) => k && set({ ink: k })} />
      )}
      <Chips label="Lettering" small value={style.lettering} options={PRINT_LETTERS.map((l) => ({ key: l.key, label: l.label }))}
        onChange={(k) => k && set({ lettering: k })} />
      <Toggle icon="image" label="Add one photo" line="In an oval frame on the back page. Off saves ink." checked={!!d.paper?.photos} onChange={(v) => set({ photos: v })} />
      <p className="b2-small">Names, date, place and parents come from your Invitation. Welcome words, programme and menu come from the parts above.</p>
      {d.eventId ? (
        <Row icon="printer" label="See and print"
          line={stale ? "First tap Save and update my page below: printing uses your published page." : "Four pages: front, programme, menu and back. One sheet of A4, folded."}
          here href={d.publishedPath && !stale ? `${d.publishedPath}/programme?from=builder` : undefined}
          onClick={stale ? () => say("Tap Save and update my page first, then print.") : undefined} />
      ) : <p className="b2-caption">Publish your page to print it.</p>}
    </Section>
  );
}
