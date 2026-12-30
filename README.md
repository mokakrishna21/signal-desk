# Signal Desk

[Try Signal Desk on Vercel](https://signal-desk-five-peach.vercel.app/)

Signal Desk suggests a queue and a next step for English product feedback. The classifier runs in the browser without an API key or server. The app keeps the pasted message in the current tab.

I had an idea for the Rentesy take-home and decided to build it as a small standalone app. I kept it focused on one workflow, triaging product feedback.

## How it works

Paste a customer message and select **Suggest a queue**. Signal Desk recommends a bug report, feature request, how-to question, or general feedback queue. It suggests a next step and flags ambiguous messages for human review.

## Evaluation

In a 16-message synthetic smoke test, Signal Desk routed 15 messages correctly and flagged one for review. I’d compare it with keyword rules on anonymized, human-labeled feedback and measure precision by queue and the share routed automatically.

## Preview locally

Run this command from the project directory and open <http://127.0.0.1:8765>.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

## Publish on GitHub Pages

Commit these files to the root of the `main` branch. In the repository's **Settings → Pages**, select **Deploy from a branch** and choose **main** and **/(root)**. GitHub Pages will show the live URL when publishing finishes.

The app uses relative URLs so its files load under the repository name on GitHub Pages.
