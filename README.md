# Campus Rock Paper Scissors

This is the instructor demo for [Web Dev Studio](https://rps-web-dev-studio.halvedyak6.chatgpt.site/). Guests can play and view the leaderboard. Signed-in players can save private games and open their rounds, and can opt in to sharing their score.

## Run it locally

Use Node.js 22 or newer. Run these commands from the repository root:

```sh
npm ci
npm test
npx http-server public -c-1
```

Open the local URL printed in the terminal. The supplied web configuration points to Firebase project `rpsapp-ccdf1`. For a student project or fork, replace the web configuration and project IDs with your own. To use sample data without Firebase, set the default export in `public/firebase-config.js` to `null`.

## Set up Firebase

Enable Google in Authentication → Sign-in method, authorize the app hostname in Authentication → Settings → Authorized domains, and create the default Cloud Firestore database. Include localhost if you test Google sign-in using that hostname locally.

Review `firestore.rules` and publish it from the Firestore Rules tab or with the commands below. Deploying rules replaces the active rules in this Firebase project.

```sh
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project rpsapp-ccdf1
```

## GitHub Actions deployment

Pull requests run the game tests. A push to `main` runs the same tests and deploys to the live Firebase Hosting channel only if they pass. You can also run it manually on `main` from the Actions tab.

A Firebase project administrator must supply a service-account JSON credential authorized to deploy **Firebase Hosting** in `rpsapp-ccdf1`. In this GitHub repository, go to **Settings → Secrets and variables → Actions → New repository secret**. Name it `FIREBASE_SERVICE_ACCOUNT` and paste the JSON there. Keep the JSON out of Git and chat. Then run **Test and deploy to Firebase Hosting** on `main`.

The workflow publishes only `public/` to Hosting. Deploy Firestore rules separately using the command above. Check the Actions run for the live URL, then test Google sign-in, a private game save, and one opt-in leaderboard entry.

[Firebase Hosting GitHub integration](https://firebase.google.com/docs/hosting/github-integration)
