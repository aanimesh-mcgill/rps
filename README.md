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

The workflow publishes `public/` to Hosting. It also publishes Firestore rules on a push to `main` that changes `firestore.rules`, `firebase.json`, or the deployment workflow. A manual run on `main` publishes both. The rules step runs before the Hosting upload, so an error publishing rules stops that release. Check the Actions run for the live URL, then test Google sign-in, a private game save, and one opt-in leaderboard entry.

[Firebase Hosting GitHub integration](https://firebase.google.com/docs/hosting/github-integration)

## Create the Firebase Hosting credential

A service account is a Google Cloud identity for automation. Its JSON key lets GitHub Actions act as that identity. GitHub stores the key in an Actions secret and supplies it to the workflow when needed. The web `firebaseConfig` in the browser does a different job: it identifies the Firebase project.

1. Open [Google Cloud Service Accounts for rpsapp-ccdf1](https://console.cloud.google.com/iam-admin/serviceaccounts?project=rpsapp-ccdf1). Verify the project in the header, then choose **Create service account**.
2. Name it `github-rps-hosting`. Grant **Firebase Hosting Admin** and **API Keys Viewer** for this static live deployment. Finish account creation.
3. Open the new account → **Keys → Add key → Create new key → JSON → Create**. Google downloads the credential file. If your organization blocks key creation, ask the administrator for an approved deployment identity.
4. Open [the repository’s Actions secrets](https://github.com/aanimesh-mcgill/rps/settings/secrets/actions). Choose **New repository secret**. Name it `FIREBASE_SERVICE_ACCOUNT`, paste the entire downloaded JSON into **Secret**, and click **Add secret**. Keep that file out of Git, chat, and shared folders.
5. Open [Actions](https://github.com/aanimesh-mcgill/rps/actions), choose **Test and deploy to Firebase Hosting**, select **Run workflow** on **main**, then open the run. Verify the test job, the deploy job, and the live URL.

The alternative course path, `npx firebase-tools init hosting:github`, asks you to authorize GitHub, creates a service account and secret, and generates workflow files. Use the manual steps above for this repo’s existing workflow, which expects the exact secret name shown.

## Use an AI coding assistant

Open your repo in an assistant with repository or local workspace access, such as ChatGPT, Claude, or GitHub Copilot. Grant repository-specific access only if the assistant needs to inspect or write files. The project owner handles Google sign-in, approves repository access, and adds the secret directly in GitHub.

Example prompt: “Inspect my repository. Write a GitHub Actions workflow that runs npm ci and npm test on pull requests and deploys only successful main builds to Firebase Hosting. Reference an Actions secret named FIREBASE_SERVICE_ACCOUNT. Show the diff and tell me what to check in the first run.”

If deployment fails, copy only the relevant log lines after removing credentials. Ask the assistant to distinguish a missing secret, an incorrect project ID, and insufficient service-account permission.

After adding or rotating the deployment secret, run the workflow manually on `main` or push a commit to `main`. Saving a secret does not start a run. In the workflow summary, open the deploy job to find the Firebase Hosting URL.

## Compare different implementations

Start with the [version guide](versions/README.md) for runnable examples and a line-by-line explanation of the DOM lookup and module split.


## Publish Firestore rules automatically

**Hosting** serves the app files. **Firestore rules** control who can read or write the database. GitHub Actions can publish both with the same repository secret, **FIREBASE_SERVICE_ACCOUNT**. The service account also needs **Firebase Rules Admin** (`roles/firebaserules.admin`) on the Firebase project. Keep the existing key if the role was granted to the account that owns it.

1. Edit `firestore.rules` in Git and review the permission changes in a pull request. Pull requests run tests. They do not deploy.
2. Merge to `main`. The workflow tests the code, publishes rules when the relevant files changed, then deploys Hosting. The CI step uses the Firebase Rules API directly. The local Firebase CLI command can require additional permissions to check project services.
3. Open Actions and check **Publish Firestore rules** in the deploy job. Test the public leaderboard signed out and confirm that private history requires the owning account. The game tests check the JavaScript, so do a separate check for data permissions.

A rules deployment replaces the active rules for the database. Keep Git as the source of truth and commit any console edits back to the repo before the next deployment. To publish only rules from your computer, use the Firebase CLI command in **Set up Firebase** above.


The [version 5 guide](versions/05-react-node/README.md) covers local Node, access from another device on the same network, and deploying the Node backend to Firebase Cloud Functions.
