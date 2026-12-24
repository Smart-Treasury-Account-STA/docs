---
layout: home
title: Technical reference

hero:
  name: Technical reference
  text: Smart Treasury Account contracts on Stellar
  tagline: Policy-enforced payments, approvals, and recovery — enforced onchain by Soroban contracts instead of manual wallet operations.
  actions:
    - theme: brand
      text: Contract architecture
      link: /contracts/
    - theme: alt
      text: Run the test suite
      link: /testing/
    - theme: alt
      text: Security model
      link: /security/

features:
  - title: Policy-version pinning
    details: Every approved action carries the policy version it was approved under. A later policy change invalidates that approval instead of silently reinterpreting it.
    link: /security/policy-version-pinning
  - title: Nonce replay protection
    details: Each interactive action carries a nonce that is consumed exactly once, before any value moves. A replayed nonce fails closed.
    link: /security/replay-protection
  - title: Fail-closed policy
    details: An unknown asset, an unknown recipient, a missing rule, or an unrecognized operation is a rejection — never a default-allow.
    link: /contracts/policy-engine
  - title: Audited primitives
    details: Access control and pause are OpenZeppelin's audited Stellar libraries. STA writes the treasury logic on top, not its own crypto or access control.
    link: /contracts/
---

## What this documents

The Smart Treasury Account (STA) is a programmable treasury wallet built on
Stellar and Soroban. It holds Stellar Asset Contract balances and enforces
policy on payments, approvals, automation, and recovery through smart
contracts.

This reference is the technical documentation for the system: what each
contract does, what every entrypoint expects, what the errors and events mean,
which guarantees the system makes, how to run the test suite that proves them,
where the testnet and mainnet deployments live, how to operate a treasury from
the production dApp, and how to integrate from TypeScript with the SDK.

It is written for developers integrating with the contracts, reviewers
verifying the guarantees, and operators running a treasury. To learn what a
treasury does and how to use it in the app, read [How STA works](/).

## Where to start

| If you want to                             | Read                                                                              |
| ------------------------------------------ | --------------------------------------------------------------------------------- |
| Learn how a treasury works, in plain words | [How STA works](/)                                                                |
| Understand how the contracts fit together  | [Contract architecture](/contracts/)                                              |
| Call the policy layer                      | [PolicyEngine reference](/contracts/policy-engine)                                |
| Verify the security claims                 | [Security guarantees](/security/)                                                 |
| Run the tests yourself                     | [Running the tests](/testing/)                                                    |
| Find the mainnet addresses and hashes      | [Mainnet deployment](/deployment/mainnet)                                         |
| Operate a treasury from the dApp           | [How STA works](/), then the [Operator guide](/operators/) for what sits under it |
| Review it end to end, rejections included  | [Testing support guide](/operators/testing-guide)                                 |
| Integrate from TypeScript                  | [TypeScript SDK](/sdk/)                                                           |
| See exactly what is implemented today      | [Status](/status)                                                                 |

## Implementation status

The contract core is being delivered in tranches. Not every module documented
in the architecture exists yet, and this site marks clearly which is which
rather than describing planned code as though it shipped. See
[Status](/status) for the current picture.
