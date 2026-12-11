# Appointment Registration and Notification System (CareQueue)

A small clinic queue system. The doctor or reception desk registers patients, generates appointment numbers and calls them. Any number of display screens show the called appointment in real time, with a chime and a spoken announcement.

Built with Node.js, plain HTML/CSS/JavaScript and a JSON file for storage, using KeshavSoft libraries for the JSON database (`@keshavsoft/kschema`), the UI rendering (`@keshavsoft/json-to-dom`) and the project skeleton (`@keshavsoft-org/express-todo`).

## Live demo

| Page | URL |
|---|---|
| Home | https://appointment-notification-system-kqmz.onrender.com/ |
| Doctor desk | https://appointment-notification-system-kqmz.onrender.com/doctor/ |
| Display (Lobby) | https://appointment-notification-system-kqmz.onrender.com/display/?screen=Lobby |
| Display (Room 2) | https://appointment-notification-system-kqmz.onrender.com/display/?screen=Room%202 |

Hosted on Render's free plan. Two things to know:

- After 15 minutes without visitors the server sleeps; the first visit after that takes about a minute while it wakes up.
- Render's free plan does not keep files between restarts, so the appointment list starts empty again after the server has slept or been redeployed. Running locally keeps `Data/Appointments.json` permanently.

Try it: open the doctor desk and one or two displays (click once on each display to allow sound), register a patient, then press **Call next patient**.

![Doctor desk](docs/screenshots/1-doctor-desk.png)
![Display screen](docs/screenshots/2-display-lobby.png)

---

## Contents

0. [Live demo](#live-demo)
1. [Features](#1-features)
2. [Installation and running](#2-installation-and-running)
3. [KeshavSoft repositories and packages used](#3-keshavsoft-repositories-and-packages-used)
4. [Additional dependencies](#4-additional-dependencies)
5. [Architecture](#5-architecture)
6. [Data model](#6-data-model)
7. [REST API](#7-rest-api)
8. [Real-time protocol](#8-real-time-protocol)
9. [Debugging notes](#9-debugging-notes)
10. [Testing](#10-testing)
11. [Screenshots](#11-screenshots)

---

## 1. Features

### A. Registration / Doctor interface (`/doctor/`)

| Requirement | How it works |
|---|---|
| Register a patient with name and mobile number | Form on the left. Input is trimmed, then validated by kschema against `Config/Schemas/Appointments.json` (name 2 to 60 characters, mobile exactly 10 digits). |
| Generate an appointment number | Sequential `A-001`, `A-002`, ... shown in a highlighted card after registering. |
| Save appointment details in a JSON file | `Data/Appointments.json`, written by kschema. |
| Display registered appointments | Table with status filter tabs (All / Waiting / Called / Completed) and search by name, number or mobile. |
| Call an appointment using a button | **Call** on each row, **Call next patient** (earliest waiting), and **Recall** to announce again. |
| Update status: Waiting, Called, Completed | Status dropdown on each row, plus **Mark completed** on the "Now serving" card. |
| Full CRUD | Create (register), Read (table, `/show/:pk`), Update (**Edit** name/mobile, status), Delete (two-click **Delete**). |

### B. Display interface (`/display/`)

| Requirement | How it works |
|---|---|
| Show the currently called appointment | Large "Now calling" panel. |
| Patient name and appointment number | Both shown in large type, readable across a waiting room. Mobile numbers never reach display screens. |
| Update when the doctor calls | Pushed instantly over WebSocket; the panel flashes. |
| Latest appointment status | The panel keeps the last called appointment and shows its live status (Called, then Completed). Side panels show "Up next" and "Recently called". |
| Notification sound (bonus) | Two-tone chime generated with the Web Audio API (no audio file needed). |

### Bonus features

| Bonus | Implementation |
|---|---|
| WebSocket-based real-time updates | `realtime/hub.js` (package `ws`) on the same port at `/ws`. |
| Audio announcements | Speech Synthesis API: "Appointment number A 7. Priya Nair, please proceed to the doctor." |
| Multiple display screens | Open any number of `/display/?screen=Name`. The doctor desk shows which screens are online. |
| Recovery after a browser refresh | The current appointment is derived from the JSON file, so the server always knows it. On load the display also draws the last state from `localStorage` instantly, then refreshes over REST and WebSocket. A refresh never repeats an announcement (tracked per tab in `sessionStorage`). |
| Extra: survives server restarts | The WebSocket client reconnects with backoff, falls back to REST polling while offline, and shows "Reconnecting. Showing the last known state." |

---

## 2. Installation and running

**Requirements:** Node.js 20.10 or newer (tested on Node 22) and npm.

```bash
git clone <this-repository-url>
cd appointment-system
npm install
npm start
```

Then open:

| Page | URL |
|---|---|
| Home (links to everything) | http://localhost:3000/ |
| Doctor / registration desk | http://localhost:3000/doctor/ |
| Display screen | http://localhost:3000/display/?screen=Lobby |
| Second display screen | http://localhost:3000/display/?screen=Room%202 |

Other commands:

```bash
PORT=4000 npm start          # different port (Windows PowerShell: $env:PORT=4000; npm start)
npm run dev                  # restart automatically on file changes
npm run seed                 # add 6 demo patients if the list is empty
npm run seed -- --reset      # clear Data/Appointments.json, then add demo patients
```

**Sound on the display:** browsers block audio until the user interacts with a page. The display shows a yellow "Click anywhere to turn on sound announcements" button until it has been clicked once. The **Sound** button in the header turns announcements on or off.

**Other devices on the same network:** open `http://<server-ip>:3000/display/` on a TV or tablet. Displays connect over WebSocket, so they do not need to be on the same machine.

---

## 3. KeshavSoft repositories and packages used

I searched the KeshavSoft npm account (`npm search maintainer:keshavsoft`, 228 packages) and the GitHub organisation, read the READMEs and the source of the candidates, and picked the ones that cover this assignment.

### Used

| Package (npm) | Repository | Used for | Where in this project |
|---|---|---|---|
| [`@keshavsoft/kschema`](https://www.npmjs.com/package/@keshavsoft/kschema) 1.18.1 | [keshavsoft/kschema](https://github.com/keshavsoft/kschema) | Schema-driven JSON file database: all CRUD and validation. Uses `query.findAll`, `query.findByPk`, `query.filterByColumns`, `query.aggregate.count`, `mutate.insertWithChecks`, `mutate.updateWithChecks`, `mutate.deleteWithChecks`. | `configLoader.js`, `api/v1/appointments/common/table.js`, `Config/Schemas/Appointments.json`, `scripts/seed.js` |
| [`@keshavsoft-org/express-todo`](https://www.npmjs.com/package/@keshavsoft-org/express-todo) 1.12.13 | [keshavsoft/express-todo](https://github.com/keshavsoft/express-todo) | Project scaffold. `npx @keshavsoft-org/express-todo simpleWithCrud` generated the skeleton (`app.js`, `configLoader.js`, `routes.js`, `server.js`, `port.js`, `config.json` with `DataPath`/`SchemaPath`). Its `labManagement` template is the model for the API layout `api/v1/<table>/<action>/controller.js + service.js` with an `end-points.js` router and a `rest.http` file. | Project root files, `api/` folder layout |
| [`@keshavsoft/json-to-dom`](https://www.npmjs.com/package/@keshavsoft/json-to-dom) 43.1.1 | [keshavsoft/json-to-dom](https://github.com/keshavsoft/json-to-dom) | Renders every dynamic part of both interfaces from JSON specs (`{ tagName, classList, attributes, textContent, children }`) without `innerHTML`. | `Public/common/render.js`, `Public/common/toast.js`, `Public/doctor/specs.js`, `Public/display/specs.js` |
| [`@keshavsoft/json-to-tag`](https://www.npmjs.com/package/@keshavsoft/json-to-tag) 1.13.1 | [keshavsoft/json-to-tag](https://github.com/keshavsoft/json-to-tag) | Dependency of json-to-dom: turns a spec into DOM elements. | Served to the browser via the import map |
| [`spec-to-dom`](https://www.npmjs.com/package/spec-to-dom) 1.2.2 | [keshavsoft/spec-to-dom](https://github.com/keshavsoft/spec-to-dom) | Dependency of json-to-dom: mounts nodes into a container by id. | Served to the browser via the import map |
| [`json-traversal`](https://www.npmjs.com/package/json-traversal) 1.20.1 | [keshavsoft/json-traversal](https://github.com/keshavsoft/json-traversal) | Dependency of json-to-tag: walks the `children` tree. | Served to the browser via the import map |

[`tally-cloud-server`](https://www.npmjs.com/package/tally-cloud-server) ([repo](https://github.com/keshavsoft/tally-cloud-server)) was used as a reference only: it is KeshavSoft's Express + `ws` WebSocket relay, which is why this project uses `ws` for real-time communication.

**How the browser gets json-to-dom:** the KeshavSoft packages are plain ES modules. `routes.js` serves them from `node_modules` under `/vendor/...`, and each HTML page has an `<script type="importmap">` that maps the bare names (`@keshavsoft/json-to-dom`, `spec-to-dom`, ...) to those URLs. No bundler, no CDN, works offline.

### Evaluated but not used

| Package | Why not |
|---|---|
| `js-table-builder` ([jsTableBuilder](https://github.com/keshavsoft/jsTableBuilder)) | Good for read-only tables with search, but the appointment table needs per-row buttons and a status dropdown wired to the API. json-to-dom gives that control with fewer moving parts. |
| `json-to-dom-table`, `json-renderers` | Built on the same json-to-dom engine but pull in a larger chain (`declarative-spec`, `dom-primitive-*`, `json-renderers-build-table`) and expect Bootstrap. Using json-to-dom directly keeps the code easy to explain. |
| `ks-web-components` | Tailwind-based web components loaded from a CDN; not needed for two screens. |
| `json-api-builder` (orchestrator) | Generates a Hono backend. KeshavSoft's own `express-todo` CRUD template uses Express + kschema, so I followed that combination. |
| `json-crud-ui-*`, `json-crud-cli` | CLI scaffolders for generic CRUD table pages, not libraries used at runtime. |
| `monaco-json-studio-preview` (BroadcastChannel live updates) | BroadcastChannel only reaches tabs in the same browser. Display screens run on other devices, so WebSocket is required. |

---

## 4. Additional dependencies

| Package | Why it is needed |
|---|---|
| [`express`](https://expressjs.com/) 5 | HTTP server, routing and static files. It is the framework KeshavSoft's `express-todo` templates are built on (their `simpleWithCrud` template depends on `express` and `@keshavsoft/kschema`), so it complements rather than replaces KeshavSoft functionality. |
| [`ws`](https://github.com/websockets/ws) 8 | WebSocket server. Node.js has a built-in WebSocket *client* but no server. I did not find a general-purpose KeshavSoft WebSocket library; KeshavSoft's `tally-cloud-server` uses `ws` itself. |

Everything else is standard Node.js (`http`, `fs`, `path`, `url`) and browser APIs (`fetch`, `WebSocket`, Web Audio, Speech Synthesis, `localStorage`, `sessionStorage`).

---

## 5. Architecture

```mermaid
flowchart LR
    subgraph Browsers
        D["Doctor desk<br/>/doctor/"]
        S1["Display: Lobby<br/>/display/?screen=Lobby"]
        S2["Display: Room 2<br/>/display/?screen=Room 2"]
    end

    subgraph Server["Node.js server (one port)"]
        API["Express REST<br/>/api/v1/appointments/*"]
        SVC["controller.js + service.js<br/>per action"]
        KS["@keshavsoft/kschema"]
        FILE[("Data/Appointments.json")]
        NOTIFY["common/notify.js"]
        HUB["realtime/hub.js<br/>WebSocket /ws"]
    end

    D -- "fetch (register, call, status...)" --> API
    S1 -- "fetch /displayState on load" --> API
    API --> SVC --> KS --> FILE
    SVC -- "after every change" --> NOTIFY --> HUB
    HUB -- "full state" --> D
    HUB -- "public state (no mobiles)" --> S1
    HUB -- "public state (no mobiles)" --> S2
```

**Principles**

- **The JSON file is the single source of truth.** The "current appointment" is not kept in memory; it is computed from the rows (the most recently called appointment that is Called or Completed). This is why refreshes and server restarts lose nothing.
- **REST for commands, WebSocket for notifications.** Every change goes through a REST endpoint. After it is saved, the server pushes the new state to every connected screen. Screens never send commands over the socket.
- **Each role gets the view it needs.** Doctor desks receive the full list. Display screens receive only the current appointment, the next five, the last four called and the counts, without mobile numbers.
- **UI as data.** Each screen has a `specs.js` with pure functions that return JSON specs; `render()` turns them into DOM with json-to-dom. Buttons carry `data-action` / `data-pk` attributes and one delegated listener per area handles them, so specs stay plain JSON.

### Folder structure

```
appointment-system/
├── app.js                  entry: loadConfig -> /api -> static -> HTTP server -> WebSocket hub
├── configLoader.js         kschema.loadConfig({ DataPath, SchemaPath }) with absolute paths
├── config.json             { "DataPath": "Data", "SchemaPath": "Config/Schemas" }
├── routes.js               static files: Public/ and /vendor/* (KeshavSoft browser modules)
├── server.js, port.js      HTTP server (from the express-todo template)
├── Config/Schemas/
│   └── Appointments.json   kschema schema: fields, validation, defaults
├── Data/
│   └── Appointments.json   the data file
├── api/
│   ├── routes.js           /api, JSON body parsing, 404 and bad-JSON handling
│   └── v1/
│       ├── routes.js       /api/v1
│       └── appointments/
│           ├── end-points.js     all routes for the table
│           ├── rest.http         ready-made requests (VS Code REST Client)
│           ├── common/
│           │   ├── table.js      the only file that calls kschema
│           │   ├── snapshot.js   current appointment, counts, display view
│           │   ├── notify.js     push state to screens after a change
│           │   ├── errors.js     HttpError, kschema message translation
│           │   └── input.js      trimming, timestamps
│           ├── showAll/  show/  current/  displayState/      (read)
│           ├── insert/  modify/  del/                         (create, update, delete)
│           └── call/  callNext/  status/                      (calling and status)
│               each: controller.js (HTTP + notify) and service.js (logic)
├── realtime/
│   └── hub.js              WebSocket server, roles, presence, heartbeat
├── Public/
│   ├── index.html          home page with links
│   ├── common/             base.css, api.js, realtime.js, render.js, toast.js, format.js
│   ├── doctor/             index.html, doctor.css, doctor.js, specs.js
│   └── display/            index.html, display.css, display.js, specs.js, announcer.js
├── scripts/seed.js         demo data
└── docs/screenshots/
```

### What happens when the doctor presses "Call"

1. `doctor.js` catches the click (delegated listener), reads `data-pk`, calls `api.call(pk)` -> `POST /api/v1/appointments/call/4`.
2. `end-points.js` routes to `call/controller.js`, which calls `call/service.js`.
3. The service converts `"4"` to the number `4`, loads the row with `kschema findByPk`, refuses if it is already Completed (409), then saves `Status: "Called"`, `CallCount + 1`, `CalledAt: now` with `kschema updateWithChecks`. kschema validates against the schema and writes `Data/Appointments.json`.
4. The controller calls `notifyChange("called", appointment)`. `notify.js` builds the snapshot once and `hub.js` sends the full version to doctor sockets and the public version to display sockets.
5. Each display receives `{ type: "state", reason: "called", appointment, current, upNext, recent, counts }`, re-renders, saves the view to `localStorage`, and because `reason` is `"called"`, flashes the panel, plays the chime and speaks the announcement. The key `pk:CallCount` is stored in `sessionStorage` so the same call is never announced twice in a tab.
6. The doctor desk re-renders from the same message (and from its own REST reload).

---

## 6. Data model

`Config/Schemas/Appointments.json` (kschema schema):

| Field | Type | Rules |
|---|---|---|
| `pk` | number | Primary key, generated by kschema (highest + 1) |
| `AppointmentNo` | text | `A-001`, `A-002`, ... pattern `^A-[0-9]{3,}$` |
| `PatientName` | text | Required, 2 to 60 characters |
| `MobileNumber` | text | Required, exactly 10 digits (spaces and dashes are removed first) |
| `Status` | text | `Waiting`, `Called` or `Completed`; default `Waiting` |
| `CallCount` | number | How many times it has been called (recalls), min 0 |
| `CreatedAt`, `CalledAt`, `CompletedAt` | text | ISO timestamps |

Example row in `Data/Appointments.json`:

```json
{
  "AppointmentNo": "A-004",
  "PatientName": "Priya Nair",
  "MobileNumber": "9000012345",
  "Status": "Called",
  "CallCount": 1,
  "CreatedAt": "2026-12-11T21:21:45.770Z",
  "CalledAt": "2026-12-11T21:25:02.118Z",
  "CompletedAt": null,
  "pk": 4
}
```

**Status rules**

- **Call** a Waiting or Called appointment: becomes Called, `CallCount` goes up, announced on displays. A Completed appointment cannot be called (set it back to Waiting first).
- **Call next** calls the earliest Waiting appointment.
- Choosing **Called** in the dropdown is the same as pressing Call.
- **Completed** records `CompletedAt`. It stays on the display as "Last called ... Completed" until the next call.
- **Waiting** puts it back in the queue and clears `CalledAt`.

---

## 7. REST API

Base URL: `http://localhost:3000/api/v1/appointments`. All responses are JSON; errors are `{ "error": "message" }`. Ready-made requests are in [`api/v1/appointments/rest.http`](api/v1/appointments/rest.http).

| Method | Path | Body | Result |
|---|---|---|---|
| GET | `/showAll` | | All appointments, registration order |
| GET | `/showAll?status=Waiting` | | Filtered with kschema `filterByColumns` |
| GET | `/show/:pk` | | One appointment |
| GET | `/current` | | `{ current }`: the most recently called appointment or `null` |
| GET | `/displayState` | | Public view for display screens |
| POST | `/insert` | `{ PatientName, MobileNumber }` | 201 + new appointment with its number |
| PUT | `/modify/:pk` | `{ PatientName?, MobileNumber? }` | Updated appointment |
| PUT | `/status/:pk` | `{ Status }` | Updated appointment |
| POST | `/call/:pk` | | Called (or recalled) appointment |
| POST | `/callNext` | | Earliest waiting appointment, now Called; 404 if none |
| DELETE | `/del/:pk` | | Deleted appointment |

Error codes: `400` validation or bad input, `404` not found, `409` calling a completed appointment, `500` unexpected.

---

## 8. Real-time protocol

Connect to `ws://<host>/ws?role=doctor` or `ws://<host>/ws?role=display&screen=Lobby`.

| Message (server to client) | When | Content |
|---|---|---|
| `{ type: "state", reason: "connect", ... }` | Right after connecting (this is what restores a refreshed page) | Current state |
| `{ type: "state", reason, appointment, ... }` | After every change. `reason` is `registered`, `updated`, `called`, `status` or `deleted` | Doctor: `current`, `appointments`, `counts`. Display: `current`, `upNext`, `recent`, `counts` (no mobile numbers) |
| `{ type: "presence", displays: [...], doctors }` | When a screen connects or disconnects (doctor desks only) | Names of connected display screens |

The server pings every 30 seconds and drops sockets that stop answering. Clients reconnect with backoff (1 s, 2 s, 4 s ... up to 15 s) and poll the REST API every 5 s while disconnected.

---

## 9. Debugging notes

Things I found while reading the library source and testing, and how the code handles them. These are the first places to look if something goes wrong.

**kschema (`@keshavsoft/kschema` 1.18.1)**

| Observation | Handling |
|---|---|
| The npm README shows `kschema.loadConfig({ dataPath })` and `users.insert(...)`, but the published code (v18) uses `DataPath` / `SchemaPath` and the `table.query.*` / `table.mutate.*` methods. | Followed the source and KeshavSoft's own `express-todo` template. |
| Paths are built as `` `${DataPath}/${table}.json` ``, relative to the folder you start Node from. | `configLoader.js` resolves both paths against the project folder. |
| It writes files but does not create the `Data` folder. | `configLoader.js` creates it with `mkdirSync({ recursive: true })`. |
| `updateBase` / `deleteBase` find rows with `row.pk === pk` (strict). A pk from the URL is the string `"4"` and never matches. | `toPk()` in `common/errors.js` converts and validates every pk. |
| `updateWithChecks(pk, record)` validates the record as a whole row, so a partial update like `{ Status }` fails with "PatientName is required". | `saveRecord()` always merges the existing row with the changes first. |
| The default-value validator reads `defaultValue`; some KeshavSoft template schemas write `defaultvalue`, which is ignored. | The schema uses `defaultValue`. |
| Validation stops at the first failing field and throws plain errors like `Insert failed [Appointments]: MobileNumber format invalid`. | `fromKSchemaError()` turns them into readable 400 responses. |
| File access is synchronous. | Each request's read, change and write happens without interruption in Node's single thread, so two quick registrations cannot get the same number. |

**json-to-dom (`@keshavsoft/json-to-dom` 43.1.1)**

| Observation | Handling |
|---|---|
| A single spec replaces the container's content, but an array of specs is appended. | `render()` clears the container first. `toast()` uses the append behaviour on purpose. |
| Children are appended after the parent's properties are set, so `{ properties: { value } }` on a `<select>` has no option to select yet. | Options use the boolean attribute `selected: true`. |
| Falsy children are skipped, but the number `0` would be rendered as text. | Conditional children use boolean conditions (`isCalled && spec`). |

**Browser**

| Observation | Handling |
|---|---|
| Autoplay policy blocks audio until a user gesture. | Banner prompting one click; `AudioContext` is resumed on the first click or key press. |
| A CSS rule like `.btn { display: inline-flex }` overrides the `hidden` attribute. | `[hidden] { display: none !important; }` in `base.css`. |
| `localStorage` is shared by all tabs, so using it to remember "already announced" would stop a second display tab in the same browser from announcing. | Announcement memory uses `sessionStorage` (one per tab, survives a refresh). |

**Useful checks**

- Server terminal prints the doctor and display URLs on start.
- Browser DevTools > Network > WS > `/ws` > Messages shows every state message.
- `Data/Appointments.json` can be opened at any time to see what is stored.
- The connection pill (Live / Reconnecting / Offline) on both screens shows the WebSocket state.

---

## 10. Testing

Tested end to end in headless Chromium (Playwright) against a running server, with one doctor desk and two displays:

- registration with valid and invalid input (short name, 5-digit mobile, missing name, malformed JSON)
- number generation `A-001` to `A-010`
- Call, Call next, Recall (announcement key changes from `2:1` to `2:2`), Mark completed, status dropdown, calling a completed appointment (409)
- both displays update within the same second; flash and announcement trigger on calls only
- Edit, two-click Delete, filter tabs, search
- display refresh: same appointment shown, no repeated announcement
- server stopped while a display is open: "Reconnecting" notice, last state kept; server restarted: reconnects by itself and shows the next call
- doctor desk shows "2 displays online (Lobby, Room 2)"

Manual check: `npm run seed -- --reset`, open the doctor desk and two displays, click once on each display to allow sound, then press **Call next patient**.

---

## 11. Screenshots

| | |
|---|---|
| Doctor desk after registering (appointment number card, now serving, table) | ![](docs/screenshots/1-doctor-desk.png) |
| Doctor desk after calling the next patient | ![](docs/screenshots/4-doctor-after-call.png) |
| Validation message from the schema | ![](docs/screenshots/5-validation-error.png) |
| Display screen (Lobby) | ![](docs/screenshots/2-display-lobby.png) |
| Display flashing on a new call | ![](docs/screenshots/3-display-new-call-flash.png) |
| Second display (Room 2) on a small screen | ![](docs/screenshots/6-display-room2-small-screen.png) |
