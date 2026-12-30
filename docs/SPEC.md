# Chobblr specification

Agreed 30 December 2026. Terms in bold on first use are defined in [GLOSSARY.md](../GLOSSARY.md). Reasons for the major decisions are in [docs/adr](adr/). The order of work is in [BUILD-PLAN.md](BUILD-PLAN.md).

## 1. What Chobblr is

Chobblr is an invite-only, end-to-end encrypted chat, voice and video app for gaming friend groups of about 5 to 50 people. It is for the owner and their friends first, and a public portfolio project second. It could later become a product for existing groups that want to leave Discord, Slack or Teams.

People should choose it because the person running it cannot read their messages or listen to their calls.

### Not included

- Paid tiers or billing. There is one account type.
- Open sign-up or a public directory of Communities.
- Importing old messages from other apps.
- GIF search through an outside provider.
- Noise suppression for other apps. It applies to Chobblr calls only.
- Mac and mobile apps.
- Keeping chosen conversations at the top of your own list.

## 2. Privacy promise

| The backend can never read              | The backend can see                            |
| --------------------------------------- | ---------------------------------------------- |
| Messages, reactions, mentions and polls | Usernames                                      |
| Files, file names and link previews     | Community memberships and roles                |
| Voice, video and shared screens         | Who is in which conversation or call, and when |
| Profiles, avatars and statuses          | Message times and sizes, and file sizes        |
| Community and channel names             | Who is online or typing, and IP addresses      |

Rules that follow from this:

- Search, mentions and notifications are worked out on each device.
- The app must be running for notifications to appear.
- The operator can suspend an account or delete a Community, but cannot read either.
- Private keys, message content and **Recovery Codes** never appear in logs or error reports.
- All calls go through the relay, so people in a call never learn each other's IP addresses.

## 3. Accounts and devices

### Sign-up

1. A new person opens an **Invite**. The part of the link holding the Community name and the inviter's key fingerprint is never sent to the backend.
2. They choose a username and password. No email address is requested.
3. They set up two-factor authentication with an authenticator app. **This is mandatory and cannot be skipped or turned off.**
4. They are shown their Recovery Code once, and must type part of it back to continue.

The first account is created by the operator with a command on the backend.

### Signing in on a new device

Signing in needs the username, password and a two-factor code. That proves who the person is but does not unlock messages. To unlock them, the person either approves the new device from an existing one or enters the Recovery Code.

### Losing things

| Lost                               | Way back in                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| Authenticator app                  | Password plus an approved device or the Recovery Code, then set up two-factor again |
| Password                           | An approved device or the Recovery Code, plus a two-factor code                     |
| One device                         | Remove it from another device. Keys are replaced so it cannot read anything new     |
| Every device                       | Password, two-factor code and Recovery Code. History is restored                    |
| Every device and the Recovery Code | Old messages are gone. The person needs a new Invite                                |

### Spotting impersonation

- Everyone in a conversation sees a notice when a member adds a device or their identity changes.
- Two people can compare a **Safety Code** to confirm each other.
- A new device is accepted only if the person's own identity key has signed it. The backend cannot add one.

## 4. Communities

- Any account holder can create a **Community** and becomes its **Owner**.
- An Owner must hand over ownership or delete the Community before leaving.
- Until phase 4, every channel is visible to every **Member**.

| Action                                     | Owner | Moderator | Member |
| ------------------------------------------ | ----- | --------- | ------ |
| Read, post, react and join voice           | Yes   | Yes       | Yes    |
| Edit or delete own messages                | Yes   | Yes       | Yes    |
| Create Invites                             | Yes   | Yes       | No     |
| Delete other people's messages             | Yes   | Yes       | No     |
| Remove or **Ban** Members                  | Yes   | Yes       | No     |
| Create, rename or delete channels          | Yes   | Yes       | No     |
| Remove, Ban, appoint or dismiss Moderators | Yes   | No        | No     |
| Delete the Community                       | Yes   | No        | No     |

- An Invite works once and expires after 7 days. Existing account holders use one to join another Community.
- New Members can read only messages sent after they joined.
- When someone is removed, the backend cuts their access at once. No one can send a new message until the keys have been replaced.
- Anyone can **Block** anyone. This hides that person's messages and silences their voice on the blocker's own devices. The other person is not told.

## 5. Messaging

### Phase 1

- Text channels, direct messages and group direct messages of up to 15 people.
- You can message only someone who shares a Community with you. If you stop sharing one, the conversation stays readable but closed to new messages.
- Replies, mentions, reactions, and editing or deleting your own messages.
- Markdown, and code blocks with syntax highlighting.
- Encrypted files of up to 20MB each. The limit is a backend setting.
- Link previews made on the sender's device.
- Unread markers, typing indicators and desktop notifications, with mute settings per channel.
- Messages sent while offline wait on the device and go out in order after reconnecting.

### Phase 3

- Threads, polls and voice messages.
- **Pinned Messages**.
- Search across messages held on the device.
- Custom emoji, stickers and an encrypted GIF library, uploaded per Community.

### Phase 4

- Forum channels.

### Keeping and deleting

Content is kept until someone deletes it. Deleting removes it from the backend immediately and from backups within 30 days. It cannot remove copies that other people saved outside Chobblr.

## 6. Voice and video

### Phase 1

- Drop-in voice channels, end-to-end encrypted, for up to 15 people.
- Up to 3 screens or games shared at once in a channel, at up to 1080p and 60 frames per second, with game sound.
- Noise suppression and echo cancellation inside calls.
- Push-to-talk that works while a game has focus. The app reacts only to the chosen key and records no others.
- Mute, deafen, and a separate volume control for each person.
- Clear display of who is connected, speaking, muted and sharing.

The call limits are targets until the load test in the build plan confirms them.

### Phase 3

- One-to-one and group video calls.

### Phase 5

- Soundboard.
- Stage channels, where a few people speak and others listen or ask to speak.

## 7. Profiles and gaming

| Phase | Feature                                                                                                                                |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Display name and avatar                                                                                                                |
| 4     | Banners, statuses and a separate profile per Community                                                                                 |
| 5     | Rich Presence: off by default. The app checks running programs against a list on the device and shares only the name of a matched game |
| 5     | In-game overlay: a separate transparent window that never touches the game. It does not appear over exclusive fullscreen               |

Phase 4 also adds custom roles with granular permissions, channels limited to certain roles, reports sent to that Community's Moderators, and passkeys.

## 8. Platforms

1. **Phase 1:** Windows desktop, with automatic updates.
2. **Phase 2:** browser, then a Linux AppImage. The browser version is labelled as less secure than the desktop app, because the backend supplies its code on every visit. Push-to-talk works there only while the page has focus.

## 9. Technical design

### Parts

| Part                | Technology                                                              |
| ------------------- | ----------------------------------------------------------------------- |
| Interface           | Next.js and TypeScript, exported as static files                        |
| Desktop app         | Electron                                                                |
| Encryption library  | Rust, built on OpenMLS and compiled to WebAssembly                      |
| Backend             | Laravel Rust, pinned to an exact version                                |
| Database and queues | PostgreSQL and Redis                                                    |
| Live updates        | Self-hosted Reverb (PHP version), run as a container                    |
| Calls               | Self-hosted LiveKit relay                                               |
| Files               | Encrypted files on the server's disk, through Laravel's storage layer   |
| Hosting             | One Hetzner server, with encrypted backups held by a different provider |

Hosting is capped at €40 a month, excluding a code-signing certificate.

### Repository

```
apps/api        Laravel Rust backend
apps/web        Next.js interface
apps/desktop    Electron app
crates/crypto   Rust encryption library
infra/          Containers, deployment and backups
docs/           This spec, the plan and decision records
```

The repository is public on GitHub under AGPL-3.0. Outside contributors must sign an agreement that keeps commercial licensing possible.

### Encryption

- Each device has its own keys, signed by its owner's identity key.
- Each Community is one encryption group. Each direct or group conversation is another. Role-limited channels get their own groups in phase 4.
- Each change of membership starts a new period with a new content key. Messages in that period are encrypted once with that key and signed by the sending device.
- Every person's content keys are backed up on the backend, encrypted with a key that only their devices and Recovery Code can unlock. This is what restores history. See [ADR 0008](adr/0008-content-keys-per-membership-period.md).
- A recovered device adds itself back to each group, and members' apps accept it only if an identity key already in the group has signed it. See [ADR 0009](adr/0009-recovered-devices-rejoin-by-themselves.md).
- Call keys come from the same group and change whenever someone joins or leaves the call.
- Each file has its own random key, carried inside the encrypted message.
- The backend puts key changes in order and rejects any based on an out-of-date membership.
- Keys on the device are protected by the operating system's secure storage, and the local message store is encrypted.

### Live updates

Live events carry only identifiers, such as "conversation 12 has something new". The app then fetches the encrypted content from the backend. If the live connection drops, the app catches up from the last item it received, so nothing depends on an event arriving.

- Events go through a Redis queue whose worker waits for jobs instead of checking every few seconds.
- Each live channel's name includes the current membership period. After someone is removed, everyone else moves to a new channel that the removed person cannot join.

### Screen and game sharing

- Video is encoded with H.265 on the graphics card where the PC supports it, and VP8 otherwise.
- Game sound is captured with Chobblr's own sound left out, so friends do not hear themselves.

### Backend protection

- Every request checks membership and role, regardless of what the interface allows.
- Sign-in, two-factor codes, Recovery Codes and Invites are rate limited.
- IP addresses are kept in logs for no more than 7 days.
- The Electron window has no direct access to Node.js, and opens outside links in the normal browser.

## 10. When phase 1 is done

- [ ] At least five friends use Chobblr as their main game-night app for four weeks in a row.
- [ ] A copy of the database and files reveals nothing beyond the right-hand column in section 2.
- [ ] Someone has recovered their account with no approved device, using their Recovery Code.
- [ ] The whole service has been restored from a backup onto a clean server.

## 11. Details filled in while writing

These were not discussed, so check you are happy with them:

1. The Recovery Code or an approved device can also reset two-factor authentication or a forgotten password. This avoids a second set of backup codes.
2. Moderators can manage channels, but only the Owner can act against a Moderator.
3. Group direct messages are limited to 15 people.
4. The operator can suspend accounts and delete Communities.
5. IP addresses stay in logs for up to 7 days.

## 12. To check before inviting anyone

- Whether the UK Online Safety Act applies, using [Ofcom's checker](https://www.ofcom.org.uk/os-toolkit/regulation-checker/regulation-checker).
- What UK data protection law requires of whoever runs the service.
- Current Hetzner prices and availability.

Before Chobblr is offered beyond friends, the encryption design needs a review by an independent specialist. OpenMLS has been audited, but the way Chobblr uses it has not.
