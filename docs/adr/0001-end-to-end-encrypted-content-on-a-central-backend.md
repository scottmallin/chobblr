# End-to-end encrypted content on a central backend

Our users are privacy conscious but still expect messages to arrive when the sender is offline. We store everything on a central backend, but encrypt messages, files, voice, video, profiles, and Community and channel names so that only members' devices can read them. We rejected both pure peer-to-peer (no offline delivery) and encryption at rest (whoever runs the backend could read everything).

## Consequences

- The backend can still see usernames, memberships, roles, and who communicates with whom, when and how much.
- Message search has to run on each device.
- Losing every copy of a key can mean losing history.
