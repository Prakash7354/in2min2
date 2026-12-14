# Guest list, from the start of planning

**Stage 1 agreed and built 14 December 2026. 0029 run on the live project 14 December.**

**Stage 2 built 14 December:** a warning in Check before you send when the list (or the expected number) is more than the plan holds. Picture: `docs/mockups/guest-list-1.png`. The earlier notes are further down; where they differ, this part wins.

**Stage 3 built 14 December** (no database change): **Not replied** on the Reply dashboard (`app/new/chase-list.tsx`), one Remind each with their own link, "Not sent yet" apart, "reminded" kept in `guest_crm.last_contacted_at`, a warning for a same-name reply, **Ask leader** for groups. Picture: `docs/mockups/guest-list-3.png`.

## Stage 1: what we build
Owner's rule: **everything works without a guest list; a host who has one starts from it.**

| Where | What is new |
|---|---|
| "What are you celebrating?" | A second choice, **Start with my guest list**. It can be ignored |
| Home, before publishing | With a list: a **Guest list** card on top ("48 entries · 132 people"). Without one: a small link under Who's invited |
| Guest list screen | Add a name and how many, or paste several. Tap an entry to change or remove it. A private **note** on any entry |
| Family or group | A group has its **leader's name**, the group's name, about how many, and a note such as "Group leader" |
| How many people? | Filled in from the list, unless the host typed a number |
| Your events | A list with no event yet shows here, so it opens on another phone or a laptop |

- Same name twice: asks first, never blocks.
- Pasting more than 300 lines loses the rest without saying so today. Fix that. Safety limit: 2,000 entries.
- Not signed in: the list stays on that phone and says so. Signed in: each change saves to the account. Only the host sees it; co-hosts see the names after publishing.

## Groups (owner, 14 December)
- **The leader does not collect numbers.** He posts the link in the group's WhatsApp, and each family replies for itself.
- A personal link today holds ONE reply: each new reply on it replaces the last, and the page greets everyone by the leader's name. So a group gets a **group link**: every reply on it is a new reply, marked with the group's name.
- So replies above 20 are **not** needed (this replaces the earlier idea). One family can still reply for up to 20.
- A group is never counted in "still to reply".
- Private events: anyone the group link is passed to can open the page. Say so beside the link.
- **Envelope (owner, 14 December): the group's name** (B in the picture). Each family's reply is marked, for example "Prakash Gurung from Reading Samaj"; personal and shared replies are not.

## When they publish
- Personal: the list **moves** into Who's invited. Nothing is sent until the host sends it.
- Shared or Open: the list waits; choosing Personal later offers **Use my list**.
- Because it moves, names are kept once and go when the event is deleted.
- A list never used: deleted 12 months after its last change (agreed). Add to the privacy notice.

## Build order
| Step | What | The owner does |
|---|---|---|
| 1 | The picture | Approves it |
| 2 | `0029`: the two list tables (list, entries), the move, the group link's replies, the 12-month deletion, with tests for each role | Runs it in Supabase |
| 3 | Guest list screen, saving, sign-in | |
| 4 | First screen, Home, Your events, publishing | |
| 5 | Help article, website question, `/llms.txt`, privacy notice | Reads the privacy line |
| 6 | Tests, then push | Tries it on his phone |

## For whoever builds it
- Lists: `owner_id` = the signed-in person, `event_id` empty until used. Entries get their id on the phone, so saving twice never makes two.
- The move is one database function that adds the entries to `guest_crm` (source `host`) and deletes the list, so it can't half-happen.
- `submit_rsvp` (latest version in 0028): when the token belongs to a group, insert a new reply with `team_name` = the group; never update the group's row. Don't tie replies to the group with `primary_guest_id`: removing the group would delete them.
- The guest page must not treat a group token as that guest's own reply (`app/[type]/[slug]/rsvp.tsx`), or fill in the leader's name.
- Who's invited and the dashboard read 1,000 rows at a time: load in pages.
- `arrive()` in `app/new/app.tsx` says "No published events" to someone who only has a list: open the list instead.
- `data_cleanup()` and `worker/cleanup.js` gain the unused lists; still "dry" until the owner switches deletion on.

## Left out for now
Phone contacts, phone numbers, spreadsheet upload, family adding names, bride's or groom's side. Stage 2 is the plan reminder before sending; stage 3 is chasing those who have not replied.

---

# Earlier notes (before stage 1 was agreed)

For discussion. Nothing here is built yet. Written 14 December 2026. Everything is **Recommended**, not confirmed.

## The aim
Most hosts write their list on paper, or send without one. Help them make it first, then send from it.

## What we have today
- **Who's invited > Personal:** names and numbers, one at a time or pasted. Only after publishing. No groups.
- Each name gets its own link, and its reply is shown.
- A reply can be for up to **20 people** only.

## The idea
| Step | What the host does |
|---|---|
| 1. List | Types or pastes names at any time, before the design is finished. No limit on the list |
| 2. Groups | For a family or community group: the group's name, **who leads it**, and about how many |
| 3. Publish | The list becomes personal invitations. Nothing typed twice |
| 4. Before sending | "Your list has 240 people. Your plan holds 100 coming or maybe." Never blocks sending |
| 5. Send | One tap per entry. A group gets one link, sent to its lead |
| 6. Reply by | The lead answers with one number. The host sees who has not answered |

- **Where to start it:** see Two ways in, below.
- **Sign in:** type first, then "Sign in to keep your list safe". Names kept only on an iPhone can be wiped after a week or so unused.

## Two ways in (your rule, 14 December)
The invitation must work without a list. A host who has one starts from it.

| | No list | Has a list |
|---|---|---|
| First screen | What are you celebrating? | **Start with my guest list** |
| Home | The three stages, as today | A **Guest list** card above them: entries and people |
| Numbers | The host's own guess | Filled in from the list |
| Who's invited | Add names, or share one link | Already filled; just send |

A list can be added later at any time. It is never asked for.

## Build in three stages
| Stage | What | How hard |
|---|---|---|
| 1 | List before publishing, groups and leads, running total, saved to the account | Medium. A new database table |
| 2 | List becomes invitations; the plan reminder in "Check before you send" | Easy to medium |
| 3 | Group replies above 20, a warning if someone else opens the lead's link, chasing those not replied | Medium. A database change |
| Later | Pick contacts on Android, phone numbers, family adding names, spreadsheet upload | Wait until hosts ask |

## Things to know
- **A forwarded link is the whole page.** Members who get the lead's link also see the day and thank-you pages. The envelope shows the lead's name.
- **But they share one reply.** If members reply on the lead's link, each answer replaces the last. Stage 3 shows "Already replied: 45 coming" and asks only the lead to change it. For each family to reply for itself, send the shared link.
- **Private events:** anyone the link is forwarded to can open the page.
- **Reply by** stays a gentle date: late replies still come in (your choice, 1 December).
- **Phone contacts:** the law does not forbid it. The difficulty is that iPhones do not normally let a website pick contacts. Left out for now.

## Plans and money
- The list has no limit. The plan counts people who reply Coming or Maybe (with 10% extra).
- Paying is not open until February 2027, so until then the reminder has no upgrade button.
- No new "unlimited" plan: the **+100 people** packs already cover large events.

## Legal (not a solicitor's advice)
- The terms (section 5) already cover a list the host types.
- Keep only: name, group, lead, number. Nothing about health or religion.
- **Our clients are the hosts, not their guests.** Guest names are never used for our own marketing.
- Marketing emails to hosts need their permission or an easy way to say no.
- in2min2 does not message guests; hosts send from their own phone.
- A list never used in an event: delete after 12 months. Add this to the privacy notice.
- Register with the ICO before this goes live.

## To decide
1. Is the plan limit on people coming (not people invited) what you want?
2. Build stages 1 and 2 first?
3. Delete unused lists after 12 months?
