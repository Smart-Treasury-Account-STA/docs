# Implementation status

Last verified: 2026-09-11.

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

## Production dApp, relayer, and SDK

| Component                  | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production dApp            | **Live** at [`smarttreasury.io/app`](https://smarttreasury.io/app) on mainnet (repository [`dApp`](https://github.com/Smart-Treasury-Account-STA/dApp), branch `main`). Deploys treasuries through the factory, reads state live, manages signers, rules, policy, one-shot, split, and scheduled payments. See the [Operator guide](/operators/).                                                                                                                                                                                                                                                                                                                                                                                                     |
| Testnet dApp               | Deployed from branch `testnet` as a Vercel preview; not publicly reachable. Run it locally against testnet instead (see the [Testing support guide](/operators/testing-guide)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Relayer                    | **Live** inside the dApp: durable job queue in Postgres, idempotent execution (on-chain `is_child_executed` check, optimistic locking, and a five-minute executing lease so two runs never submit the same child), per-treasury authorization — a signer proves their wallet with a signed message and may queue and **Execute** only for treasuries they sign for; no operator token ever reaches the browser. **Scheduled trigger: live** — a QStash schedule calls `POST /api/relayer/run` in production with a signature the route verifies; QStash retries a failed run and reports it to its failure callback, which is where alerting hooks in. `pnpm relayer:run` (operator token) is the manual fallback; there is no runbook beyond it yet. |
| Recovery in the dApp       | **Not built**: guardians can be added and checked from the dApp; freeze, recovery proposal, approval, and finalization have no screen and are operated through the SDK or CLI.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| TypeScript SDK (`sta-sdk`) | Published on npm: `0.2.1` (2026-09-11). `0.1.x` targets testnet only; `0.2.0` added the mainnet configuration and examples; `0.2.1` makes `prepare*` work against the deployed contracts (a two-node authorization tree for fund-moving calls, a market inclusion fee instead of `BASE_FEE`, which mainnet refuses) and adds `submitTransaction` for wallet-signed envelopes. See [TypeScript SDK](/sdk/).                                                                                                                                                                                                                                                                                                                                            |
| dApp ↔ SDK                 | The dApp builds on `sta-sdk` `0.2.1`: the four payment flows call its `prepare*` helpers, the relayer `prepareRelayerExecution`, account deployment `buildClassicAuthEntry`, and every state read its `state` module. What the dApp keeps of its own: the wallet signing callback, its receipt handling, context-rule selection, SAC balance and instance-storage reads, and the scheduled-intent event scan.                                                                                                                                                                                                                                                                                                                                         |

## The new dApp interface (testnet) {#dapp-testnet}

Last verified: 2026-12-21, against the dApp's `testnet` branch.

[How STA works](/) describes the new dApp interface, which is being built on
the dApp's `testnet` branch. It is not live on mainnet: the production dApp
still runs the console described in the [Operator guide](/operators/). Each
feature of the guide that the `testnet` branch does not have yet is marked
there as **In progress**, and listed here.

| Feature in the guide                                    | On dApp `testnet`                                                                                                            |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Create a treasury: name, guardians, payment limits      | **Built**                                                                                                                    |
| Roles shown on a treasury: Owner, Signer, Guardian      | **Built**                                                                                                                    |
| Members: signers, beneficiaries, guardians              | **Built**                                                                                                                    |
| Payment limits, pause, resume, freeze by the owner      | **Built**, on Security                                                                                                       |
| Deposit to the treasury address                         | **Built**                                                                                                                    |
| Single and multi-recipient payments                     | **Built**, with the console's forms on the Payments page: an amount for each recipient                                       |
| New payment screens: same amount each or a total split  | **In progress**                                                                                                              |
| Scheduled payment on a date, weekly or monthly payments | **In progress**. Today a payment is scheduled by ledger window, and a signer queues it for the relayer with a signed message |
| Upcoming payments on the Overview, cancelling from it   | **In progress**. Today a scheduled payment is cancelled from the Payments page                                               |
| Revoke all automations                                  | **In progress**. It will cancel each live scheduled payment, one wallet approval each                                        |
| Internal reference on a payment                         | **In progress**. Visible to the treasury creator only                                                                        |
| Deposit from the connected wallet                       | **In progress**                                                                                                              |
| Recovery screens and a guardian's freeze                | **In progress**. Operated with the Stellar CLI until then                                                                    |
| Several signatures on one action                        | **Not built**. A treasury with two signers cannot approve its payments from the dApp; see Any-one-of-N signer rules, below   |
| Renaming a treasury                                     | **Not built**                                                                                                                |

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
