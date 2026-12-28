<div align="center">

# Lari Dari Mak! 🩴

**Kau buat salah. Mak dah nampak. Selipar dah terbang.**

A Malaysian endless runner for phones and desktops, built with JavaScript and HTML Canvas.

### [▶ Play Lari Dari Mak!](https://lari-dari-mak.vercel.app/)

[Controls](#controls) · [The chase](#the-chase) · [Leaderboard](#leaderboard) · [Run locally](#run-locally) · [Development](#development)

<a href="https://lari-dari-mak.vercel.app/">
  <img src="docs/pasar-malam.png" alt="Play Lari Dari Mak! Mak throws a slipper as the runner jumps over a burger stall at a Malaysian night market." width="100%">
</a>

</div>

You’ve just changed the Wi-Fi password, or maybe you finished the last of the *kuih raya*. Whatever you did, Mak is right behind you. Dodge the traffic, grab a bag of *teh ais* and see how far you can get before she catches up.

**Make it to 1,000 metres and Mak gets a motorcycle.**

## Controls

Open [lari-dari-mak.vercel.app](https://lari-dari-mak.vercel.app/) and press **LARI!** You can play immediately in your browser.

| Action | Touch | Keyboard |
|---|---|---|
| Jump | Tap anywhere | <kbd>Space</kbd> / <kbd>↑</kbd> / <kbd>W</kbd> |
| Double jump | Tap again in midair | Press jump again |
| Slide | Swipe down, then hold to stay low | Hold <kbd>↓</kbd> / <kbd>S</kbd> |
| Land and slide | Swipe down in midair | Press <kbd>↓</kbd> / <kbd>S</kbd> in midair |
| Pause | Tap ⏸ | <kbd>P</kbd> / <kbd>Esc</kbd> |
| Toggle sound | Tap 🔊 | <kbd>M</kbd> |

## The chase

| Distance | Location | Watch out for |
|---:|---|---|
| 0 m | Kampung | Chickens, open drains and falling durians |
| 300 m | Taman Perumahan | Bicycles and Myvis |
| 600 m | Pasar Malam | Burger stalls and delivery riders |
| 1,000 m | Pekan | Mak on two wheels |
| 1,500 m | Bandar KL | Night traffic under the Twin Towers |

At 250 m, Mak loses her patience and starts throwing faster. Every 500 m, she fires three slippers in a row. Watch the warning and **jump over low throws** or **duck under high ones**.

### Pickups and scoring

| Pickup | What it does |
|---|---|
| 🍰 **Kuih lapis** | Spend it in **Kedai** to unlock characters, outfits and slippers. Save 20 for a second chance once per run. |
| 🧋 **Teh ais ikat tepi** | Pull ahead and smash through obstacles for three seconds. |
| 💬 **Alasan** | Block one hit with a well-timed “Adik yang buat!” |

Each clean dodge earns 10 points for an obstacle or 50 for a slipper. Every five consecutive dodges increases the multiplier, up to **5×**. Last-second dodges earn two extra kuih. The leaderboard ranks **distance**, so you can chase a high combo and a distance record on the same run.

### After the run

- **Profil** lets you pick an avatar and review your totals and last 20 runs.
- **Misi** tracks daily rewards and five achievements. Rewards are credited when the run ends.
- **Cabar kawan** shares a link with your nickname, distance and run timestamp. Open the link to chase that target.
- **Kad skor** exports your result as a shareable PNG.

Your profile, wallet, purchases and personal records stay in the current browser on this site. Clearing site data removes them.

## Leaderboard

**Papan Juara** shows the ten longest runs for today, this week and all time. Each nickname gets one spot per period. Ties go to the earlier run. The week starts on Monday at midnight in Malaysia.

Submitting a score is optional. Nicknames and scores are public, and nicknames are shared. Use a nickname you’re happy for other players to see.

<details>
<summary><strong>Configure a separate Supabase project</strong></summary>

1. Open the [Supabase dashboard](https://supabase.com/dashboard) and choose a project dedicated to the game. The setup scripts set permissions on `public.scores` and `public.leaderboard`.
2. Run [leaderboard.sql](supabase/leaderboard.sql) in the SQL Editor.
3. In [supabase-config.js](js/supabase-config.js), set the project URL and **publishable key**. Both values are visible to every player. Keep secret keys, service role credentials and database passwords out of browser code.
4. Reload the game, finish a run, enter a nickname and press **Hantar**. Check **Juara** to see the result.
5. Once all clients are updated, run [verify-runs.sql](supabase/verify-runs.sql) and reload. This preserves existing scores and requires a single-use ticket from the start of each online run. Older clients will lose submission access.

The optional checks reject duplicate submissions with changed scores and implausible durations, distances or kuih counts. The browser still controls gameplay, so the board is designed for casual competition.

To run without a leaderboard, leave both configuration values empty.

</details>

## Install and play offline

Visit the [live game on Vercel](https://lari-dari-mak.vercel.app/) on your phone. Choose **Pasang permainan** when available. In Safari, use **Share → Add to Home Screen**. After the game files are cached, you can play offline and keep earning local rewards. Viewing the leaderboard and submitting scores require a connection.

## Run locally

With a recent version of Node.js installed, run these commands in a terminal.

```sh
git clone https://github.com/SyahmiZaid/lari-dari-mak.git
cd lari-dari-mak
node serve.mjs
```

Open [127.0.0.1:3000](http://127.0.0.1:3000/) and press **LARI!** The game runs without a build step or package installation. The preview server listens only on your computer. Use the [live game](https://lari-dari-mak.vercel.app/) when sharing challenges with friends.

## Development

Run the tests with Node.js.

```sh
node tests/game.test.mjs
```

| To change | Start here |
|---|---|
| Jump height, speed and Mak’s lead | [config.js](js/config.js) |
| Obstacles, collisions and boss attacks | [world.js](js/world.js) · [update.js](js/update.js) |
| Dialogue, excuses and punishments | [words.js](js/words.js) |
| Shop prices, achievements and missions | [progress.js](js/progress.js) |
| Characters and scenery | [Canvas drawings](js/draw/) |
| Menus, touch controls and sharing | [ui.js](js/ui.js) · [input.js](js/input.js) · [challenge.js](js/challenge.js) |
| Offline files and install settings | [sw.js](sw.js) · [manifest.webmanifest](manifest.webmanifest) |

When adding game assets or modules, update the service worker’s file list and cache version. Check that the preview server serves the new paths.

---

<div align="center">

Made by <a href="https://github.com/SyahmiZaid"><strong>SyahmiZaid</strong></a> 🇲🇾

</div>
