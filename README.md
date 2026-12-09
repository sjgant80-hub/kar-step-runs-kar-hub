**Live: https://sjgant80-hub.github.io/kar-step-runs-kar-hub/**

# kar-step-runs-kar-hub

## What it is

Add a step that runs kar-hub's deterministic checkers on the AI‑generated insights that operator inserts into a consulting deck, then annotate the deck with the verifier results. This lets a consultant show a client that each AI claim has been independently proven correct. First step: Run kar-hub's single‑question checker on the AI output that operator will embed in the deck. Why: It gives a concrete, reproducible proof that the AI advice meets the client’s accountability standards.

The logic lives in `kernel.mjs`: pure functions, no network, no storage. The page (`index.html`) carries that same file, copied in byte for byte, so the page runs exactly the code the tests check. It works offline.

## Run the tests

```
node --test kernel.test.mjs
```

Node 18 or newer; nothing to install. The tests were also put through a mutation gate (the code broken on purpose, one point at a time) and caught every break before this was published.

## Limits

- This is the first, smallest working piece of the idea, not the whole of it.
- It was built by Kar unattended, at night; a person has not reviewed it.
- It keeps nothing: no account, no server, no storage. Close the page and the inputs are gone.
- Passing tests show the code does what its tests say, and no more.

Built by Kar for AI Native Solutions.
