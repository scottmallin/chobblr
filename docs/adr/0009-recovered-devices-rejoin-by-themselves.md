# Recovered devices rejoin by themselves

Restoring the Recovery Code brings back old messages, but a new device must also join each encryption group to read new ones. Waiting for another member to let it in could leave someone locked out for days, so the backend keeps each group's public state and the device adds itself. Every other member's app accepts it only if it is signed by an identity key that already belongs to the group, which stops the backend, strangers and removed members from using the same route.

## Consequences

- Anyone who obtains a Recovery Code can also join that person's conversations as a new device, so everyone in them sees the new-device notice.
