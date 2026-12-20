# EntryMint · NFT membership

[Live app](https://vamshi-entrymint.vercel.app) · [M.R. Vamshi](https://github.com/rvmrv)

Issue, check and revoke non-transferable ERC-721 passes for a members-only space.

## How it works

[Contract](projects/member-pass/MemberPass.sol) · [Tests](tests/contract.test.mjs) · [Interface](web/ui.mjs)

The build compiles Solidity 0.8.39 for Cancun. EthereumJS VM executes the bytecode in a fresh browser session. Ethers v6 encodes calls and decodes events and reverts. The activity panel reports execution gas, excluding network fees.

## Run locally

With Node 24, npm and Python 3 installed, run

    npm ci
    npm test
    python -m http.server 8080 --directory dist --bind 127.0.0.1

Open http://127.0.0.1:8080. Tests rebuild the client. Deploy dist as a static site with the supplied security headers.

## Scope

The access indicator is illustrative. There is no protected service or transferable asset. Roles are simulated, with no wallet or external network. State clears on reload. Use sample data only. Independent AI-assisted portfolio work without a third-party audit. Do not use for real funds or protected records.

## Practical walkthrough

Issue a pass, try to transfer it, revoke and reissue. Compare the token numbers. Only the curator can mint or revoke. Passes stay with their holder and replacement IDs increase. Export the event log as JSON before resetting the session.

## Continuous checks

[Verification runs](https://github.com/rvmrv/vamshi-entrymint/actions/workflows/verify.yml) test this repository on changes and check the public deployment daily.
