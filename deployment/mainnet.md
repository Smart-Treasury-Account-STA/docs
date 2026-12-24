# Mainnet deployment

The Smart Treasury Account contracts are live on Stellar mainnet (Public
Network). This page is the operator-facing summary; the authoritative record —
every address, WASM hash, and transaction hash with explorer links — is
[`docs/MAINNET_DEPLOYMENT.md`](https://github.com/Smart-Treasury-Account-STA/smart-contracts/blob/main/docs/MAINNET_DEPLOYMENT.md)
in the `smart-contracts` repository, with the full transaction log in
[`docs/MAINNET_TESTING_TRANSACTIONS.md`](https://github.com/Smart-Treasury-Account-STA/smart-contracts/blob/main/docs/MAINNET_TESTING_TRANSACTIONS.md)
and integration notes in
[`docs/MAINNET_DAPP_DEVELOPER_GUIDE.md`](https://github.com/Smart-Treasury-Account-STA/smart-contracts/blob/main/docs/MAINNET_DAPP_DEVELOPER_GUIDE.md).
When this page and the record disagree, the record is right.

## Network

| Item               | Value                                                                                                                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Network passphrase | `Public Global Stellar Network ; September 2015`                                                                                                                                                                         |
| RPC                | No free SDF-hosted mainnet Soroban RPC exists. Pick a provider from the [Stellar RPC provider list](https://developers.stellar.org/docs/data/apis/rpc/providers); the production dApp uses a public gateway.fm endpoint. |
| Explorer           | `https://stellar.expert/explorer/public`                                                                                                                                                                                 |
| Production dApp    | [`https://smarttreasury.io/app`](https://smarttreasury.io/app) — see the [Operator guide](/operators/)                                                                                                                   |

## Contract addresses

The deployment model is one shared `account_factory` plus one full treasury
(six contracts) per `deploy_account` call. The example treasury below is the
first one the factory created. Its owner key is documented as exposed — use it
for integration tests, never to hold value. Anyone can deploy their own
treasury from the dApp or the SDK.

| Contract                   | Address                                                    |
| -------------------------- | ---------------------------------------------------------- |
| `account_factory` (shared) | `CCFIPN4TIF5XOJ7SZCQNET7YSXUXS7ERLJHX3JHNVZPTJTFI4HTKQAAV` |
| Example `smart_account`    | `CDTE6DBMGFPTLBLPS7O32FMZGEKUM6KAW7GPACSI6RPY73DDFJIBVL7W` |
| Example `policy_engine`    | `CAMM3LIYYW57HU2YF3FEQS5ARYN7ZILF4ETFHTBYHUBNU4SF6MHIOORM` |
| Example `intent_registry`  | `CDCTQSJEGOVTD63M34VSUYKIX6KMZL53P646G4QCER75Q4V4EKWRL3F6` |
| Example `recovery_manager` | `CB6SOTBREWNAYNUYKIXTNTAYDKBOBIH4MUDRU36X326NVYQDBCMIKIBP` |
| Example `transfer_adapter` | `CAJYFE76XIRQVEUPI6O3JMH2LZCS3VXHYEF3VO3L5FID4ACNPBK4HVOC` |
| Example `split_adapter`    | `CDZMKHLBRLEHES62KSQE6UJBHV4H2VHJ6K2D6I6K66NJBMROSRLPOLC7` |

Assets the example treasury's policy allows (network-wide Stellar Asset
Contract ids, not STA contracts):

| Asset         | Contract                                                   | Cap per transfer |
| ------------- | ---------------------------------------------------------- | ---------------- |
| XLM (native)  | `CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA` | 50 XLM           |
| USDC (Circle) | `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75` | 1 USDC           |

## WASM hashes

Uploaded once, referenced by hash from `account_factory`. The six treasury
contracts are also committed as test fixtures in
`contracts/account_factory/src/wasm_fixtures/`, and their SHA-256 equals the
recorded hash.

| Contract           | WASM hash (SHA-256)                                                | Size         |
| ------------------ | ------------------------------------------------------------------ | ------------ |
| `policy_engine`    | `f05348d6cbe90796c2b89296697f340d2fba6a1b070f3830f17edf32c2cb8eb8` | 7 792 bytes  |
| `intent_registry`  | `43567e68bc87211cbdcd08a13e8a6de094ed978261b59b07d942a831ce527b70` | 10 742 bytes |
| `recovery_manager` | `0eb4038ea129be586d5b324c62c672c8203547b61146f17452693e587a9f92d8` | 20 561 bytes |
| `transfer_adapter` | `785870924ad04930512a5494cbf442b159c912a1f233491d1b0f696fe19f4dae` | 3 695 bytes  |
| `split_adapter`    | `e32ad0c7bf83d265848adc2ee4874aa0b3d27fb9b97558c4f8753b40a0ba329b` | 4 042 bytes  |
| `smart_account`    | `886bcd312f3cf973a8a037479ebf9febe57139e63f109947acce20bd835f3a76` | 68 336 bytes |
| `account_factory`  | `15f635356ddf3497788d4f6aab7f6e93cd2fbdaab36ecbe77d0c5521e403a3dd` | 8 838 bytes  |

`webauthn_verifier` is not deployed on mainnet: it is stateless and only needed
when a treasury registers a passkey (`Signer::External`) signer. The
`governance_account` (N-of-M owner) is implemented but not deployed; the
example treasury's owner is a single key.

## Reproducible build

Stellar's WASM hash is the SHA-256 of the uploaded file, so "reproducible"
means: build from the recorded commit and get the same bytes. Three things
pin that:

| Component   | Version                                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Rust        | 1.94.1 (pinned by the repository toolchain file)                                                                             |
| Stellar CLI | 26.0.0 exactly — the CLI writes its version into the `cliver` contract-meta entry, so any other version changes the artifact |
| Host        | Linux x86_64 (the GitHub Actions `ubuntu-latest` recipe in `.github/workflows/ci.yml`)                                       |

```bash
stellar contract build --optimize
```

Measured on 2026-09-09 (details in the record's §3.1): the CI recipe
reproduces the six committed fixtures byte for byte; the same pinned Rust and
CLI on macOS arm64 reproduce five of seven (`recovery_manager` and
`smart_account` differ inside the code section with identical metadata;
`smart_account` also comes out 15 bytes longer);
a Linux arm64 container reproduces two. The host matters, not how the CLI was
installed — a release binary and a source build agree on one host and
disagree across hosts. `scripts/verify_build.sh` automates the comparison
against the record (`--fixtures-only`, `--wasm-dir`, `--container`).

::: tip Verification script
`scripts/verify_build.sh` is on `main` in `smart-contracts`.
`--fixtures-only` compares the six committed fixtures without building, in
seconds; a full comparison needs stellar-cli 26.0.0 and, to match all seven
hashes byte for byte, the Linux x86_64 reference host (`--container` runs the
CI recipe in a linux/amd64 container).
:::

## Deploying a treasury

`account_factory.deploy_account` creates and wires a complete treasury in one
transaction: `smart_account`, `policy_engine`, `intent_registry`,
`recovery_manager`, `transfer_adapter`, `split_adapter`, adapters bound,
`intent_registry` bootstrapped with `smart_account` as its admin.

| Parameter            | Example treasury value            | Meaning                                                             |
| -------------------- | --------------------------------- | ------------------------------------------------------------------- |
| `owner`              | the deployer key                  | Owner of `smart_account`: pause/unpause, timelocked adapter changes |
| `initial_signers`    | `[Delegated(owner)]`              | Registered under context rule `0` (`Default`, no policy attached)   |
| `initial_policies`   | `{}`                              | Policy rules are configured after deployment, by the policy admin   |
| `guardian_threshold` | `1`                               | Guardian quorum for `recovery_manager`                              |
| `executor`           | the relayer's public key          | The only address `intent_registry` lets execute scheduled payments  |
| Policy version       | `1` after the first configuration | What every approval pins                                            |

`policy_engine`'s admin is the deploying wallet, not `smart_account`: policy
writes are plain wallet signatures. Since 2026-12-24 the dApp does this from
its creation wizard: the deploy is one transaction, followed by one approval
per guardian and, if limits are set, a few more for the payment rules and
limits.
See [How STA works](/#get-started).

**Cost.** Uploading contract code to mainnet is expensive today (Soroban
state rent, [CAP-0066](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0066.md)):
the seven uploads for this deployment cost 104.43 XLM in total. Creating a
treasury from the already-uploaded code is cheap, ≈0.02–0.4 XLM per
`deploy_account`, and every ordinary transaction is well under 0.1 XLM.

**Funding.** A treasury holds Stellar Asset Contract balances. Fund it with a
SAC `transfer` to the `smart_account` address; XLM needs no trustline, USDC
needs the _recipient_ of a payment to hold a USDC trustline.

## What has been exercised on mainnet

Every item has a real transaction in the record:

- Direct payments (`execute_transfer_payment`) in XLM and USDC.
- Split payments to several recipients in one call.
- Scheduled payments: create, execute by the relayer role, cancel.
- `pause` / `unpause`.
- Permissionless TTL maintenance (`extend_instance_ttl`).
- Signer management (`add_signer`, `remove_signer`) — including a live
  demonstration that a policy-less rule with two signers requires both
  (`#3002 UnvalidatedContext`), and the two-signer recovery from it.
- Context rule creation (`add_context_rule`).

Not exercised on mainnet: guardian freeze/recovery and adapter
reconfiguration. Both carry real ~24 h (17 280-ledger) timelocks on this
deployment, so a same-day proof is impossible. On testnet, adapter
reconfiguration was proven under the real delay on the original manual
deployment (`docs/TESTNET_DEPLOYMENT.md` §5), and guardian freeze plus a full
recovery were exercised end to end on a throwaway build with the four delay
constants reduced to 5 ledgers, deployed under its own WASM hashes and never
used by any real treasury (`docs/TESTNET_FACTORY_DEPLOYMENT.md` §14). The
mainnet contracts run the unmodified source at the recorded hashes.

## Storage TTLs

Soroban entries expire. `smart_account` and `policy_engine` extend their
persistent entries on every read and write that touches them (≈29-day
threshold, ≈30-day extension), and `smart_account` and `intent_registry`
expose permissionless `extend_instance_ttl` / `extend_intent_ttl`
entrypoints, callable by anyone, because extending TTL creates no
authority.

That does not keep this deployment alive on its own. The contracts extend
an entry (an instance together with its WASM code) only when a call touches
it and fewer than ≈29 days remain, and then only to ≈30 days. The
`account_factory` instance and its code expire too. What runs automatically
on top of that is narrow: the dApp's hourly payment indexer extends the TTL
of live scheduled payments that are within seven days of expiry, five per
pass, paid by the relayer's executor. Nothing extends an idle treasury's
instances, the WASM code or the factory.

::: warning Extended to about 2027-03-24
Read on 2026-12-24 at ledger 66,156,482, with the dry run of the script
below: two WASM code entries had 14.4 days left; the other code entries,
the factory's code and instance, and the six instances of `CDTE6DBM…` had
14.5 days; `CB27DZEF…` and `CAAIQLZP…` had 16.0 and 16.1 days. These were
the TTLs set at deployment: no traffic had extended them.

The same day, the script extended all 34 entries to 90 days, in two
transactions at ledgers 66,157,483 and 66,157,484
([`174db01d…`](https://stellar.expert/explorer/public/tx/174db01d5f9f106254111ea46d644dd907807f4d1672bfc34014649c04b07b82), [`98efaf79…`](https://stellar.expert/explorer/public/tx/98efaf7907130866ca42c4e0a25b8338e6e2ef208176698255ef238a6534bdca)). Read again at ledger
66,157,512, every entry had 90.0 days left. The next extension is due
before about 2027-03-24; nothing sends it automatically.

When an entry lapses it is archived. Every call that touches it (a
payment, a scheduled run, a guardian action, a deploy through the factory)
then needs it restored first, and the dApp has no restore handling. A WASM
code entry is shared by every treasury the factory deployed, so once it
lapses it stops all of them, not only the idle one. Whether a write restores archived entries by itself
(Protocol 23) has not been verified on this deployment.
:::

**Extending them.** The dApp repository has an operator script,
[`scripts/extend-ttl.mjs`](https://github.com/Smart-Treasury-Account-STA/dApp/blob/main/scripts/extend-ttl.mjs).
It covers, for each treasury given, the six contract instances, their WASM
code entries and the persistent entries the dApp's reads touch, plus the
factory's instance and code. It does not cover scheduled payments, pending
recovery requests or policy rules, which extend themselves when used, and
it extends live entries only: it does not restore an archived one. It is a
dry run by default: it prints every entry with its remaining lifetime and
simulates the extension. It sends nothing unless `SUBMIT=1` is set with a
funded key in `TTL_EXTENDER_SECRET`, read from the terminal rather than
typed on the command line. Rent is paid per byte and per ledger, so the code
entries dominate the cost: on 2026-12-24, extending the three treasuries
and the factory to 180 days simulated at about 168 XLM in resource fees, in
two transactions. A shorter `EXTEND_TO_DAYS` costs proportionally less: the
90-day extension sent on 2026-12-24 simulated at about 76.6 XLM and was
charged 66.6 XLM.

```sh
NETWORK=mainnet \
TREASURIES=CDTE6DBMGFPTLBLPS7O32FMZGEKUM6KAW7GPACSI6RPY73DDFJIBVL7W,CB27DZEFUL4RUZGEXB3SBMVN4W5LXYSGDAPI6VSIS5OT7UC2XDULRYLZ,CAAIQLZPQRJEOSNHEJ5LUINDNSFX3JGSNIMGEELTW52IQX2BDV5OXSC3 \
node scripts/extend-ttl.mjs
```

There is no recurring job yet for instances, code or the factory: each
extension is a manual run, and the next one has to happen before the
previous one runs out.

## Production dApp and relayer

The production dApp (`https://smarttreasury.io/app`, deployed from the
`dApp` repository's `main` branch) is configured for this deployment. Its
scheduled-payment relayer keeps its job queue in Postgres (Neon), executes
only inside an intent's ledger window, and checks
`intent_registry.is_child_executed` before every submission, so two instances
cannot execute the same child sequence twice. The relayer role's authority is
bounded by the contracts — see [what the relayer cannot do](/security/).

::: tip Scheduled trigger
A QStash schedule calls the relayer's run endpoint in production, with a
signature the endpoint verifies; QStash retries a failed run and reports it
to its failure callback. `pnpm relayer:run` is the manual fallback. Every production run in the 72 hours of logs read on 2026-12-01 failed,
and production ran the same code until the fix shipped on 2026-12-24. When
the failures began is not recorded, and the cause is inferred. See [Status](/status).
:::
