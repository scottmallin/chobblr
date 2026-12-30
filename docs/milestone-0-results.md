# Milestone 0 results

Run on 30 December 2026 on one Windows 11 PC (Ryzen 5 9600X, Radeon RX 9070 XT). The questions are in [BUILD-PLAN.md](BUILD-PLAN.md); the throwaway code is not kept in the repository.

| #   | Question                                | Result                                             |
| --- | --------------------------------------- | -------------------------------------------------- |
| 0.1 | OpenMLS inside Electron                 | **Passed**                                         |
| 0.2 | Encrypted calls and game sharing        | **Passed on one PC.** Two home networks not tested |
| 0.3 | Live updates through self-hosted Reverb | **Passed**                                         |
| 0.4 | Push-to-talk while a game has focus     | **Passed** in three real games                     |

No fallback was needed.

## 0.1 Encryption

OpenMLS 0.10.0, compiled to WebAssembly, ran in a locked-down Electron 45 window. All 20 checks passed, including:

- A removed device cannot read or send new messages, and a new member cannot read old ones.
- Two membership changes at the same moment leave everyone in agreement.
- A wiped device restores its history from the Recovery Code alone, and the wrong code is refused.
- A fake device, a stranger and a removed member are each refused when they try to let themselves in.

In a 50-person group, sending and reading one message took 0.1ms, and removing someone took 17ms.

**Gap found and fixed in the spec:** nothing said how a recovered device gets back into its groups to read new messages. It can now rejoin by itself. See [ADR 0009](adr/0009-recovered-devices-rejoin-by-themselves.md).

**Still to do in milestone 2:** remove the lost device when its replacement joins, and store keys with the operating system's protection. The experiment did neither.

## 0.2 Calls

LiveKit 1.14.1 ran in a container, with real screen capture of an animated test window.

- 1080p arrived at 60fps and 8 Mbps with nothing lost, encoded by the graphics card using H.265.
- A listener with the wrong key received 3.1MB of the share and could not show a single frame, and heard nothing.
- After a key change, the old key stopped working and the new one restored the picture.
- Game sound was captured without friends hearing their own voices, using the `restrictOwnAudio` setting. Without that setting they would.

**What to carry forward**

- H.264, VP9 and AV1 were encoded on the CPU and reached only about 30fps. VP8 reached 60fps, also on the CPU. Use H.265 where the PC supports it, and VP8 otherwise.
- In the first run, a listener with the wrong key was connected throughout and the share fell to 318x180. The cause was not isolated. Check that someone with an out-of-date key cannot degrade a share for everyone.
- Electron's documentation says game sound capture works on Windows only. This affects the Linux version in phase 2.

**Not tested:** different home networks, several viewers at once, real voices, and the effect on a running game.

## 0.3 Live updates

Laravel Rust 0.7.0 sent events through PHP Reverb 1.15.0 to Electron.

- Events typically arrived 9ms after sending, and 28ms at the slowest of 20.
- Non-members and guests were refused. The app signed in with a token, not a browser cookie.
- With Reverb stopped, sending still worked. The app reconnected by itself and fetched what it had missed, in order.

**What to carry forward**

- With default settings, events took about 3 seconds, because the queue worker only checks for work that often. Use the Redis queue with `block_for` set.
- Reconnecting took 15 seconds, which is the client library's own retry delay. Shorten it.
- Someone removed while connected keeps receiving event identifiers, though they cannot fetch any content. The spec now closes this.

## 0.4 Push-to-talk

Windows sent 20 key presses while no window of ours was open. All 20 presses and all 20 releases were seen, with a 150ms hold measured as 153 to 171ms. The app drops every key except the chosen one without recording it.

Tested by hand in real games, with no missed presses and no complaint from anti-cheat:

| Game            | Anti-cheat | Presses / releases seen |
| --------------- | ---------- | ----------------------- |
| Resident Evil 4 | No         | 11 / 11                 |
| Slay the Spire  | No         | 10 / 10                 |
| Skate           | Yes        | 11 / 11                 |

Other anti-cheat systems may behave differently. Games that run as administrator may block push-to-talk, because Windows hides their input from ordinary apps.
