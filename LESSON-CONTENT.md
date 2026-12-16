# Montola School — Lesson Structure and Teacher-Editable Content

Where lessons live, the two formats they come in, and how a teacher in Khagrachari fixes a typo without a developer. Written for the developer taking this on.

---

## Summary

| | |
|---|---|
| Target structure | `class → subject → chapter → lesson`, two lesson formats: **video** and **interactive** |
| Status | **Most of it already exists.** The hierarchy, video lessons and a teacher authoring UI are all built and working. |
| The real gap | **Interactive lessons are not a backend content type yet.** The frontend now lets a student pick video or interactive per lesson, but interactive lessons still live in a parallel tree (`/lessons`) that duplicates class/subject/chapter in HTML meta tags. |
| Second gap | **73% of an interactive lesson's text sits inside JavaScript string literals.** One stray apostrophe silently kills the lesson, so no teacher can safely edit it. |
| Blocker to clear first | Every demo account still uses `password123`, including `admin@montola.test`, and it is in the public repo. |

---

## Repositories

| What | Where |
|---|---|
| Frontend + demo backend, side by side | `github.com/reagandewan/montola-shop-preview` |
| Same code, review branch | `github.com/Avi-Dewan/Montola-School-FrontEnd`, branch `feature/v-3.0.0` (PR #21) |
| Java/Spring backend | `github.com/Avi-Dewan/Montola-School` |

Live frontend: `https://montola-shop-v1.vercel.app/`
Live API: `https://montola-demo-backend.onrender.com/api`

Note: `www.montolaschool.com` is a **different Vercel project**, deployed from the `prod` branch of `Avi-Dewan/Montola-School-FrontEnd`. Pushing to `montola-shop-preview` does not update it.

---

## Part A — Where lessons live

### What already exists

The backend models this today (`src/types/index.ts`):

```
Class → Subject → Chapter → Topic → ContentItem
                                     type: LECTURE | QUIZ | PDF | ASSIGNMENT
```

**There is one more level than expected: `Topic`, between chapter and content.** A chapter holds topics; a topic holds content items. Worth a decision — see [Open questions](#open-questions).

A `LECTURE` is already a video lesson: it carries a `videoId` and the student player embeds it from YouTube
(`src/app/student/chapters/[id]/content/[contentId]/page.tsx`).

Teachers can already author all of this. `src/app/teacher/chapters/[id]/page.tsx` is a working screen where a teacher opens a chapter and adds content:

```js
createLecture(data)  →  POST /v1/contents/lecture   // video
createPdf(data)      →  POST /v1/contents/pdf
createQuiz(data)     →  POST /v1/contents/quiz
updateLectureByContentItem(...)                      // and the matching updates
```

### Mapped against the target

| Requirement | Status |
|---|---|
| `class → subject → chapter → lesson` | **Built** — backend, student UI and admin UI |
| **Video** lessons | **Built** — `LECTURE` + YouTube `videoId`, teachers can create and edit them |
| **Two formats per lesson, student chooses** | **Built on the frontend** — see below |
| **Interactive** lessons | **Missing as a backend content type** — exist only in the parallel `/lessons` tree |

### The format chooser (frontend, already live)

Opening a lesson no longer drops the student straight into the interactive version. `/lessons/<slug>` now asks
which format they want, and the two formats are real routes:

```
/lessons/<slug>              the chooser — two cards, video and interactive
/lessons/<slug>/video        YouTube embed; exists only when the lesson declares a video
/lessons/<slug>/interactive  the HTML lesson in a sandboxed iframe
```

A lesson declares its video with one meta tag, the YouTube id:

```html
<meta name="lesson:video" content="XXXXXXXXXXX">
```

Without that tag the video card renders as a disabled “coming soon” placeholder and `/video` returns 404 — so
adding a video to an existing lesson is a one-line change today, and becomes a database field once Part E lands.

### The parallel tree, and why it should be retired

The interactive lessons added in PR #21 live in `public/lessons/*.html` and carry their own hierarchy in meta tags:

```html
<meta name="lesson:class"   content="৮">
<meta name="lesson:subject" content="বিজ্ঞান">
<meta name="lesson:chapter" content="অধ্যায় ৬ · পরমাণুর গঠন">
```

That was the right call to ship something without waiting on backend work, but it is a second source of truth for class, subject and chapter. Once interactive lessons attach to a real chapter, **all five `lesson:*` meta tags become unnecessary** — the content item's parent chapter already says where it belongs.

### Recommendation

Add **`INTERACTIVE`** as a fourth `ContentItemType`, sibling to `LECTURE`, `QUIZ` and `PDF`:

```
ContentItemType = LECTURE | QUIZ | PDF | ASSIGNMENT | INTERACTIVE
```

```
POST /v1/contents/interactive      // create, with an attached HTML file
PUT  /v1/contents/interactive/{id} // update
```

**The file plumbing for this already exists.** PR #19 (`feature/shop-s3-uploads`) added exactly this for shop products — an admin attaches an `.html` file, it goes to object storage, and the reader gets a short-lived `viewUrl`:

```ts
// src/types/shop.ts — already in dev
export type ShopProductFormat = "PDF" | "INTERACTIVE";
fileAttached: boolean;
viewUrl?: string;        // short-lived URL for reading an attached file in place
```

```ts
// src/lib/shop.ts — already in dev
uploadProductFile(id, file)  →  POST /v1/shop/admin/products/{id}/file
```

Reuse that mechanism rather than building a second one. On the frontend, the renderer is also already written — `src/components/lessons/LessonFrame.tsx` is a sandboxed iframe with postMessage auto-resize, and it does not care where the HTML comes from.

That leaves the work as: one enum value, one create/update endpoint pair, one tab in the existing teacher chapter screen, and one branch in the student content player. Not a new subsystem.

---

## Part B — Why teachers cannot edit interactive lessons today

Measured on `public/lessons/poromanur-dharona.html` (120 KB, the atom lesson):

| Where the Bengali text sits | Characters | Separate places to edit |
|---|---|---|
| HTML markup — paragraphs, headings, buttons, diagram labels | 10,083 (27%) | ~232 elements (incl. 33 SVG `<text>` labels) |
| **Inside JavaScript** — questions, options, explanations, glossary | **27,977 (73%)** | **654 string literals** |

Roughly **886 separate places** hold text a teacher might reasonably want to change.

What is in the JavaScript half:

| Content | Count |
|---|---|
| Assessment items | **58** — 23 multiple-choice, 14 numeric, 12 true/false, 6 open-response, 2 error-spotting, 1 flowchart |
| Glossary terms (hover/tap definitions) | 31 |
| Flashcards | 10 |
| Free-recall checklist, size ladder, timeline order | 3 lists |

The failure mode is not a visible error. A stray apostrophe inside a JavaScript string ends the string early, the script stops parsing, and the lesson simply does nothing — no message, no clue. Nobody finds out until a student reports it.

**Video lessons do not have this problem.** Their editable content is a handful of fields — title, description, `videoId`, order — and teachers can already edit them through the existing screen. Everything below is about the interactive format only.

### The trap that matters most

In the current data format **the first option is always the correct answer**, and the UI shuffles options at render time:

```js
const opsH = (arr, cls) => shuf(arr.map((o, k) => ({ t: o[0], k })));
// ...
const ok = k === 0;   // index 0 is correct
```

The same convention applies to true/false reasons (`r[0]`) and flowchart choices (`rows[k][1][0]`).

**Consequence:** if a teacher reorders options — a completely reasonable thing to want — the answer key silently inverts. Students get marked wrong for correct answers and are shown the wrong explanation. Any editor **must** mark the correct option with an explicit checkbox, never by position. The format below does that.

---

## Part C — Splitting words from machinery

Two files per interactive lesson:

```
lesson.html          machinery: layout, simulations, quiz engine
lesson.content.json  words: everything a teacher may edit
```

At startup the lesson fetches its content file and fills itself in. Nothing else changes — simulations, gating, scoring and the spaced-review schedule all stay as they are.

This is a **move, not a rewrite.** The text already sits in clean structured arrays (`CP1`, `FIN`, `G`, …) that map one-to-one onto JSON.

### Before — a real question as it is stored today

```js
{id:'c11',t:'s1',q:'"অ্যাটম" শব্দটা এসেছে গ্রিক "অ্যাটমোস" থেকে। এর অর্থ কী?',
 o:[['অবিভাজ্য'],
    ['ক্ষুদ্র','পরমাণু ক্ষুদ্র ঠিকই, কিন্তু শব্দটার মানে "যাকে আর ভাগ করা যায় না"।'],
    ['নিরবচ্ছিন্ন','এটা ঠিক উল্টো — ...'],
    ['কঠিন','শব্দটার সাথে কঠিন-নরমের সম্পর্ক নেই; ...']],
 ex:'অ্যাটমোস = অবিভাজ্য। ডেমোক্রিটাস বলেছিলেন, ...'}
```

Correctness is carried by **position**. Nothing in the data says which option is right.

### After — the same question in the content file

```json
{
  "id": "c11",
  "section": "s1",
  "kind": "mcq",
  "question": "\"অ্যাটম\" শব্দটা এসেছে গ্রিক \"অ্যাটমোস\" থেকে। এর অর্থ কী?",
  "options": [
    { "text": "অবিভাজ্য", "correct": true },
    { "text": "ক্ষুদ্র",        "whyWrong": "পরমাণু ক্ষুদ্র ঠিকই, কিন্তু শব্দটার মানে \"যাকে আর ভাগ করা যায় না\"।" },
    { "text": "নিরবচ্ছিন্ন",  "whyWrong": "এটা ঠিক উল্টো — ..." },
    { "text": "কঠিন",        "whyWrong": "শব্দটার সাথে কঠিন-নরমের সম্পর্ক নেই; ..." }
  ],
  "explanation": "অ্যাটমোস = অবিভাজ্য। ডেমোক্রিটাস বলেছিলেন, ..."
}
```

The answer key is now explicit, options can be reordered freely, and the loader rebuilds the internal `o[0]`-first shape when it reads the file.

### Prose and diagram labels

Markup text gets a stable id and is replaced in place:

```html
<p data-t="s3.intro">পরমাণু ভাঙা যায় — তা তো জানা গেল। কিন্তু এর ভেতরটা দেখতে কেমন?</p>
```

```json
{ "prose": { "s3.intro": "পরমাণু ভাঙা যায় — তা তো জানা গেল। ..." } }
```

Ids must be meaningful (`s3.intro`, not `p17`) — they are what the editor shows the teacher as "where this appears".

The same applies to the 33 Bengali labels inside the SVG diagrams (`আলফা কণার উৎস`, `পাতলা সোনার পাত`, …). They are `<text>` nodes and get ids like `fig.goldfoil.source`. Worth doing: a mislabelled diagram is exactly the kind of thing a teacher spots and a developer does not.

### A validator runs before anything publishes

Non-negotiable; this is what stops a well-meaning edit from breaking a lesson:

| Check | Why |
|---|---|
| Every id in the HTML exists in the JSON, and vice versa | Catches a deleted or renamed block |
| Exactly one `"correct": true` per multiple-choice and true/false item | The answer-key trap above |
| Numeric items still parse as numbers; tolerance still present | A typo in `"a": 1.25` would mark every student wrong |
| Inline HTML balanced (`<b>`, `<p>` inside glossary definitions) | A stray tag breaks the layout |
| Bengali digits `০–৯` not silently replaced by `0–9` | Mixed digits look broken mid-sentence |
| Item count per section unchanged, or the change is intentional | Section gating thresholds depend on counts |

Fail closed: if validation fails, the old content stays live and the teacher sees what is wrong, in Bengali.

---

## Part D — Where edits get saved

The split above is identical under all three options. This is the only real decision.

| | Google Sheet | In-app form → GitHub commit | Backend / database |
|---|---|---|---|
| Teacher sees | A sheet, one row per text | A Bengali form on the site | The teacher chapter screen they already use |
| Login handled by | Google | Montola's own login | Montola's own login |
| Backend work needed | **None** | **None** | **Yes — see Part E** |
| Time to go live after save | ~2 min (rebuild) | ~2 min (rebuild) | Instant |
| Version history / undo | Google's own | Git | Must be built |
| New secret to protect | No | **Yes — a GitHub write token** | No |
| Works for **video** lessons too | No | No | **Yes — same screen, same flow** |

### Recommendation

**Go to the backend option.** It is the only one that puts both lesson formats in one place: a teacher opens a chapter, sees its lessons, and edits a video's title or an interactive lesson's text through the same screen they already know. The other two options only ever cover interactive lessons, leaving video edits somewhere else.

**If teachers need this before the backend is ready, use the Google Sheet as a stopgap.** It needs no new authentication and no new secret, and it is easy to walk back later — the sheet just stops being the source.

**Do not build the GitHub-commit option until the passwords are fixed.** It would place a token that can write to the repository behind a login whose password is published in a public repository.

---

## Part E — What the backend needs

### 1. The interactive content type

```
ContentItemType += INTERACTIVE

POST /v1/contents/interactive        TEACHER, create (chapter/topic id, title, order, HTML file)
PUT  /v1/contents/interactive/{id}   TEACHER, update
GET  /v1/contents/{id}               existing endpoint, returns the interactive shape
```

Reuse the object-storage attachment from PR #19 rather than inventing a second file path. The response needs the same `viewUrl` shape the shop already returns.

### 2. Editable content for both formats

```
GET    /v1/contents/{id}/text          public, the live editable text for this lesson
GET    /v1/contents/{id}/text/draft    TEACHER, the unpublished draft
PUT    /v1/contents/{id}/text/draft    TEACHER, save a draft
POST   /v1/contents/{id}/text/publish  TEACHER, validate then make the draft live
GET    /v1/contents/{id}/text/history  TEACHER, past versions
POST   /v1/contents/{id}/text/revert   TEACHER, restore a past version
```

For a **video** lesson the document is small — title, description, `videoId`, optional timestamps.
For an **interactive** lesson it is the content document from Part C.
Same endpoints, same draft/publish/undo flow, different body shape keyed by the content item's type.

Suggested table:

| Column | Type | Note |
|---|---|---|
| `id` | bigserial | |
| `content_item_id` | bigint → `content_items.id` | indexed |
| `version` | int | increments per publish |
| `status` | text | `draft` / `published` |
| `body` | jsonb | the whole content document |
| `edited_by` | bigint → `users.id` | |
| `edited_at` | timestamptz | |
| `note` | text | optional "what I changed" from the teacher |

Notes for whoever builds it:

- Keep every published version. Teachers will want to undo, and undo is the feature that makes them brave enough to edit at all.
- Run the Part C validator **server-side on publish**, not only in the browser. A client-side check is a convenience, not a guarantee.
- Draft and publish must be separate. A teacher mid-edit must never be live.
- Only `GET /v1/contents/{id}/text` is public. Everything else is TEACHER-gated.
- The interactive lesson should fall back to its bundled copy of the content if the API is unreachable, so a backend outage degrades to slightly stale text rather than a blank lesson.

---

## Open questions

These need a decision before anyone writes code.

1. **Does `Topic` stay?** The system has `chapter → topic → content`, one level more than `chapter → lesson`. Either keep topics as the grouping inside a chapter, or give each chapter one invisible default topic and hide the level from teachers. Hiding it is less to explain; keeping it is less to change.
2. **Who may edit?** Any `TEACHER`, or only the teachers assigned to that chapter? `teacher/assigned-chapters` already exists, so the narrower rule is available.
3. **Does a video lesson need more than a YouTube id?** Uploaded video, or captions, changes the storage question considerably.
4. **What happens to the two lessons already live at `/lessons`?** Either migrate them into real chapters, or keep `/lessons` as a staging area for lessons not yet attached to a chapter.

---

## Out of scope

Deliberately, so expectations are clear:

- **Simulations.** The chalk-halving, gold-foil and helium-builder interactions are code. Their *labels* become editable; their behaviour does not.
- **Adding or removing questions.** The first version lets teachers edit existing text only. Adding items changes gating thresholds and needs more thought.
- **Authoring a new interactive lesson.** Still a developer job. Writing one is a different problem from maintaining one.
- **Images and figures.** The SVG diagrams are hand-drawn markup; only their text labels come into scope.

---

## Order of work

1. **Fix the demo passwords.** Independent of everything here, and a precondition for two of the three options in Part D.
2. **Settle the open questions above**, particularly whether `Topic` stays.
3. **Add the `INTERACTIVE` content type** (Part E.1), reusing the PR #19 file attachment. After this, interactive lessons sit in real chapters and the `lesson:*` meta tags can go.
4. **Split one lesson** into HTML + content JSON, build the loader and the validator, and prove the lesson behaves identically end to end.
5. **Make that split the template** for every future interactive lesson, so the problem does not come back with the next one.
6. **Build the editing surface** (Part D) — one screen covering both formats.

Step 4 alone already removes most of the pain: after it, changing lesson text means editing one readable file where every string is a plain quoted value.

---

*Measurements and code references in this document were taken from the repository as of 2026-12-16.*
