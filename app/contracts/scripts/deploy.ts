import { ethers } from "hardhat";

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

    // 1. Deploy EthosTestToken
    console.log("\n1. Deploying EthosTestToken...");
    const TokenFactory = await ethers.getContractFactory("EthosTestToken");
    const token = await TokenFactory.deploy();
    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();
    console.log("EthosTestToken deployed to:", tokenAddress);

    // 2. Deploy OracleVerifier (oracle = deployer for testnet)
    console.log("\n2. Deploying OracleVerifier...");
    const OracleFactory = await ethers.getContractFactory("OracleVerifier");
    const oracle = await OracleFactory.deploy(deployer.address);
    await oracle.waitForDeployment();
    const oracleAddress = await oracle.getAddress();
    console.log("OracleVerifier deployed to:", oracleAddress);

    // 3. Deploy EthosPredictionMarket
    console.log("\n3. Deploying EthosPredictionMarket...");
    const MarketFactory = await ethers.getContractFactory("EthosPredictionMarket");
    const market = await MarketFactory.deploy(tokenAddress, deployer.address);
    await market.waitForDeployment();
    const marketAddress = await market.getAddress();
    console.log("EthosPredictionMarket deployed to:", marketAddress);

    // 4. Link token to market (for reward minting)
    console.log("\n4. Linking token to market...");
    await token.setPredictionMarket(marketAddress);
    console.log("Token linked to prediction market");

    // Summary
    console.log("\n========== DEPLOYMENT COMPLETE ==========");
    console.log("EthosTestToken:", tokenAddress);
    console.log("OracleVerifier:", oracleAddress);
    console.log("EthosPredictionMarket:", marketAddress);
    console.log("Oracle Address:", deployer.address);
    console.log("\nAdd these to your .env.local:");
    console.log(`NEXT_PUBLIC_TOKEN_ADDRESS=${tokenAddress}`);
    console.log(`NEXT_PUBLIC_MARKET_ADDRESS=${marketAddress}`);
    console.log(`NEXT_PUBLIC_ORACLE_ADDRESS=${oracleAddress}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
