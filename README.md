# Signal Desk

Signal Desk suggests a queue and a next step for English product feedback. The classifier runs in the browser without an API key or server. The app keeps the pasted message in the current tab.

## Preview locally

Run this command from the project directory and open <http://127.0.0.1:8765>.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

## Publish on GitHub Pages

Commit these files to the root of the `main` branch. In the repository's **Settings → Pages**, select **Deploy from a branch** and choose **main** and **/(root)**. GitHub Pages will show the live URL when publishing finishes.

The app uses relative URLs so its files load under the repository name on GitHub Pages.
