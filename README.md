# Instagram Without Reels

A small userscript for Instagram's website in Safari on the iPhone. It removes the endless parts (Reels feed, Explore grid) and keeps what involves people: home feed, stories, chats, profiles, search and single reels that friends send you.

It runs in the browser, on top of the normal website. The Instagram app isn't touched or needed. The script loads nothing, sends no data anywhere and has no tracking.

## What it does

Everything is on by default. To switch something off, open the script, change `true` to `false` in the `SETTINGS` block at the top, and [reload it](#updating-or-changing-settings).

| Setting | What it does |
| --- | --- |
| `hideReelsTab` | Removes the Reels button from the bottom bar |
| `blockReelsFeed` | Sends the endless Reels feed (`/reels/`) to the home page |
| `blockReelSwiping` | A single reel opens and plays, but you can't swipe to the next one |
| `searchWithoutExplore` | The magnifier opens plain search, and the Explore grid is blocked |
| `centerBottomBar` | Spreads the remaining bottom buttons evenly |
| `hideAppPrompts` | Removes "use the app" banners and buttons |
| `hideThreads` | Removes links and buttons to Threads |
| `qrCodeButton` | Adds a QR code button at the top right of your own profile |
| `doubleTapHeart` | Double-tap a chat message to react with ❤️ |
| `biggerMessageButtons` | Larger options, reply and react buttons next to chat messages |
| `breakageNotice` | Shows a small note if Instagram changed and a part of the script stopped working |

`doubleTapHeart` is the only setting that does something on your account: it presses Instagram's own ❤️ button when you double-tap. All others only change what you see or where a link leads.

## Install on the iPhone

You need iOS 15.1 or newer and the free app [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887).

1. Install **Userscripts** and open it once. Choose the folder where your scripts are kept, for example one in iCloud Drive or OneDrive.
2. Save `instagram-without-reels-ios.user.js` in that folder.
3. Turn the extension on in the iPhone's Settings, under Safari > Extensions > Userscripts (on newer iOS versions Safari is under Apps). Allow it for `instagram.com` only.
4. Open [instagram.com](https://www.instagram.com) in Safari and log in.
5. Open the Userscripts menu once, using the button in Safari's address bar, and check that the script is listed and switched on.

The Reels button should now be gone from the bottom bar.

**Use a normal Safari tab.** Safari extensions don't run in full-screen web apps that were added to the home screen.

## Updating or changing settings

1. Replace or edit the script file in your scripts folder. Keep only one copy, otherwise both run.
2. If the folder is in a cloud drive, make sure the iPhone has the new version. Open the cloud app (for example OneDrive) so it syncs, or tap the file once in the Files app. The iPhone may otherwise keep using the old file.
3. Close the Instagram tab in Safari and open it again.

Still seeing the old version? Open the Userscripts menu in Safari once, so the extension reads the folder again, then reload the page.

## If something stops working

Instagram changes its website often, and the script relies on how the pages are built. It checks itself while you browse: if something it needs is missing three times in a row, a small note tells you what may be broken, at most once a day. The check only looks at the page you have open. It sends nothing and keeps its counters in the browser.

It covers the bottom bar, the Reels and search buttons, chats, reel swiping and the QR code button. It can't tell when Instagram adds a new kind of app banner or Threads button, and now and then it may be wrong.

If something is broken, update to the latest version first. To find the cause, switch the affected setting off and see whether the problem goes away.

Icon and button labels are recognised in German and English. In other languages, `hideAppPrompts`, `doubleTapHeart` and `biggerMessageButtons` may do nothing.

## Development

The script is one plain JavaScript file without dependencies. Node.js is only needed for the checks:

```sh
npm install
npx playwright install webkit chromium
npm test
```

The checks run the script in WebKit (Safari's engine) and Chromium on a small mock of Instagram's pages. They also run on GitHub after every push. They show whether a change to the script broke something, but not whether Instagram has changed its website.

This project has no connection to Instagram or Meta.
