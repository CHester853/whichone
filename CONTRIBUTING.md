# Contributing

[← Back to README](README.md)

Thanks for wanting to help! Bug reports, ideas and pull requests are all welcome.

## Reporting a bug or suggesting an idea

Open an [issue](https://github.com/CHester853/whichone/issues). For a bug, say:

- what you typed (sizes, units, prices),
- what you expected,
- what you saw,
- your phone or browser.

## Sending a pull request

1. Fork the repo and clone your fork (see [Getting started](docs/getting-started.md)).
2. Create a branch: `git checkout -b my-change`
3. Make your change. Keep it small and focused on one thing.
4. Run the tests: `node --test`
5. Push your branch and open a pull request against `main`. Describe what changed and why.

Collaborators with write access can push branches to this repo directly instead of forking. Please still use a pull request for anything bigger than a typo. **`main` is the live site.**

## Before you open a pull request

- [ ] `node --test` shows `fail 0`.
- [ ] If you changed the maths in `compare.js` or `format.js`, you added or updated a test in `tests/`.
- [ ] If you changed any app file, you bumped `CACHE` in `sw.js` (see [Publishing](docs/publishing.md)).
- [ ] You checked the screen on a phone-sized window, in **both** Banner and Cards views, at the **smallest and largest** text size.
- [ ] Buttons are still at least 44 × 44 px, and nothing scrolls sideways.

## Ground rules

- **Keep it simple.** Plain HTML, CSS and JavaScript, with no frameworks and no build step, so anyone can read and change it.
- **Keep it private.** Nothing typed into the app leaves the phone. No tracking or analytics.
- **Keep it readable.** Big text must keep working, and colour must never be the only signal.

By contributing, you agree that your contribution is released under the [MIT License](LICENSE).
