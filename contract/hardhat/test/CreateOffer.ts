import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { getAddress } from "viem";

describe("MansaTrade", async function () {
  // Connect to the Hardhat network using viem
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  
  // Get multiple test wallets
  const [deployer, fir_div, sec_div, user1] = await viem.getWalletClients();

  it("Should successfully create a new offer", async function () {
    // 1. Deploy the MansaTrade contract
    const mansaTrade = await viem.deployContract("MansaTrade", [
      fir_div.account.address,
      sec_div.account.address
    ]);

    // 2. Define the parameters for the createOffer function
    const tokenAddress = getAddress("0x0000000000000000000000000000000000000000");
    const fiat = "USD";
    const rate = "1.5";
    const paymentOptions = "Bank Transfer";
    const publicKey = "0xABC123...";
    const offerTerms = "Fast and secure trade";
    const timeLimit = 30;
    const eth = true;
    const tokenAmount = 1000n;
    const minLimit = 10n;
    const maxLimit = 100n;

    // 3. Call the createOffer function as user1
    const txHash = await mansaTrade.write.createOffer(
      [
        tokenAddress,
        fiat,
        rate,
        paymentOptions,
        publicKey,
        offerTerms,
        timeLimit,
        eth,
        tokenAmount,
        minLimit,
        maxLimit,
      ],
      { account: user1.account }
    );

    // Wait for the transaction to be mined
    await publicClient.waitForTransactionReceipt({ hash: txHash });

    // 4. Validate the offer was created correctly
    const offer = await mansaTrade.read.getOfferByIndex([0n]) as any;

    // Assertions to verify the state matches our inputs
    assert.equal(
      offer.owner.toLowerCase(),
      user1.account.address.toLowerCase(),
      "Owner should match user1"
    );
    assert.equal(offer.fiat, fiat, "Fiat currency should match");
    assert.equal(offer.token_amount, tokenAmount, "Token amount should match");
    assert.equal(offer.eth, eth, "ETH boolean should match");
  });
});