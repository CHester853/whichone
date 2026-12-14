# Publishing

[← Back to README](../README.md)

The live site is served by **GitHub Pages** from the `main` branch, root folder:
https://chester853.github.io/whichone/

**Anything pushed to `main` goes live within a minute or two.**

## Publishing a change

1. **Bump the cache version in `sw.js`:**
   ```js
   const CACHE = 'whichone-v1';   // change to 'whichone-v2', then v3, …
   ```
   **Do this every time any app file changes.** Without it, phones that already installed the app keep showing the old version.
2. Run the tests: `node --test`
3. Commit and push to `main`, or merge a pull request into `main`.
4. Wait 1–2 minutes, then open the live site. Close and reopen the installed app on your phone. It can take two opens before the new version shows.

You don't need to bump `sw.js` for changes to docs, `README.md` or tests. They aren't part of the app.

## Adding a new file to the app

If you add a file the app needs, such as a new image or script, also add it to the `FILES` list in `sw.js`. Otherwise it won't work offline.

## Publishing your own fork

1. Fork the repo on GitHub.
2. In your fork, go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. Your copy will be at `https://<your-username>.github.io/whichone/`.

All paths in the app are relative (`./`), so it works under any folder name.
