# Gen 32 Exam (Version C): Fix the Takoradi Bread House 🍞

Hello, coder! 👋 The Takoradi Bread House app is almost ready to open, but some parts are broken or not finished. Your job is to fix them so the app works the way this page describes.

**Time for this part:** about 65 minutes. Partly working code still earns marks.

## How to start

1. Download the zip file from the Google Drive link your teacher gives you.
2. Right-click the zip and choose **Extract All**. Open the extracted folder (the one with `package.json` in it) in VS Code.
3. Open the terminal in VS Code and run these, one line at a time:

```
git init
git add .
git commit -m "Start"
npm install
npm test
```

4. Lots of red is normal at the start! Fix a problem, run the tests again, and watch the red turn green. 🎉
5. Commit often with clear messages.

## When you are done: put it on GitHub

1. On github.com, make a **New repository** called `gen32-exam-c-yourname`. Keep it **Public** and do not add a README.
2. In the VS Code terminal run these, one line at a time, with your own GitHub username:

```
git add .
git commit -m "My exam"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/gen32-exam-c-yourname.git
git push -u origin main
```

3. Open your repository in the browser, copy its address and paste it into your exam in Catalina.

**Run one part at a time.** Every part below tells you its own command. Run it, fix the code, run it again. When it turns green, move on. To check everything at once, run `npm test`.

- Part A: `npm run test:html`
- Part B: `npm run test:utils`
- Part C: `npm run test:api`
- Part D: `npm run test:app`
- Part E: `npm run test:server`
- Part F: `npm run test:schema`
- Part G: `npm run test:deploy`

**Please do not edit the `tests/` folder.** The tests are the judge. You do not need MongoDB, because the tests use a pretend database.

Where things are: `client/` is the React front end, `server/` is the Express and Mongoose back end.

## How to read this page

Each item says **Problem** (what is wrong now) and **Should be** (what it must look like or do when you are finished).

## Part A: The web page (`client/index.html`) · 10 marks

**Run this part:** `npm run test:html`

- **Problem:** The page is missing its basic setup (doctype, language, charset, viewport, a real title).
  **Should be:** A proper HTML page with all of these, and a title that names the shop.
- **Problem:** The page is built from plain `div`s.
  **Should be:** One `header`, one `nav`, one `main` and one `footer`, with the React `#root` inside `main`.
- **Problem:** The links are loose and Tailwind is not loaded.
  **Should be:** The links sit in a list inside the nav, and point to `#bread` and `#basket`. Tailwind is loaded from its CDN.
- **Problem:** The navbar has no styling.
  **Should be:** The shop name on the left and the links on the right (flex, space between, centred). On a phone the links are hidden; from the `md` size up they show.
- **Problem:** The footer has no styling.
  **Should be:** A background colour, light text, and centred text.

## Part B: Helper functions (`client/src/utils.js`) · 10 marks

**Run this part:** `npm run test:utils`

- **Problem:** Prices show as `GH₵ 45`.
  **Should be:** `formatPrice(45)` gives `GH₵ 45.00`, and `formatPrice(7.5)` gives `GH₵ 7.50`.
- **Problem:** The basket total ignores how many pieces you took.
  **Should be:** `basketTotal` adds up price × pieces for every line. An empty basket gives `0`.
- **Problem:** Searching for `teab` does not find `Teabread`, and extra spaces break it.
  **Should be:** `filterBread` ignores capital letters and spaces around the text. Empty text keeps every bread.

## Part C: Talking to the server (`client/src/api.js`) · 10 marks

**Run this part:** `npm run test:api`

- **Problem:** When the server answers with an error, the app carries on as if all is fine.
  **Should be:** The helper throws an `Error` that carries the server's `error` message.
- **Problem:** Adding a bread sends data the server cannot read.
  **Should be:** `addBread` sends a `POST` with the header `Content-Type: application/json` and a JSON body.
- **Problem:** Deleting a bread crashes, because the server answers `204` with nothing inside.
  **Should be:** `removeBread` works when there is no body.

## Part D: The React app (`client/src/App.jsx`) · 20 marks

**Run this part:** `npm run test:app`

- **Problem:** Nothing tells the user the bread is loading, and a failed load is silent.
  **Should be:** `Loading...` shows while loading. If loading fails, an alert shows `Could not load bread`.
- **Problem:** The bread cards are not laid out nicely.
  **Should be:** A grid with 1 column, 2 from `md`, and 3 from `lg`. Each card is rounded, padded, and has a shadow.
- **Problem:** You can buy a bread that is sold out, and the basket changes by itself.
  **Should be:** A sold-out bread shows a `Sold out` badge and its **Add to basket** button is disabled. Nothing is added until the button is clicked.
- **Problem:** Adding to the basket is broken (it changes state directly, and the same bread makes extra lines).
  **Should be:** Each click adds 1 pc. Clicking the same bread again turns that one line into `2 pc`.
- **Problem:** The basket has no friendly messages.
  **Should be:** Lines look like `Sugarbread x 2 pc`, with `Total: GH₵ 90.00` below. When empty it says `Your basket is empty.` A **Clear basket** button empties it.
- **Problem:** Searching shows no message when nothing matches.
  **Should be:** `No bread matches your search.`
- **Problem:** The add form accepts empty names and sends the price as text.
  **Should be:** The name is trimmed, an empty name is ignored, the price is sent as a number, the new bread appears, and the form is cleared.
- **Problem:** Delete does not update the screen.
  **Should be:** The bread disappears from the list **and** from the basket.

## Part E: The API (`server/app.js`) · 30 marks

**Run this part:** `npm run test:server`

All answers are JSON. Errors look like `{ "error": "message" }`.

- **Problem:** The server cannot read the data sent to it.
  **Should be:** `express.json()` runs before the routes.
- **Problem:** `GET /api/bread` is in the wrong order and ignores the filters.
  **Should be:** Newest first. `?status=sweet` and `?inStock=true` filter the list.
- **Problem:** `GET /api/bread/:id` for a missing bread answers `200` with nothing.
  **Should be:** `404` with `{ "error": "Bread not found" }`.
- **Problem:** `POST /api/bread` saves anything the client sends, and answers `200`.
  **Should be:** Only `name`, `price`, `status` and `inStock` are saved. It answers `201`.
- **Problem:** `PATCH /api/bread/:id/stock` returns the old bread, and a missing bread is not handled.
  **Should be:** It changes `inStock` and returns the **updated** bread. A missing bread gives `404`.
- **Problem:** `DELETE /api/bread/:id` always says `200`.
  **Should be:** `204` when deleted, `404` when the bread does not exist.
- **Problem:** Errors are sent from every route, and they show database details.
  **Should be:** Every route passes errors to one error-handling middleware with `next(error)`. That middleware answers:
  - a badly formed id: `400` `Invalid id`
  - a validation problem: `400` with its message
  - broken JSON: `400` as JSON
  - anything else: `500` `Server error` (never any database details)
- **Problem:** A wrong URL gives a plain page.
  **Should be:** A JSON `404` that says the route was not found.

## Part F: The schema (`server/models/Bread.js`) · 10 marks

**Run this part:** `npm run test:schema`

- **Problem:** The schema accepts anything.
  **Should be:**
  - `name`: required, trimmed, 3 to 60 characters
  - `price`: a number, at least 0, default 0
  - `status`: only `plain` or `sweet`, default `plain`
  - `inStock`: true or false, default `true`
  - `createdAt` and `updatedAt` are added automatically

## Part G: Safe and ready to deploy · 10 marks

**Run this part:** `npm run test:deploy`

- **Problem:** A secret, a database password and the port are typed in `server/index.js`, and the password is printed.
  **Should be:** The server reads `PORT` (default 8000), `MONGO_URI` and `CLIENT_URL` from the environment. Nothing secret is typed or printed.
- **Problem:** Any website can call the API.
  **Should be:** CORS only allows the `CLIENT_URL` address.
- **Problem:** Secrets could be pushed to GitHub, and nobody knows what to set.
  **Should be:** `server/.gitignore` has `.env` and `node_modules`. A `server/.env.example` lists `PORT`, `MONGO_URI`, `CLIENT_URL` and `JWT_SECRET` with **fake** values.
- **Problem:** Render does not know how to start the server.
  **Should be:** `server/package.json` has a `start` script: `node index.js`.
- **Problem:** The front end always calls `localhost`.
  **Should be:** `client/src/main.jsx` uses `import.meta.env.VITE_API_URL`, and `client/.env.example` has `VITE_API_URL=` with an example address.

## Friendly tips 💡

- Read the name of a failing test slowly. It tells you what is wrong.
- Fixing one problem can turn several tests green.
- If you are stuck for 5 minutes, move to another part and come back.

You can do this! One test at a time. ✨
