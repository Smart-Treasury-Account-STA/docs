---
layout: guide
pageClass: sta-guide-page
sidebar: false
footer: false
eyebrow: Docs
title: How STA works
description: STA is a programmable treasury account on Stellar. Your funds stay in your treasury contract, and every payment follows the rules you set.
---

<!--
  The user guide: the "Docs" board of the STA design, rendered by
  .vitepress/theme/components/GuideLayout.vue. It describes the dApp on its
  `testnet` branch. What that branch does not do yet sits in a `::: warning`
  titled "In progress", named on /status#dapp-testnet: remove both when the
  feature ships.
-->

## Get started

You need a Stellar wallet: Freighter, xBull, Albedo, LOBSTR, Rabet, Hana or Klever.

<div class="sta-steps">

1. **Name your treasury**
   Only visible in STA.
2. **Add guardians**
   Optional, up to 3. They become active about 24 hours after creation.
3. **Set payment limits**
   Optional. Choose a maximum per payment in USDC and in XLM. A token without a limit can't be paid: you can set limits later, from Security.
4. **Review and create**
   Your wallet approves the creation, then each guardian and, if you set limits, enabling payments and each limit. STA shows how many approvals it will ask for before you start.
5. **Add signers and beneficiaries, then deposit**

</div>

## Roles

Each wallet has one or more roles on a treasury. When you open a treasury, STA shows yours: Owner, Signer or Guardian.

<div class="sta-roles">

- **Creator** Sets payment limits, manages beneficiaries and guardians, and cancels a recovery. The wallet that created the treasury, permanently. It starts as the owner and the only signer.
- **Owner** Pauses, resumes and freezes the treasury.
- **Signer** Approves payments, scheduled payments and changes to signers. All signers must approve.
- **Guardian** Freezes the treasury, starts and approves a recovery. Can never move funds.
- **Beneficiary** Can receive payments from the treasury.

</div>

::: danger Before you add a second signer
All signers must approve, and STA collects one signature per transaction. Once a treasury has a second signer, STA can no longer approve its payments, scheduled payments or signer changes, including removing that signer. STA warns you before you add one. Collecting several signatures in STA is not built yet: see [Status](/status#dapp-testnet).
:::

## Payments

Pay in USDC or XLM, now or later.

<FeatureCards>
<FeatureCard icon="arrow" title="Single payment" text="One amount to one beneficiary" />
<FeatureCard icon="users" title="Multiple recipients" text="Several beneficiaries in one payment" />
<FeatureCard icon="calendar" title="Scheduled payment" text="Paid once, on the date you choose" tag="In progress" tone="progress" />
<FeatureCard icon="repeat" title="Recurring payment" text="Weekly or monthly, from a first payment to an end date" tag="In progress" tone="progress" />
</FeatureCards>

::: warning In progress
The new payment screens are not in STA yet: the same amount for each recipient or a total to split, a payment on a date, and weekly or monthly payments. Today the Payments page pays one or several beneficiaries, with an amount for each, and schedules a payment by ledger window: a range of Stellar ledgers, a number of runs and an interval in ledgers. See [Status](/status#dapp-testnet).
:::

### Scheduled and recurring payments

<div class="sta-checks">

- Signers approve them once, when they are created
- STA sends them when they are due, with no new transaction to approve
- They pass the same checks as any payment. If a check fails, the payment is not sent
- You can cancel them, except while the treasury is paused or frozen
- Cancelling a recurring payment cancels all the payments left

</div>

::: warning In progress
The list of upcoming payments on the Overview, and cancelling from it, are not in STA yet: today you cancel from the Payments page. A signer also still queues each scheduled payment for STA once, with a signed message and no transaction. See [Status](/status#dapp-testnet).
:::

### Revoke all automations

Cancels every scheduled and recurring payment that is still running. Your signers approve each cancellation: one wallet approval per scheduled payment. It is refused while the treasury is paused or frozen. Each cancellation is final, but new scheduled payments can still be created, and immediate payments keep working.

::: warning In progress
Not in STA yet: until it is, cancel each scheduled payment from the Payments page. See [Status](/status#dapp-testnet).
:::

### Internal reference

Add a reference to any payment, like an invoice number. Only the treasury creator sees it, signed in with their wallet. It is not written on-chain.

::: warning In progress
Not in STA yet. See [Status](/status#dapp-testnet).
:::

## Rules

Your rules are checked at the moment each payment is sent, scheduled ones included. A payment goes through only if:

<div class="sta-steps">

1. **The treasury is active**
   Not paused, not frozen
2. **The amount is within the limit**
   One limit per token
3. **The beneficiary is on your list**

</div>

### Limit per payment

It applies to each payment, and to each recipient of a split. It is not a daily or monthly limit. Only the treasury creator can change it.

### Beneficiaries

Only addresses on your list can receive payments. If you remove a beneficiary, their scheduled payments are refused when they fall due.

## Deposits

Anyone can send funds to your treasury.

<FeatureCards>
<FeatureCard icon="arrow" title="From your wallet" text="Choose USDC or XLM and an amount" tag="In progress" tone="progress" />
<FeatureCard icon="copy" title="Treasury address" text="Copy the address, it starts with C, and send from any Stellar wallet" />
</FeatureCards>

::: warning In progress
Depositing from your connected wallet is not in STA yet. Today, Deposit on the Overview gives you the treasury address to send to. See [Status](/status#dapp-testnet).
:::

::: info
Send only USDC or XLM on the Stellar network. Some exchanges can't send to contract addresses yet.
:::

## Guardians

Guardians are people or wallets you trust. If a wallet is lost or compromised, they can freeze the treasury and approve a new owner.

<div class="sta-checks">

- With 1 guardian, a recovery needs 1 approval
- With 2 guardians, it needs both
- With 3 guardians, it needs any 2

</div>

Adding or removing a guardian takes effect after about 24 hours. The last guardian can't be removed.

### How a recovery works

<div class="sta-steps">

1. **A guardian or the treasury creator starts it**
   With one new wallet
2. **Guardians approve it**
3. **Anyone finalizes it**
   Once it has enough approvals and at least 24 hours have passed
4. **The new wallet takes over**
   It becomes the owner and the only signer. The treasury is no longer frozen. The creator stays the same.

</div>

::: info
The treasury creator can cancel a recovery until it is finalized.
:::

::: warning In progress
STA has no recovery screens yet. Until it does, a recovery is run directly against the contracts with the Stellar CLI: see [Recovery is pulled, never pushed](/contracts/smart-account#recovery-is-pulled-never-pushed) and [Status](/status#dapp-testnet).
:::

## Emergency controls {#emergency}

Both stop every payment, scheduled ones too. Deposits still arrive.

<FeatureCards>
<FeatureCard icon="pause" title="Pause" tag="Reversible" tone="reversible" text="The owner pauses and resumes at any time." />
<FeatureCard icon="freeze" title="Freeze" tag="Irreversible" tone="irreversible" text="The owner or one guardian can freeze. Only a recovery can lift it." />
</FeatureCards>

Without an active guardian, a freeze can never be lifted.

::: warning In progress
The owner pauses, resumes and freezes from Security. A guardian's freeze has no screen in STA yet: until it does, a guardian freezes with the Stellar CLI. See [Status](/status#dapp-testnet).
:::
