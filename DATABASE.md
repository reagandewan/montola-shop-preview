# Montola School — Database Handoff

Everything needed to build the production database. Written for the developer taking this on.

---

## Summary

| | |
|---|---|
| Engine | **PostgreSQL** (`org.hibernate.dialect.PostgreSQLDialect`) |
| Schema tool | **Flyway** — SQL migrations are the single source of truth |
| Hibernate | `ddl-auto: validate` — Hibernate will **not** create tables, only check them against the entities |

**The core schema already exists.** 12 Flyway migrations cover users, courses, content, payments and progress. Run them in order and the base database stands up.

**Three modules have no schema at all** — Shop, Academic Care and Notices. They currently run as in-memory JavaScript arrays with no database behind them. Writing tables and migrations for these is the main job. See [Part C](#part-c--modules-with-no-schema-yet).

---

## Repositories

| What | Where |
|---|---|
| Java/Spring backend — migrations, entities, config | `github.com/Avi-Dewan/Montola-School` |
| Frontend + demo backend, side by side | `github.com/reagandewan/montola-shop-preview` |
| Frontend with latest UI work | `github.com/reagandewan/montola-school-frontend` — branch `db-handoff` |

Live frontend: `https://montola-shop-v1.vercel.app/`
Live API: `https://montola-demo-backend.onrender.com/api`

---

## Part A — Existing schema (run these first)

Repo: `Avi-Dewan/Montola-School`
Path: `backend/src/main/resources/db/migration/`

Apply in version order:

```
init/V1__users.sql
init/V2__activation_tokens_and_reset_password.sql
init/V3__courses.sql
init/V4__contents.sql
init/V5__chapter_teacher.sql
init/V6__payments.sql
init/V7__content_progress.sql
2026.1.1/V8__update_enrollment_and_user.sql
2026.1.1/V9__add_refresh_token_table.sql
2026.1.1/V10__add_chapter_cover_image.sql
2026.1.1/V11__featured_chapters.sql
2026.3.1/V12__add_primary_keys.sql
```

New migrations for Part C should continue from **V13**.

---

## Part B — Entities (table relationships)

Path: `backend/src/main/java/com/montola/school/`

| Module | Entities |
|---|---|
| `auth/model/` | `User`, `ActivationToken`, `RefreshToken`, `ResetPasswordToken` |
| `course/model/` | `ClassEntity`, `Subject`, `Chapter`, `Topic`, `ContentItem`, `ChapterTeacher`, `FeaturedChapter` |
| `course/model/contents/` | `Lecture`, `Quiz`, `GooglePdfContent` |
| `course/model/contents/quiz/` | `QuizQuestion`, `QuizOption`, `QuizFillBlank`, `QuizWrittenAnswer`, `QuizTableMatching` |
| `learner/model/` | `Enrollment`, `ContentProgress` |
| `payment/model/` | `Payment` |

Content hierarchy: **Class → Subject → Chapter → ContentItem**, where a `ContentItem` is one of `LECTURE`, `QUIZ`, `PDF`, `ASSIGNMENT`.

---

## Part C — Modules with no schema yet

These run only as JavaScript arrays. **No tables, no entities, no migrations exist.**

Source: `github.com/reagandewan/montola-shop-preview` → `demo-backend/`

### C1 · Shop — `demo-backend/shopData.js`

Six arrays needing tables:

**`levels`**
```js
{ id: 1, name: "JSC", orderIndex: 0 }
```

**`products`**
```js
{ id: 5001, title: "Algebra — infographic notes", type: "NOTES", format: "INTERACTIVE",
  description: "...", levelId: 2, classId: 9, subjectId: 10, chapterId: 100,
  price: 80, status: "PUBLISHED", featured: true, preview: "...",
  content: { html: "..." } }
```
`levelId` / `classId` / `subjectId` / `chapterId` are all nullable — a product may be scoped to any level of the hierarchy, or none. `content.html` is a large text blob.

**`bundles`**
```js
{ id: 7001, title: "SSC practice pack", audience: "TEACHER_COACHING", accessMode: "DOWNLOAD",
  levelId: 2, subjectId: null, price: 90, status: "PUBLISHED",
  description: "...", productIds: [5007, 5008, 5009] }
```
`productIds` is a many-to-many — needs a join table.

**`entitlements`** — who owns what
```js
{ id: 8001, userId: 5, productId: 5001, bundleId: null, source: "PAYMENT",
  grantedAt: "2026-06-10T10:00:00" }
```
Exactly one of `productId` / `bundleId` is set. Worth a CHECK constraint.

**`payments`** — separate from the existing chapter `Payment` table
```js
{ id: 9101, userId: 5, productId: 5001, bundleId: null, amount: 80,
  senderNumber: "01711111111", transactionId: "SHOP1001", paymentMethod: "BKASH",
  status: "VERIFIED", verifiedAt: "...", verifiedByUserId: 1 }
```

**`classes`** — shop-side class list; reconcile against the existing `classes` table rather than duplicating it.

Enum values in use — `type`: `NOTES`, `WORKSHEET`, `DRILLSHEET`, `RECALL_CARD` and others; `accessMode`: `VIEW_ONLINE`, `DOWNLOAD`; `audience`: `STUDENT`, `TEACHER_COACHING`; `status`: `PUBLISHED`, `DRAFT`; payment `status`: `PENDING`, `VERIFIED`, `REJECTED`. Confirm the full set against `shopData.js` and `shopRoutes.js` before writing the enums.

### C2 · Academic Care leads — `demo-backend/careData.js`

```js
{ id: 4001, name: "Rahima Begum", phone: "01711223344", level: "Class 6-8",
  area: "Milanpur, Khagrachari", message: "Class 7 son, weak in Math.",
  status: "NEW", createdAt: "2026-06-28T10:00:00" }
```
`status`: `NEW`, `CONTACTED`, `ENROLLED`, `CLOSED`.

**This table holds real parents' names and phone numbers.** Treat it as personal data — restrict access and consider retention rules.

### C3 · Notices — `demo-backend/noticesData.js`

```js
{ id: 3001, title: "Admission open for the new batch", message: "...",
  type: "IMPORTANT", link: "/classes", active: true, orderIndex: 0 }
```

---

## Part D — Configuration

```
backend/src/main/resources/application.yml        # dialect, JPA
backend/src/main/resources/application-dev.yml    # dev profile + flyway
backend/src/main/resources/application-prod.yml   # prod profile + flyway
```

---

## Part E — API field names

`github.com/reagandewan/montola-school-frontend` (branch `db-handoff`) → `src/types/index.ts`

Shows exactly what each field is called in the JSON the frontend consumes. Useful because the names do not always match the columns.

One known example: the entity field is `isFree` (boolean), but Jackson serialises it to `free` in JSON, and the frontend expects `free`. Expect similar boolean cases.

---

## Please read before starting

The backend currently running in production is **`demo-backend`** — a Node/Express service holding all data in memory. It is not the Java backend.

Consequences, all live right now:

1. **Nothing persists.** Every restart wipes all data back to seed values, including real Academic Care leads. There is no database, no file storage, and no backup.
2. **Passwords are stored in plain text**, and every seeded account shares the password `password123` — including `admin@montola.test`.
3. Shop, Care and Notices exist **only** in that service. If it is replaced without porting them first, those features stop working.

Migrating to the Java backend on a real PostgreSQL database resolves all three.
