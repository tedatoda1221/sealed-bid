# Sealed Bid Tender

Suppliers send hidden price offers that nobody can peek at or change.

**Live app:** ADD LINK
**Contract (Sepolia):** ADD ADDRESS

## Problem

Whoever collects bids can leak a price, swap an offer or accept a late one.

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
