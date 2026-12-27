# Sealed Bid Tender

Suppliers send hidden price offers that nobody can peek at or change.

**Live app:** ADD LINK
**Contract (Sepolia):** ADD ADDRESS

## Problem

Campus traders told me shop bidding is often unfair: the winner can be
known in advance. See docs/problem.md. For shop rentals, deploy with
highestWins = true.

## Why blockchain

The organiser can't be fully trusted to control the records and the clock.

## How it works

1. Organiser deploys and approves suppliers
2. Suppliers submit a fingerprint of price + secret
3. After the deadline they reveal
4. The contract checks each reveal and picks the winner

On-chain: approved list, fingerprints, revealed prices, winner.
In the browser: creating the fingerprint.

## Try it

Needs MetaMask on Sepolia. Click Connect, then Show winner.
To run a new tender, deploy your own copy and update `frontend/config.js`.

## Limitations

No payments or deposits, bidders may not reveal, and the organiser
chooses who is invited. Weak secret words can be guessed.

## MetaMask warning

MetaMask may show "Malicious - flagged as unsafe" on the live link.
I believe this is a false positive. This is a Sepolia testnet project.
Please use a test account only, or run it locally with Live Server.
