# Implementation status

Last verified: 2026-12-24. The contract and SDK sections are unchanged since
2026-09-11; the dApp sections were rewritten on 2026-12-24.

This page states what exists today across the contracts, the production dApp
and relayer, the TypeScript SDK, and this documentation. Every other page
documents shipped code — nothing here describes planned code as though it
were live.

## Contracts

All eight production contracts are implemented, tested, and deployed on
Stellar testnet. On Stellar mainnet, `account_factory` is deployed and deploys
the six per-treasury contracts (`sta-webauthn-verifier` is only needed for
passkey signers and is not deployed there yet).

| Contract                | Status          | Notes                                                                                                                                                     |
| ----------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sta-account-factory`   | **Implemented** | Deploys and wires a complete treasury — the six contracts below, minus the verifier — in one transaction, from the WASM hashes it holds. 9 tests passing. |
| `sta-smart-account`     | **Implemented** | Root treasury authority, custom account, 41 tests passing. [Reference](/contracts/smart-account)                                                          |
| `sta-policy-engine`     | **Implemented** | Asset/recipient/operation allowlists, amount caps, policy versioning, fail-closed validation. 13 tests passing. [Reference](/contracts/policy-engine)     |
| `sta-intent-registry`   | **Implemented** | Scheduled-payment lifecycle, execution windows, exactly-once child execution. 20 tests passing.                                                           |
| `sta-recovery-manager`  | **Implemented** | Guardian quorum, timelocked guardian administration, guardian-pulled freeze, finalized recovery record. 42 tests passing.                                 |
| `sta-transfer-adapter`  | **Implemented** | Narrow, preauthorized single-recipient SAC transfer. 6 tests passing.                                                                                     |
| `sta-split-adapter`     | **Implemented** | Narrow, preauthorized one-to-many SAC transfer. 9 tests passing.                                                                                          |
| `sta-webauthn-verifier` | **Implemented** | Real secp256r1/passkey signature verification backing `Signer::External`. 9 tests passing.                                                                |

Two more workspace crates are implemented and tested but not deployed:
`sta-governance-account` (an N-of-M owner for `smart_account`, 8 tests) and
`sta-threshold-policy` (the policy an any-one-of-N context rule needs, 7
tests).

164 tests across the ten workspace crates, `cargo test --workspace`, 0
failures — CI on `main`.

## Proof-of-concept contracts

Four earlier PoC crates — `smart_account_poc`, `policy_registry_poc`,
`intent_registry_poc`, `recovery_guard_poc` — still exist on disk in the
`smart-contracts` repository's `contracts/` directory but are **not** members
of the Cargo workspace and are not built, tested, or deployed by anything
current. They predate the OpenZeppelin-composed V1 rewrite, use a different
`soroban-sdk` version, and do not execute real Stellar Asset Contract
transfers. Their earlier testnet deployment record is archived separately —
not part of what to review.

## Toolchain

| Component                                | Version         | Why                                                                                                                                                                                                                                     |
| ---------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `soroban-sdk`                            | 26.1.0          | Pinned to the 26.x line: OpenZeppelin Stellar 0.7.2 requires `^26.1.0`, which excludes 27.x                                                                                                                                             |
| OpenZeppelin Stellar                     | 0.7.2           | `stellar-accounts`, `stellar-access`, `stellar-contract-utils`                                                                                                                                                                          |
| Stellar CLI (build and deployment)       | 26.0.0 exactly  | The CLI stamps its version into every artifact's `cliver` metadata, so the deployed WASM hashes only reproduce with this version — see [Mainnet deployment](/deployment/mainnet)                                                        |
| Rust (contract builds)                   | 1.94.1 (pinned) | Pinned by the repository's toolchain file; the reference build host is the Linux x86_64 CI runner                                                                                                                                       |
| Rust (CI, stellar-cli install step only) | 1.96.0 (pinned) | `cargo install --locked stellar-cli` pulls a lockfile-pinned `ethnum` version incompatible with Rust ≥1.97 ([rust-lang/rust#157363](https://github.com/rust-lang/rust/issues/157363)); this one CI step is pinned below that regression |

## Testnet deployment

All seven contracts are deployed and live on Stellar testnet, with published
contract addresses, WASM hashes, and transaction references for every
deploy/init/wiring step — see
[`docs/TESTNET_DEPLOYMENT.md`](https://github.com/Smart-Treasury-Account-STA/smart-contracts/blob/main/docs/TESTNET_DEPLOYMENT.md)
in the `smart-contracts` repository. That record includes a real
signer-authorized SAC payment executed on-chain, live-reproducible policy
rejections (stale version, disallowed recipient, amount above cap), and a
second independently-registered signer under a second context rule
confirming the authorization model isn't specific to the founding deployer
key.

## Mainnet deployment

`account_factory` and a first example treasury are live on Stellar mainnet:
addresses, WASM hashes, initialization parameters, and every transaction of
the setup and testing sessions are in
[`docs/MAINNET_DEPLOYMENT.md`](https://github.com/Smart-Treasury-Account-STA/smart-contracts/blob/main/docs/MAINNET_DEPLOYMENT.md)
and
[`docs/MAINNET_TESTING_TRANSACTIONS.md`](https://github.com/Smart-Treasury-Account-STA/smart-contracts/blob/main/docs/MAINNET_TESTING_TRANSACTIONS.md);
summarized on [Mainnet deployment](/deployment/mainnet). Exercised there with
real transactions: XLM and USDC transfers, split payments, scheduled payment
create/execute/cancel, pause/unpause, TTL maintenance, signer and context-rule
management. Not exercised on mainnet because of their real ~24 h timelocks:
guardian freeze/recovery and adapter reconfiguration. On testnet the adapter
change was proven under the real delay, and freeze/recovery on a reduced-delay
throwaway build — see the [Testing support guide](/operators/testing-guide).

::: warning Mainnet storage extended to about 2027-03-24
On 2026-12-24 every contract instance of the three mainnet treasuries, the
`account_factory` instance and every WASM code entry were extended to 90
days (transactions [`174db01d…`](https://stellar.expert/explorer/public/tx/174db01d5f9f106254111ea46d644dd907807f4d1672bfc34014649c04b07b82) and [`98efaf79…`](https://stellar.expert/explorer/public/tx/98efaf7907130866ca42c4e0a25b8338e6e2ef208176698255ef238a6534bdca)). They had
14.4 to 16.1 days left before that. Nothing extends them automatically: the
operator script has to run again before about 2027-03-24. Once an entry
lapses it is archived, and every call that touches it (a payment, a
scheduled run, a deploy through the factory) needs it restored first, which
the dApp does not handle. See [Storage TTLs](/deployment/mainnet#storage-ttls).
:::

## Production dApp, relayer, and SDK

| Component                  | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production dApp            | **Live** at [`smarttreasury.io/app`](https://smarttreasury.io/app) on mainnet (repository [`dApp`](https://github.com/Smart-Treasury-Account-STA/dApp), branch `main`). Since 2026-12-24 it runs the interface described in [How STA works](/): sign in, My treasuries, a creation wizard, and for each treasury an Overview, Payments, Upcoming, Activity, Members and Security (commit [`3fc3fc0`](https://github.com/Smart-Treasury-Account-STA/dApp/commit/3fc3fc0a642255a16a03e65d5d01f4f25888e639), deployed 2026-12-24 at 00:50 UTC). From 2026-09-11 until then it ran the console the [Operator guide](/operators/) walks through.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Testnet dApp               | **Public** at [`testnet.smarttreasury.io/app`](https://testnet.smarttreasury.io/app) since 2026-12-13, deployed from branch `testnet` against the testnet contracts. On 2026-12-24 `testnet` and `main` were the same commit.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Relayer                    | **Live** inside the dApp. Job queue in Postgres; idempotent execution (on-chain `is_child_executed` check, optimistic locking, and a five-minute executing lease so two runs never submit the same child). Each job stores its next due ledger, so a recurring payment pays each child once. One failing job does not stop a run: failures back off, and the scheduled run stops retrying a job after 8 failures in a row. At most two executions per treasury per run. Refused at queue time: a recurring payment whose children are less than 720 ledgers (about one hour) apart, an eleventh active job for one treasury, and a treasury whose executor is not this relayer. Access: a signer signs a sign-in message that names the site and the network; it opens a seven-day session, ended everywhere when they sign out. No operator token reaches the browser. **Scheduled trigger:** a QStash schedule calls `POST /api/relayer/run` with a signature the route verifies, and a second one runs the payment indexer hourly. `pnpm relayer:run` (operator token) is the manual fallback. |
| Relayer outage             | **Ended 2026-12-24.** Every production run in the 72 hours of logs read on 2026-12-01 answered 500, and production ran the same code until the fix shipped on 2026-12-24. The cause is inferred, not observed: mainnet's Protocol 30 ledger header cannot be decoded by `@stellar/stellar-sdk` 16.2, and a run reads the latest ledger first. The dApp's payments, scheduling and deploys read it too, so they were most likely failing as well (by reading of the code, not observed). When the failures began is not recorded. The dApp moved to `@stellar/stellar-sdk` 16.4.1, and production runs answer 200 again since 2026-12-24 00:52 UTC.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Alerts                     | **Live** since 2026-12-24: an executor balance below a minimum (50 XLM by default), a run in which jobs failed, jobs held at the attempt cap, and an indexer falling behind. Each kind is posted at most once an hour to a webhook when one is configured, and logged otherwise.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Activity                   | **Live** since 2026-12-24. Payments, deposits, cancellations, and signer, rule, policy, guardian, pause, freeze and recovery changes, read from the contracts' typed events by the hourly indexer and kept in Postgres. Only the treasury creator, signed in with their wallet, reads it. It holds what the indexer has seen: its first pass reaches back about seven days, the RPC's event retention. A rejected replay leaves no event, so replay attempts do not appear.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Recovery in the dApp       | **Live** since 2026-12-24, on Security: the owner pauses, resumes and freezes; a guardian requests a freeze, which anyone can then apply; a guardian starts a recovery, guardians approve it, anyone finalizes and applies it, and the creator can cancel it. STA approves, finalizes and applies only a recovery it shaped itself (the new wallet as the only signer, with no policy); any other request is listed in full and can only be cancelled. Requests are found by their derived ids and by about seven days of RPC events. Not yet exercised on mainnet, where the ~24 h timelocks are real.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Wallet and code checks     | **Live** since 2026-12-24. Before every signature the dApp asks the wallet which network it is on and refuses on a reported mismatch. Five of the seven wallets offered cannot say; signing then goes ahead, and the network passphrase bound into every signature still makes a wrong-network signature invalid. Before a deploy, the factory id and the code it hands out are checked against values pinned in the dApp; a treasury's six contracts are checked against the published hashes when it is registered and each time it is opened. Amounts are typed and shown in tokens, not base units. Payment nonces come from `crypto.getRandomValues`.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| TypeScript SDK (`sta-sdk`) | Published on npm: `0.2.1` (2026-09-11), unchanged since. `0.1.x` targets testnet only; `0.2.0` added the mainnet configuration and examples; `0.2.1` makes `prepare*` work against the deployed contracts (a two-node authorization tree for fund-moving calls, a market inclusion fee instead of `BASE_FEE`, which mainnet refuses) and adds `submitTransaction` for wallet-signed envelopes. See [TypeScript SDK](/sdk/).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| dApp ↔ SDK                 | The dApp pins `sta-sdk` `0.2.1`, but its payments no longer call the SDK's `prepare*` helpers (live on mainnet since 2026-12-24). Every write the treasury authorizes (the four payment flows, signer, rule and guardian changes) goes through one dApp function built from the SDK's parts: `discoverSmartAccountInvocation`, `buildSmartAccountAuthEntries`, `resolveContextRuleIds`, `inclusionFee` and the argument encoders. It discovers the authorization tree once, checks that its root is the call requested and that it reaches no contract outside the treasury's own (and the asset being paid), and only then asks the wallet to sign that same tree. The SDK's `prepare*` discover and sign in one call, with no point to check in between. The relayer still calls `prepareRelayerExecution`, account deployment `buildClassicAuthEntry`, and state reads use the SDK's read functions.                                                                                                                                                                                           |

## What the dApp does not do yet {#dapp}

Last verified: 2026-12-24, against dApp `main` at `3fc3fc0`, which serves both
mainnet and testnet.

[How STA works](/) describes the dApp as deployed. These are its limits; the
guide carries a warning where one affects a step.

| Not in the dApp                              | What it means                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Several signatures on one action             | **Not built**. A treasury with two signers cannot approve its payments from the dApp; see Any-one-of-N signer rules, below                                                                                                                                                                                                                            |
| Adding a treasury by its address             | **Not built**. My treasuries lists the treasuries a wallet created, and those whose creator saved that wallet as a signer or a guardian. There is no import: a treasury created outside the app cannot be added to it, and a creation whose registration failed resumes only from the draft saved in the same browser.                                |
| The new owner after a recovery               | **Not built**. The registry keeps the owner recorded at creation. After a recovery the new owner does not see the treasury in My treasuries, and registering it again is refused. The creator loses access to the treasury's names, references and Activity once no longer a signer or the owner, so after a recovery no wallet can read them in STA. |
| Refusing a freeze without an active guardian | **Not built**. STA warns before a freeze, but does not refuse one on a treasury with no active guardian. Such a freeze can never be lifted.                                                                                                                                                                                                           |
| Recoveries shaped outside STA                | Listed in full and cancellable, never approved, finalized or applied from STA                                                                                                                                                                                                                                                                         |
| Renaming a treasury                          | **Not built**                                                                                                                                                                                                                                                                                                                                         |

## What's deliberately not built

- **`ConditionVerifier`** (optional proof-gated execution using signed
  external attestations) — explicitly out of scope, not part of the
  reviewed concerns.
- **Scoped session keys** — a bounded-delegation signer model (per-action
  scope, cumulative amount caps, expiry, single-use auto-revoke) is
  specified in the architecture but not implemented; treated as a separate,
  larger feature rather than folded in under time pressure.
- **Multisig admin/owner role** — the owner/admin role that proposes
  governance changes is still a single key on every deployed treasury.
  `governance_account` implements an N-of-M owner and is tested, but it is
  not deployed and no treasury points at it.
- **Third-party security audit** — an internal/independent review pass
  found and fixed real defects across three rounds, but the contracts have
  not been through a professional external audit. Do not represent them as
  audited.
- **Any-one-of-N signer rules** — a context rule with several signers and no
  policy attached requires _all_ of them to co-sign. "Any one of N" needs a
  threshold policy contract that is implemented (`threshold_policy`) but not
  deployed. The dApp warns before a write that would make a rule unanimous.

These are not gaps in a plan running behind schedule — they're named
boundaries of the current scope. See `docs/V1_SCOPE.md` in the
`smart-contracts` repository for the full detail on each.
