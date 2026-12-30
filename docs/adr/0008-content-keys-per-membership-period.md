# One content key per membership period

MLS, the group encryption standard we use, normally discards message keys after use, so a new or recovered device could never read old messages. We instead derive one content key from the MLS group each time its membership changes, encrypt that period's messages with it, and let each person back up those keys under a key only they control. This gives restorable history, stores each message once, and still prevents new members from reading anything sent before they joined.

## Consequences

- Someone who obtains a period's content key can read every message from that period, which is weaker than standard MLS message protection.
- This is our own arrangement on top of an audited library, so it needs an independent review before Chobblr is offered beyond friends.
