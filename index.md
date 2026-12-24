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
  .vitepress/theme/components/GuideLayout.vue. It describes the dApp as
  deployed on mainnet and testnet (dApp `main` at `3fc3fc0`, 2026-12-24).
  What the dApp does not do yet sits in a `::: warning` and is listed on
  /status#dapp: remove both when the feature ships.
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
All signers must approve, and STA collects one signature per transaction. Once a treasury has a second signer, STA can no longer approve its payments, scheduled payments or signer changes, including removing that signer. STA warns you before you add one. Collecting several signatures in STA is not built yet: see [Status](/status#dapp).
:::

## Payments

Pay in USDC or XLM, now or later.

<FeatureCards>
<FeatureCard icon="arrow" title="Single payment" text="One amount to one beneficiary" />
<FeatureCard icon="users" title="Multiple recipients" text="Several beneficiaries in one payment" />
<FeatureCard icon="calendar" title="Scheduled payment" text="Paid once, on the date you choose" />
<FeatureCard icon="repeat" title="Recurring payment" text="Weekly or monthly, from a first payment to an end date" />
</FeatureCards>

### Scheduled and recurring payments

<div class="sta-checks">

- Signers approve them once, when they are created
- STA sends them when they are due, with no new transaction to approve
- They pass the same checks as any payment. If a check fails, the payment is not sent
- You can cancel them, except while the treasury is paused or frozen
- Cancelling a recurring payment cancels all the payments left

</div>

Creating one also asks your wallet to sign a short sign-in message, with no transaction and no fee. It lets STA queue the payment for sending, and keeps you signed in for seven days or until you sign out.

### Revoke all automations

Cancels every scheduled and recurring payment that is still running. Your signers approve each cancellation: one wallet approval per scheduled payment. It is refused while the treasury is paused or frozen. Each cancellation is final, but new scheduled payments can still be created, and immediate payments keep working.

### Internal reference

Add a reference to any payment, like an invoice number. Only the treasury creator sees it, signed in with their wallet. It is not written on-chain.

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
<FeatureCard icon="arrow" title="From your wallet" text="Choose USDC or XLM and an amount" />
<FeatureCard icon="copy" title="Treasury address" text="Copy the address, it starts with C, and send from any Stellar wallet" />
</FeatureCards>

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

1. **A guardian starts it**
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

::: warning Recoveries started outside STA
STA approves, finalizes and applies a recovery only when one new wallet becomes the only signer, with no policy: the recovery STA starts. Any other request, made for example with the Stellar CLI, is listed in full on Security, and the creator can cancel it there.

After a recovery, the treasury does not appear in the new wallet's My treasuries: STA keeps the owner recorded at creation, and adding a treasury by its address is not built yet. Its names, internal references and Activity can then no longer be read in STA, by the new wallet or by the creator. See [Status](/status#dapp).
:::

## Emergency controls {#emergency}

Both stop every payment, scheduled ones too. Deposits still arrive.

<FeatureCards>
<FeatureCard icon="pause" title="Pause" tag="Reversible" tone="reversible" text="The owner pauses and resumes at any time." />
<FeatureCard icon="freeze" title="Freeze" tag="Irreversible" tone="irreversible" text="The owner or one guardian can freeze. Only a recovery can lift it." />
</FeatureCards>

Without an active guardian, a freeze can never be lifted.

::: warning STA does not stop a freeze without guardians
STA warns before every freeze, but it does not refuse one on a treasury that has no active guardian. Check Members first: a guardian added less than about 24 hours ago is not active yet. See [Status](/status#dapp).
:::
