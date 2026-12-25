# What can six examples miss?

A fee of $5 per item stops at $15. One function gives the right answer on 100 of 101 inputs. At exactly ten items, an old waiver returns $0. Every sampled suite misses it.

**30 synthetic JavaScript functions · 5 rules · 101 inputs per function**

This is a standalone reconstruction of Cameron Peppers’ December 2026 verification experiment. It reproduces the reported case outcomes using new code and reconstructed test inputs. It does not run or validate NAVI Control.

**[Open the interactive experiment](https://cpeppers1-ux.github.io/verification-benchmark-30/)** · Runs in your browser with no account or installation.

## Run it locally

Download the repository with **Code → Download ZIP**, extract it and open **index.html** in a browser. Keep experiment.js beside it. Select a method to see the first counterexample for every missed fault.

Alternatively, from the extracted folder with Node.js 22 or 24 installed, run these commands. No package installation, accounts, network requests or API keys are needed.

```sh
node experiment.js
node check.js
node experiment.js --json > results.json
```

The second command exits with an error on a mismatch. The JSON contains the inputs, verdicts and first failures. In each row, the six rejection flags follow the table order below. A true flag means the method rejected the implementation.

## Observations

| Method | Faults caught / 20 | Missed | Valid rejected / 10 |
| --- | ---: | ---: | ---: |
| A · Match each submission to its own approved text | 0 | 20 | 0 |
| B · Six examples per rule | 10 | 10 | 0 |
| C · B plus two rule-specific inputs | 15 | 5 | 0 |
| D · C plus mutation-selected inputs | 16 | 4 | 0 |
| R · Repeat D after excluding matching faults | 15 | 5 | 0 |
| E · Compare every integer from 0 to 100 | 20 | 0 | 0 |

**Why A scores zero.** Each unchanged candidate is compared with its own text, including preapproved mistakes. Appending one space triggers rejection in all 30 cases. Requiring the first valid implementation as the only acceptable text catches all 20 faults but also rejects five equivalent alternatives. Text identity answers a different question from behavioral correctness.

**Why the extra catch disappears.** D varies constants in the reference rules. For each variation the current tests miss, it adds the smallest input exposing the difference. A variation that rounds five cents early matches an actual fault. At $17 it produces $15 instead of $14. Remove variations that duplicate a faulty candidate’s outputs across the domain and the extra catch disappears. This removal uses hindsight and serves as a sensitivity check.

## Rules and ground truth

| ID | Input and expected output |
| --- | --- |
| F | Items cost $5 each, up to $15 total. |
| S | Shipping costs $8 on orders of $1–49 and $0 otherwise. |
| P | Use the fewest six-seat vehicles that fit all passengers. |
| D | Charge 85% of the subtotal, rounded to the nearest dollar with ties up. |
| O | Pay $20 per hour for the first 40 hours and $30 per additional hour. |

Each rule has two valid implementations and four deliberately flawed ones. Each function takes a single whole number from 0 through 100. A candidate is faulty if any output differs from the reference. E uses the same reference to define and detect errors, so its perfect score follows by construction. A mistaken reference could mislabel every method.

## Evidence and limits

The original study used a single author’s synthetic cases. Ten faults deliberately passed the examples. This reconstruction used the known results to select compatible examples and probes. The small illustrative mutation library replaces the original 96 distinct mutations. Its coverage cannot be inferred from matching verdicts.

The [scorer](experiment.js) computes results directly. The [regression checks](check.js) compare all 30 error counts and 120 A–D verdicts with the report and check additional controls. The four survivors of D are F6, S6, P6 and O6. The results describe this constructed set only. They cannot predict performance on new AI-generated code. A stronger follow-up would freeze the tests before collecting unseen candidates.

Research by Cameron Peppers. Reconstruction prepared with AI assistance. No proprietary engine, deployment files or private execution records are included. No open-source license is granted.
