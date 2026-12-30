# Chobblr build plan

This is the order of work for [SPEC.md](SPEC.md). Phase 1 is planned in detail. Later phases are outlined, and get their own detailed plan once the phase before them is in use.

**How to use it:** finish each milestone's "Done when" list before starting the next. Build features test-first. If a decision changes, update the spec and add a decision record in the same change.

## Milestone 0: Test the risky parts

These are throwaway experiments that answer a question. None of the code is kept. If one fails, use the fallback and update the spec before milestone 1.

| #   | Question                                                                | Passes when                                                                                                                                                          | Fallback                                                                             |
| --- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 0.1 | Does OpenMLS work inside Electron through WebAssembly?                  | Three devices form a group, exchange messages, and remove one device that then cannot read new messages. A wiped device restores history from backed-up content keys | Use the Rust library as a native Electron module, and reconsider the browser version |
| 0.2 | Do encrypted calls and game sharing work through our own LiveKit relay? | Two PCs on different home networks hold a call and share a 1080p, 60fps game with sound, and listeners do not hear their own voices back                             | Share the picture without sound, or capture sound with a native module               |
| 0.3 | Can Laravel Rust send live updates through self-hosted PHP Reverb?      | A private-channel event reaches Electron, someone without access is refused, and missed items are fetched after a reconnect                                          | Use another self-hosted server that speaks the Pusher protocol                       |
| 0.4 | Does push-to-talk work while a game has focus?                          | Press and release are both detected in three games your friends play, including one with anti-cheat, with no warnings                                                | Voice activation by default, with push-to-talk marked experimental                   |

Results so far are in [milestone-0-results.md](milestone-0-results.md).

**Done when**

- [x] 0.1 Encryption inside Electron.
- [ ] 0.2 Encrypted calls and sharing. Passed on one PC; two home networks still to test.
- [x] 0.3 Live updates.
- [x] 0.4 Push-to-talk, in three real games including one with anti-cheat.
- [x] What was learned is reflected in the spec and decision records.

## Milestone 1: Foundations

- Create the public repository, with the AGPL-3.0 licence, folder structure and contributor agreement.
- Set up Laravel Rust, PostgreSQL, Redis, Reverb and LiveKit to start locally with one command.
- Show the static Next.js interface in a locked-down Electron window.
- Run formatting, linting, tests and builds on every change.
- Deploy to the server with HTTPS and health checks. Make deployment repeatable from the repository.

**Done when**

- [x] A new checkout runs locally by following the README.
- [ ] The Windows app shows a live health status from the deployed backend. Works with the local backend; the server is still to do.
- [ ] The automated checks pass on GitHub.

## Milestone 2: Accounts and devices

_Needs milestone 1._

- Build the encryption library: identity keys, device keys, Recovery Code and encrypted key backup.
- Build sign-up, password sign-in and mandatory two-factor authentication.
- Add new-device approval, device removal and every recovery route in the spec's table.
- Add rate limits, and the operator command that creates the first account.

**Done when**

- [ ] No route creates or keeps an account without two-factor authentication.
- [ ] Every row of the "Losing things" table has an automated test.
- [ ] The backend rejects a device not signed by its owner's identity key, and so does the app.

## Milestone 3: Communities and Invites

_Needs milestone 2._

- Create Communities, encrypted names, text and voice channels, and the three roles.
- Create single-use Invites that expire after 7 days and carry the inviter's fingerprint.
- Add removal, Ban, ownership transfer and Block.
- Replace keys on every membership change, and hold new messages until that finishes.
- Show new-device notices and Safety Codes.

**Done when**

- [ ] Every cell in the role table has an automated backend test.
- [ ] A removed Member cannot read or fetch anything sent afterwards.
- [ ] A new Member cannot decrypt anything sent before they joined.
- [ ] Two simultaneous membership changes leave every device in agreement.

## Milestone 4: Encrypted messaging

_Needs milestone 3._

- Send, receive, store and catch up on messages in channels, direct messages and groups.
- Add the encrypted store on the device and the offline sending queue.
- Restore history on a new device.
- Add replies, mentions, reactions, editing and deletion.
- Add Markdown and highlighted code blocks, treating all message content as untrusted.

**Done when**

- [ ] Messages sent to someone offline arrive, in order, when they return.
- [ ] A recovered device shows the person's full history since they joined.
- [ ] A hostile message cannot run code in the app.
- [ ] A database copy contains no readable content.

## Milestone 5: Everyday chat

_Needs milestone 4._

- Add encrypted files up to 20MB, image previews and sender-made link previews.
- Add unread markers, typing indicators, notifications and mute settings.
- Add display names and avatars.

**Done when**

- [ ] Files over the limit are refused by the backend as well as the app.
- [ ] Deleting a message also removes its files from the backend.
- [ ] A group of friends can use the app for text chat for a week.

## Milestone 6: Voice

_Needs milestone 3. Can be built alongside milestones 4 and 5._

- Add drop-in voice channels, with call keys that change as people join and leave.
- Add device selection, noise suppression, echo cancellation, mute, deafen and per-person volume.
- Add push-to-talk and connection recovery.
- Compare the browser engine's built-in noise suppression with a dedicated library, and keep the better one.

**Done when**

- [ ] The relay cannot decode the sound it carries.
- [ ] Someone removed from a Community is dropped from its calls at once.
- [ ] A listener with an out-of-date key cannot reduce anyone else's quality.
- [ ] A five-person call lasts two hours without anyone needing to rejoin.

## Milestone 7: Screen and game sharing

_Needs milestone 6._

- Add a screen and window picker, game sound and quality settings.
- Send lower quality to viewers with slower connections.
- Allow up to three shares in one channel.

**Done when**

- [ ] A 1080p, 60fps share is watchable by five people during a real game.
- [ ] The effect on the sharer's game frame rate is measured and acceptable to them.

## Milestone 8: Ready for friends

_Needs milestones 5 and 7._

- Build the Windows installer and automatic updates, and decide whether to buy a code-signing certificate.
- Set up encrypted off-site backups with 30-day expiry, then restore one onto a clean server.
- Load test 15 people talking with 3 shares. Upgrade the server or lower the limits if it fails.
- Set up alerts for downtime, disk space, traffic and cost.
- Go through a copy of the database, files and logs, looking for readable content.
- Complete the checks in section 12 of the spec.
- Publish a plain-English page on what the backend can and cannot see.

**Done when**

- [ ] The restore, load test and data check have all passed, with results written down.
- [ ] An installed older version updates itself.

## Milestone 9: Four-week trial

_Needs milestone 8._

Invite one friend group. Keep a list of every time someone goes back to Discord and why, and fix those reasons first. Test account recovery with a volunteer.

**Done when**

- [ ] All four conditions in section 10 of the spec are met.

## Later phases

| Phase                        | Work, in order                                                                                                    | Main risk to test first                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **2. More places**           | Browser version, then Linux AppImage                                                                              | Storing keys safely in a browser. On Linux: screen sharing with sound, push-to-talk, and secure key storage |
| **3. Richer chat and video** | Pinned Messages, search, video calls, threads, polls, voice messages, custom emoji, stickers, GIF library         | Search speed on the device, and relay load from cameras                                                     |
| **4. Bigger Communities**    | Custom roles, role-limited channels, reports, forum channels, passkeys, banners, statuses, profiles per Community | Separate encryption groups for role-limited channels, and passkeys inside Electron                          |
| **5. Gaming and live**       | Rich Presence, soundboard, overlay, stage channels                                                                | Overlay behaviour with anti-cheat, and relay load from large audiences                                      |

## Risks to watch

| Risk                                    | Response                                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Laravel Rust changes before version 1.0 | Pin the exact version. Upgrade between milestones, never during one                                                |
| Encryption mistakes                     | Keep all of it in one small library with thorough tests, and get an independent review before going beyond friends |
| Relay costs grow with sharing           | Watch traffic from the trial onwards, and lower quality before raising the budget                                  |
| One server is a single point of failure | Accept it for friends, and rely on tested restores                                                                 |
| The project is too large for one person | Each phase is useful on its own, so it is fine to stop after any of them                                           |
