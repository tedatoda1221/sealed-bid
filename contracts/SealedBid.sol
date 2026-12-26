// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SealedBid {
    address public owner;
    mapping(address => bool) public approved;
    mapping(address => bytes32) public sealedBids;
    mapping(address => uint) public bidOrder;  // place in the queue
    uint public bidCount;

    bool public highestWins;  // true = auction, false = tender
    uint public deadline;
    uint public revealDeadline;
    address public winner;
    uint public winningPrice;

    event BidSubmitted(address indexed bidder);
    event BidRevealed(address indexed bidder, uint price);

    constructor(uint durationMinutes, bool _highestWins) {
        owner = msg.sender;
        highestWins = _highestWins;
        deadline = block.timestamp + durationMinutes * 1 minutes;
        revealDeadline = deadline + durationMinutes * 1 minutes;
    }

    function approveBidder(address bidder) public {
        require(msg.sender == owner, "Only organiser");
        require(block.timestamp < deadline, "Too late");
        approved[bidder] = true;
    }

    function makeFingerprint(uint price, string memory secret) public view returns (bytes32) {
        return keccak256(abi.encode(price, secret, msg.sender));
    }

    function submitBid(bytes32 fingerprint) public {
        require(fingerprint != bytes32(0), "Empty bid");
        require(approved[msg.sender], "Not approved");
        require(block.timestamp < deadline, "Too late");
        require(sealedBids[msg.sender] == bytes32(0), "Already submitted");
        sealedBids[msg.sender] = fingerprint;
        bidCount++;
        bidOrder[msg.sender] = bidCount;
        emit BidSubmitted(msg.sender);
    }

    function reveal(uint price, string memory secret) public {
        require(block.timestamp >= deadline, "Too early");
        require(block.timestamp < revealDeadline, "Reveal closed");
        require(makeFingerprint(price, secret) == sealedBids[msg.sender], "Does not match");
        emit BidRevealed(msg.sender, price);

        bool better = highestWins ? price > winningPrice : price < winningPrice;
        bool earlierTie = price == winningPrice && bidOrder[msg.sender] < bidOrder[winner];

        if (winner == address(0) || better || earlierTie) {
            winner = msg.sender;
            winningPrice = price;
        }
    }
}