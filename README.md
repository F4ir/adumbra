<p align="center">
  <img src="ext/icons/128.png" width="96" alt="Adumbra">
</p>

<h1 align="center">Adumbra</h1>

<p align="center"><i>Called Umbra until version 1.16.1. Same maker, same extension, new name.</i></p>

<p align="center">An ad blocker for Edge, Chrome, Brave and Firefox.<br>Also blocks trackers, cookie notices, pop-ups and IP grabbers, and keeps working on YouTube.</p>

<p align="center">
  <a href="../../releases/latest"><b>Download</b></a> ·
  <a href="#install">Install</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#build-it-yourself">Build it yourself</a>
</p>

---

Most ad blockers keep their best parts for a paid version, or let some ads through because a company paid for it. Adumbra does neither. Everything is on from the start, there is no account, and what you visit stays in your browser.

<p align="center"><img src="docs/screenshots/menu.png" width="372" alt="The Adumbra menu on a news site"></p>

## What it does

**Blocking**
- Ads, trackers and dangerous sites, with the same filter lists uBlock Origin uses. Sponsored results in Google, Bing and DuckDuckGo go too.
- Cookie notices: Adumbra clicks "reject" for you.
- Pop-ups and windows a site opens by itself. Links you click, signing in and paying keep working.
- Redirects to ad sites, also through a detour. Do you go to such a site yourself? Then it just opens.
- Sites hardly notice there is a blocker, so you rarely get asked to turn it off.
- Login walls: "log in to see more" on Instagram, Facebook, Pinterest, X, LinkedIn and others can go away. Turn it on in the settings. You only see what the site already loaded.

**Search results**
- Tired of the same site in every search? Turn this on in the settings, point at a result in Google, Bing or DuckDuckGo and click the eye next to it. You will not see that site there again. A line above the results says how many are hidden, and you can always bring them back.
- AI overviews and AI buttons can go too, also when your Google is not in English. That is a switch in the settings.
- Google Images can get its button back that opens the picture itself, next to "Visit". Also a switch in the settings.

**IP grabbers**
- Someone sends you a link, you click it, and they have your IP address. Adumbra stops links like Grabify and IPLogger before your browser connects to them.
- Also works through short links, and for hidden pictures on other pages.
- Not sure? Then Adumbra says so. Links to visitor-logging services, tunnels to somebody's own computer, bare IP addresses and links that look like a grabber get a warning first.
- It only sees your IP address after you choose Allow. With Do not allow you still get where the link goes: another service opens the link for you, so the grabber sees that service and not you. Adumbra knows four of them (unshorten.me, redirectcheck.org, domainee.dev and microlink.io). If one is down or too busy, it tries the next. The service that helps you does get to see the link.
- If it does not work, you get a clear page that says so and why: no service answers, you have no internet, the link does not go anywhere else, or it is a download. The grabber still has not seen your IP address, and nothing opens until you choose.
- You can let Adumbra remember your choice for a link and change it under Sites in the settings.
- A site cannot trick you into Allow by making you click fast: Allow only works after a quiet moment.
- Hidden pictures and frames on a bare IP address or a tunnel do not load, and a page cannot reach a grabber through the payment or sign in window of your browser.
- What a site leaves behind after you chose Allow once is cleaned up, so you get the warning again the next time.

**Private windows**
- Works there too, once you allow it in the settings of your browser (Details of Adumbra, then Allow in InPrivate or Allow in Incognito). Names of sites from a private window are not saved, unless you tick remember or change a setting for a site yourself.

**Fake sites and tricks**
- An address that looks like a well-known site, such as dlscord.com, gets a warning before you type your password there. Adumbra compares the address on your own computer, nothing is sent.
- A fake captcha that puts a command on your clipboard and asks you to press Windows + R does not get its way. Adumbra stops the copying and asks you first. Sites where programmers copy commands, such as GitHub, just work.
- A page that says your computer has a virus and that you have to call "Microsoft" is closed off before it fills your screen or locks your keyboard. Adumbra looks at what the page says and what it does together, on your own computer. So films, games and articles about these pages just work.
- Right-click a link and choose "Where does this link go?" to see where it ends up, without opening it.

**Incognito mode in your normal browser**
- One switch in the Adumbra menu. You keep all your extensions, settings and logins, and just browse on.
- Turn it off and everything from that time is erased: history, recently closed tabs, the list of downloads, what you typed in forms, new cookies and new logins. Tabs you opened in the meantime close. What you had before stays.
- Closing the browser also ends it. After a crash Adumbra cleans up the next time you start.
- Good to know: a site where you were already logged in still knows that it is you, so what you watch on YouTube ends up in your YouTube history. What an old site changes in its own storage stays, and so does a permission you give in a question of the browser itself, such as for the camera. Downloaded files stay too. Your provider and the sites still see your IP address.

**Location and IP address**
- A site that asks for your location, or looks up your IP address, gets nothing until you allow it. The question appears at the bottom left of the page. Closing it means no.
- Sites about places, such as Google Maps, food delivery, public transport and the weather, just work. There the browser itself asks for permission.
- Pages that try to send something to somebody's Discord or Telegram chat are stopped too. That is how many home-made IP grabbers work.

**YouTube**
- No ads before, during or next to videos.
- Skips sponsor segments right when they start, using [SponsorBlock](https://sponsor.ajay.app). You see them in colour on the bar of the video. Go back into one and you get a button instead.
- Intros, credits, self promotion, "do not forget to subscribe" get a button too. The best moment of the video is a pink spot on the bar. For every kind you choose: skip it, show a button, only the colour, or nothing. The menu shows if viewers marked anything in the video you are watching.
- Hide Shorts, comments or suggestions, pick a fixed video quality, and allow ads for creators you like.
- More to turn on in the settings:
  - **Original sound and title.** No computer voice in your language over a video, and no translated titles.
  - **Block channels.** Point at a video and click the eye. You will not see that channel any more on your home page, in search results and next to videos.
  - **Dislikes are back.** An estimate by [Return YouTube Dislike](https://returnyoutubedislike.com).
  - **Honest titles and pictures.** Clickbait makes way for a title by viewers and a normal picture from the video, using [DeArrow](https://dearrow.ajay.app). Only for videos somebody filled in there.
  - **Repeat a part.** Click at the start and at the end, and that part keeps playing.

**Twitch (beta)**
- Ads in live streams. This is still being worked on, so it is off until you turn it on in the settings under Ads. Adumbra looks for a connection to the same stream without an ad, and you do not notice the change. If every connection has the ad, it is cut out: you see no ad, but no picture either until it is over, often 15 to 30 seconds.
- The rules for Twitch update themselves: every 3 hours, and right away when something goes wrong. No new version needed. Adumbra only accepts rules signed by the maker. If a stream keeps getting stuck and there are no new rules yet, Adumbra leaves Twitch alone for a few hours, so you can keep watching.

**Tools for every site**
- Video speed from 0.25 to 3, volume up to 400%, and video in a floating window.
- Dark page, copying on sites that block it, and copying links without tracking codes.
- Hide any part of a page by clicking it.

**When a site does not work**
- Gentle mode keeps blocking ads but leaves the page itself alone. One click in the menu.

## Screenshots

| | |
|---|---|
| ![Overview](docs/screenshots/home.png) | ![An IP grabber is stopped](docs/screenshots/grabber.png) |
| ![Privacy and safety](docs/screenshots/privacy.png) | ![YouTube](docs/screenshots/yt.png) |
| ![A fake site is stopped](docs/screenshots/fake.png) | |

The numbers in the overview are examples. Every setting has its own tab, and you can search for one.

## Install

Adumbra is not in a store, so your browser asks for one extra switch: Developer mode. It takes about a minute.

**Edge, Chrome or Brave**

1. Download `Adumbra.zip` from the [latest release](../../releases/latest) and unpack it.
2. Put the folder `Adumbra` somewhere it can stay, for example in Documents. Your browser reads it from there.
3. Open `start-here.html` in that folder. It shows the last three clicks and copies the address and the folder for you.

Turn off other ad blockers. Two at once makes sites slower and causes trouble on YouTube.

<p align="center"><img src="docs/screenshots/start.png" width="620" alt="The start page with the three steps"></p>

<details>
<summary>Rather use a command?</summary>

Open PowerShell and run these lines. They download the zip and unpack it in your user folder, nothing else.

```powershell
cd ~
curl.exe -fLo Adumbra.zip https://github.com/F4ir/adumbra/releases/latest/download/Adumbra.zip
Expand-Archive Adumbra.zip . -Force
start Adumbra\start-here.html
```

The same lines also update Adumbra.

</details>

**Firefox**

Download `Adumbra-Firefox.zip`, unpack it and open `start-here.html` in Firefox. Firefox removes Adumbra again when you close the browser, because a permanent install needs a signature from Mozilla.

**Updating**

- Filter rules arrive by themselves, also for YouTube.
- When there is a new version of Adumbra, you get a message at the bottom right of your screen. Open Updates and backup in the settings and click Update. The first time you point at the folder Adumbra is in, and your browser asks if Adumbra may save there. After that it takes one click. Your settings are kept.
- Every version is signed. Adumbra checks that before it changes anything, so a download that does not come from the maker is refused.
- By hand works too, and is the only way in Brave and Firefox, or when the folder is in AppData: download the zip, unpack it over the old folder and click Restart. One click works from version 1.11.0 on.

## How it keeps working

- The rules for YouTube are renewed every 3 hours, and right away when something goes wrong. All other lists once a day.
- If a video does not start, Adumbra tries another way by itself.
- If an ad still gets through, a safety net jumps to the end of it until there are new rules.

## What it cannot do

- A fake site with a completely different name does not look like anything, so Adumbra only knows it when it is on a list. Always check the address before you sign in.
- A fake virus screen that is one big picture, without real text, is not recognised. The same goes for languages other than Dutch, English, German and French.
- Every website you open sees your IP address, that is how the internet works. An IP grabber on an unknown, normal-looking domain cannot be recognised before you open it. If you do not trust a link, do not open it. A VPN hides your address everywhere.
- Adumbra turns off connecting to sites in advance, because that alone already shows your IP address. Pages may open a fraction later. It goes back to normal when you turn IP grabbers off in the settings.

## Privacy

Adumbra collects nothing, has no server and no account. The statistics stay in your browser. It only goes online for this:

| Where | Why |
|---|---|
| The filter lists | New rules, once a day and for YouTube every 3 hours |
| GitHub | Once a day: is there a new version? You can turn this off. And the new version itself, when you click Update. With ads on Twitch turned on also every 3 hours: are there new rules for Twitch? |
| [SponsorBlock](https://sponsor.ajay.app) | Sponsor segments on YouTube. It gets a small piece of a code, so it cannot tell which video you watch. The same goes for DeArrow, only when you turn on honest titles |
| [Return YouTube Dislike](https://returnyoutubedislike.com) | Only when you turn on dislikes. It gets to see which video you open |
| Twitch itself | Only when you turn on ads on Twitch: a new connection to the stream you are watching |
| YouTube itself | Only when you turn on original titles: what is the real title of the videos on your screen? |
| unshorten.me, redirectcheck.org, domainee.dev or microlink.io | Only when you choose Do not allow for an IP grabber, or ask where a link goes. They get to see that link |

More in [PRIVACY.md](PRIVACY.md).

## Build it yourself

You need [Node.js](https://nodejs.org) 22 or newer.

```
cd build
npm ci
node build.mjs --fresh --zip
```

The extensions end up in `out/umbra` and `out/umbra-firefox`, still under the old name. `--fresh` fetches the newest filter lists, `--zip` also makes the zips for a release (`Umbra.zip` is the same as `Adumbra.zip`, for versions that still look for the old name), and `--store` a smaller version for the Chrome Web Store: only the blocker, without video tools and incognito mode. `Adumbra.sig`, the signature, is only made with the key of the maker. If you publish your own version, make your own key and put its public half in `ext/lib/key.js`.

| Folder | What |
|---|---|
| `ext` | The extension itself |
| `build` | Turns `ext` and the filter lists into an extension for each browser |
| `build/vendor` | The parts of uBlock Origin and autoconsent that Adumbra uses |
| `test` | Tests in a real browser |

The tests open a real Edge, Chrome or Firefox. On Windows, start with `node test/pc.mjs edge`. A few others:

| Test | Question |
|---|---|
| `test/grab.mjs` | Does anything reach an IP grabber? |
| `test/attack.mjs` | Can a clumsy user break it, with damaged backups, strange names and wild clicking? |
| `test/hostile.mjs` | Can a site trick it, for example into a yes you never gave? |
| `test/memory.mjs` | Does it hold on to memory or to pages you closed? |
| `test/sneak.mjs` | 60 ways a page can contact an IP grabber behind your back: are they all stopped? |
| `test/warning.mjs` | Can fast clicking or a strange address fool the warning page? |
| `test/stuck.mjs` | Does Adumbra say it clearly when Do not allow does not work out, and can you always go on? |
| `test/rare.mjs` | And 62 rare parts of the browser that hardly any site uses? |
| `test/hidden.mjs` | And a file on your own computer, a hidden picture on a bare IP address, or something a grabber left behind? |
| `test/windows.mjs` | Can a page get around the check on the payment and sign in windows? |
| `test/startup.mjs` | Is Adumbra in time when a link opens the browser? (Linux) |
| `test/links.mjs` | Can a grabber dress up its link so that the warning stays away? |
| `test/detour.mjs` | And through a detour, such as another site or a site where Adumbra is off? |
| `test/lookup.mjs` | Can a page look up your IP address or send it to somebody's chat? |
| `test/chaos.mjs` | Does it keep protecting you while everything changes at the same time? |
| `test/private.mjs` | Is anything from a private window saved? |
| `test/settings.mjs` | Does every switch in the settings work, and is nothing in there twice? |
| `test/store.mjs` | Is the version for the store only the blocker, and does it work? |
| `test/version.mjs` | Does Adumbra say once that there is a new version? |
| `test/renew.mjs` | Does updating with one click work, and does a fake, damaged or half download change nothing? |
| `test/unmask.mjs` | Does an IP grabber see anything before you choose Allow? |
| `test/services.mjs` | Do the link services keep your IP address to themselves? |
| `test/where.mjs` | Does Adumbra ask before a site learns where you are? |
| `test/asks.mjs` | How often does it ask on real sites? |
| `test/strict.mjs` | Do the right windows close, and do the others open? |
| `test/redirect.mjs` | Are redirects to ads stopped? |
| `test/chosen.mjs` | Does a site on the ad list just open when you go there yourself? |
| `test/fake.mjs` | Do you get the warning on a fake site, and never on a normal one? |
| `test/again.mjs` | Do you get it every time, also when the fake site sends you on? |
| `test/skip.mjs` | Are the parts of a YouTube video that viewers marked skipped? |
| `test/paste.mjs` | Can a page put a command on your clipboard without you knowing? |
| `test/scare.mjs` | Do you get away from a fake virus screen, and do films, games and articles just work? |
| `test/scarewords.mjs` | Are the words of a fake virus screen recognised, and those of normal pages left alone? |
| `test/makers.mjs` | Does Adumbra know whose video it is when two makers posted it together? |
| `test/words.mjs` | Are fake addresses and commands recognised, and normal ones left alone? |
| `test/whereto.mjs` | Does the link check give the right answer without opening the link? |
| `test/update.mjs` | Do pages that were open during an update stay quiet? |
| `test/ytlive.mjs` | Does a YouTube setting count at once on a page that is already open? |
| `test/incognito.mjs` | Is everything from incognito mode gone, and everything from before still there? |
| `test/incstart.mjs` | The same after closing the browser, and after a crash |
| `test/trick.mjs` | Can a fake site or a paste trick get rid of the warning? |
| `test/bait.mjs` | Can a site tell there is an ad blocker? |
| `test/fill.mjs` | Do real ads still go when an empty bait box is left alone? |
| `test/sound.mjs` | Are the volume and speed really what the menu says? |
| `test/walls.mjs` | Do real sites ask to turn the blocker off? |
| `test/loud.mjs` | Does a video never go silent when you turn it up? |
| `test/media.mjs` | Do the video tools work in frames and closed players too? |
| `test/pick.mjs` | Can you hide anything on a page, also an ad in a frame? |
| `test/odd.mjs` | Does it work on pages that are not normal pages? |
| `test/fuzz.mjs` | And on hundreds of pages thrown together at random? |
| `test/monkey.mjs` | What if you press everything at random for a minute? |
| `test/combi.mjs` | Do functions get in each other's way, and does damaged storage repair itself? |
| `test/typed.mjs` | What if you type nonsense, or 40,000 rules of your own? |
| `test/extra.mjs` | What if another ad blocker takes all the room, or Adumbra may not see a site? |
| `test/busy.mjs` | Forty tabs at once, thousands of cookies, no internet: still fine? |
| `test/text.mjs` | Does nonsense or an enormous text ever make a function fail or hang? |
| `test/hang.mjs` | Can a page hang because Adumbra renews itself at that very moment? |

`local.mjs`, `tools.mjs`, `firefox.mjs` and the YouTube tests run on Linux with Playwright, in a folder next to `umbra` and `umbra-firefox`.

## Something not working?

Try gentle mode for that site first. Still broken, or do you know an IP grabber Adumbra misses? [Open an issue](../../issues) with the address of the page and what you saw.

## Thanks to

- [uBlock Origin](https://github.com/gorhill/uBlock) for the engine and many of the lists (GPL 3.0)
- [EasyList](https://easylist.to), [AdGuard](https://github.com/AdguardTeam/AdguardFilters) and [malware-filter](https://gitlab.com/malware-filter) for their filter lists
- [autoconsent](https://github.com/duckduckgo/autoconsent) by DuckDuckGo for refusing cookie notices (MPL 2.0)
- [SponsorBlock](https://sponsor.ajay.app) for the sponsor segments, and [DeArrow](https://dearrow.ajay.app) for the honest titles
- [Return YouTube Dislike](https://returnyoutubedislike.com) for the number of dislikes
- [DeGrabify](https://github.com/JonasLong/DeGrabify) for the list of Grabify addresses (CC0)

## License

[GPL 3.0](LICENSE)

---

<p align="center">Made by <a href="https://github.com/F4ir">F4ir</a></p>
