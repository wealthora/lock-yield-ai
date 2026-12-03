# KitePay integration

- [x] Audit current Wealthora auth, wallet, deposit, withdrawal, history, policies, and transaction records.
- [x] Review KitePay's supplied draft and publish the Wealthora-facing API reference with current enablement limits.
- [x] Define and implement a signed, replay-protected Wealthora callback endpoint for KitePay transfer events.
- [x] Document the callback signature, event payloads, response behavior, and setup requirements.
- [ ] Obtain KitePay's sandbox host, test credentials, partner enablement, and acceptance of the callback contract.
- [ ] Complete the signed partner API, customer-link flow, transfer UI, and admin investigation view against the confirmed contract.
- [ ] Run security/state tests and sandbox end-to-end tests, including retries, delayed events, failures, and reversals.
- [ ] Connect KitePay and pass non-production end-to-end tests before calling the integration complete.