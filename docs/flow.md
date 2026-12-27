# How Sealed Bid Tender works

```
Organiser: deploy (duration, lowest or highest wins)
      |
Organiser: approve bidders
      |
Bidder: submit fingerprint of price + secret
      |
---- bidding deadline ----
      |
Bidder: reveal price + secret
      |
Contract: check fingerprint, update winner
      |
---- reveal deadline ----
      |
Anyone with MetaMask: Show winner
```

## Where things happen

- **Browser:** creates the fingerprint
- **Blockchain (Sepolia):** approved list, fingerprints, deadlines,
  revealed prices, winner

## When something goes wrong

| Case                           | Result                     |
| ------------------------------ | -------------------------- |
| Not on the approved list       | Rejected: "Not approved"   |
| Bid or approval after deadline | Rejected: "Too late"       |
| Reveal before deadline         | Rejected: "Too early"      |
| Wrong price or secret          | Rejected: "Does not match" |
| Reveal after reveal deadline   | Rejected: "Reveal closed"  |
| Bidder never reveals           | Bid does not count         |
| Same price                     | Earlier submission wins    |
