![Instagram Without Reels: unofficial userscript for Safari on iOS](assets/banner.png)

# Instagram Without Reels

**Unofficial project. Not affiliated with, endorsed by or sponsored by Instagram or Meta. Instagram is a trademark of Meta.**

A userscript for instagram.com in Safari on iOS. It blocks the Reels feed and the Explore grid and changes a few other parts of the mobile website. It doesn't modify the Instagram app.

## Settings

The settings are at the top of `instagram-without-reels-ios.user.js`, in the `SETTINGS` block. All are `true` by default. `false` switches one off.

| Setting | Effect |
| --- | --- |
| `hideReelsTab` | Hides the Reels button in the bottom bar |
| `blockReelsFeed` | Redirects `/reels/` to the home page |
| `blockReelSwiping` | Single reels open, swiping to the next one is blocked |
| `searchWithoutExplore` | The search button opens `/explore/search/`, and `/explore/` redirects to the home page |
| `centerBottomBar` | Spaces the remaining bottom buttons evenly |
| `hideAppPrompts` | Hides "use the app" banners and buttons |
| `hideThreads` | Hides links and buttons to Threads |
| `qrCodeButton` | Adds a link to `/qr/` at the top right of your own profile |
| `doubleTapHeart` | Double-tapping a chat message presses Instagram's ❤️ reaction |
| `biggerMessageButtons` | Enlarges the options, reply and react buttons next to chat messages from 24 px to up to 48 px |
| `breakageNotice` | Shows a note when parts of the script no longer find what they need |

## Installation

Requires iOS 15.1 or later and the app [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887).

1. Open Userscripts and choose a folder for scripts.
2. Save `instagram-without-reels-ios.user.js` in that folder.
3. In the iOS settings, enable Userscripts under Safari > Extensions and allow it for `instagram.com`. On newer iOS versions, Safari is listed under Apps.
4. Open instagram.com in a Safari tab.

The script doesn't run in web apps opened full screen from the home screen, because Safari extensions aren't available there.

## Updating

1. Replace the file in the scripts folder. Two copies would both run.
2. If the folder is in a cloud drive, open that app so the file syncs. Until then, iOS may use the old version.
3. Close the Instagram tab and open it again.

If the old version still runs, open the Userscripts menu in Safari and reload the page.

## Limitations

- The script depends on the structure of Instagram's website. Changes there can break it.
- Labels are matched in German and English. In other languages, `hideAppPrompts`, `doubleTapHeart`, `biggerMessageButtons` and `breakageNotice` may not work correctly.
- `breakageNotice` appears after three failures in a row, at most once a day for each part. It covers the bottom bar, the Reels and search buttons, chats, reel swiping and the QR code button, but not app banners or Threads links. False alarms are possible.
- Topic searches can still show posts and reels.

## Privacy and account

- The script makes no network requests of its own and contains no tracking.
- `breakageNotice` stores its counters in the browser's `localStorage` for instagram.com.
- `doubleTapHeart` is the only setting that triggers an action on the account.
- Instagram could detect that the page was changed. Whether it does, and with what consequences, is not known.

## Tests

Requires Node.js.

```sh
npm install
npx playwright install webkit chromium
npm test
```

The tests run the script in WebKit and Chromium against a mock of Instagram's pages. GitHub Actions runs them on every push. They don't detect changes on the real website.

## License

[MIT](LICENSE). The license does not cover the Instagram logo in the images under `assets/`, which belongs to Meta.
