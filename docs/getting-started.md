# Getting started

[← Back to README](../README.md)

WhichOne is plain HTML, CSS and JavaScript. There's no framework, no build step and nothing to `npm install`.

## What you need

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 20 or later, to run the tests
- Python 3, for a quick local web server (already on macOS). Any static file server works.

## Get the code

```bash
git clone https://github.com/CHester853/whichone.git
cd whichone
```

To build your own version, fork the repo on GitHub first and then clone your fork.

## Run it on your computer

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/ in your browser.

To see it as it looks on a phone, open your browser's DevTools and turn on device mode (Chrome) or Responsive Design Mode (Safari).

> **Opening `index.html` directly doesn't work.** The app uses JavaScript modules and a service worker, and both need a web server (`http://`), not `file://`.

### Seeing your changes

The app saves itself for offline use, so after you edit a file the browser may still show the old version. Either:

- in DevTools, go to **Application → Service Workers** and tick **Update on reload**, or
- hard-reload the page (Cmd + Shift + R on Mac, Ctrl + Shift + R on Windows).

## Run the tests

```bash
node --test
```

This runs every file in `tests/`. You should see `fail 0` at the end.

The tests cover the maths (`compare.js`) and the text formatting (`format.js`). The screen itself (`app.js`) is checked by hand. See the checklist in [Contributing](../CONTRIBUTING.md#before-you-open-a-pull-request).

## Try it on a real iPhone

Your phone and computer must be on the same Wi-Fi.

1. Find your computer's local IP. On macOS, run `ipconfig getifaddr en0`.
2. Start the server with `python3 -m http.server 8000 --bind 0.0.0.0`.
3. On the iPhone, open `http://<your-ip>:8000/` in Safari.

Offline mode and **Add to Home Screen** need `https://`. Test those on the live site after publishing (see [Publishing](publishing.md)).
