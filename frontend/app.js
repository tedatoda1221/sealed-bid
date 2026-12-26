const $ = (id) => document.getElementById(id);
let contract, signer, times;

const show = (text) => {
  $("result").textContent = text;
};

// Connect wallet (always asks which account)
$("connect").addEventListener("click", async () => {
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0xaa36a7" }], // Sepolia
    });
    await window.ethereum.request({
      method: "wallet_requestPermissions",
      params: [{ eth_accounts: {} }],
    });
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    times = undefined;
    $("connect").textContent = "Connected: " + signer.address;
  } catch (error) {
    show("Could not connect: " + error.message);
  }
});

// Send a transaction and report what happens
async function send(action, success) {
  if (!contract) return show("Connect your wallet first");
  try {
    show("Confirm in MetaMask...");
    const tx = await action();
    show("Waiting for Sepolia...");
    await tx.wait();
    show(success);
  } catch (error) {
    show("Failed: " + (error.reason || error.shortMessage || error.message));
  }
}

$("approve").addEventListener("click", () =>
  send(
    () => contract.approveBidder($("bidder").value.trim()),
    "Supplier approved",
  ),
);

$("submit").addEventListener("click", () =>
  send(() => {
    // made in your browser, so price and secret stay private until reveal
    const data = ethers.AbiCoder.defaultAbiCoder().encode(
      ["uint256", "string", "address"],
      [$("price").value, $("secret").value, signer.address],
    );
    return contract.submitBid(ethers.keccak256(data));
  }, "Sealed bid saved"),
);

$("reveal").addEventListener("click", () =>
  send(
    () => contract.reveal($("revealPrice").value, $("revealSecret").value),
    "Bid revealed",
  ),
);

// Show winner (works with old and new contract)
$("check").addEventListener("click", async () => {
  if (!contract) return show("Connect your wallet first");
  try {
    show("Checking...");
    const winner = await contract.winner();
    if (winner === ethers.ZeroAddress) return show("No bids revealed yet");

    let price;
    try {
      price = await contract.winningPrice();
    } catch {
      const old = new ethers.Contract(
        CONTRACT_ADDRESS,
        ["function lowestPrice() view returns (uint256)"],
        signer,
      );
      price = await old.lowestPrice();
    }

    const me = winner === signer.address ? "🎉 You won! " : "";
    show(me + "Winner: " + winner + " with price " + price);
  } catch (error) {
    show("Failed: " + (error.shortMessage || error.message));
  }
});

// Countdown timer
setInterval(async () => {
  if (!contract) return;
  try {
    times ??= Promise.all([contract.deadline(), contract.revealDeadline()]);
    const [bidEnd, revealEnd] = (await times).map(Number);
    const now = Math.floor(Date.now() / 1000);
    const left = (end) =>
      Math.floor((end - now) / 60) + "m " + ((end - now) % 60) + "s";

    if (now < bidEnd)
      $("timer").textContent = "🟢 Bidding open: " + left(bidEnd);
    else if (now < revealEnd)
      $("timer").textContent = "🟡 Reveal time: " + left(revealEnd);
    else $("timer").textContent = "🔴 Tender closed";
  } catch {
    $("timer").textContent = "⚠️ Check the contract address in config.js";
    times = undefined;
  }
}, 1000);

window.ethereum?.on("accountsChanged", () => location.reload());
