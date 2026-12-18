![KillSwitch — What would change your mind?](docs/KillSwitch.png)

# KillSwitch

**KillSwitch helps founders test a business assumption against customer evidence before committing to a build.**

![JavaScript](https://img.shields.io/badge/JavaScript-browser-6944df)
![Offline](https://img.shields.io/badge/inference-offline-087b59)
![Tests](https://img.shields.io/badge/logic_tests-15_passing-3850ad)
![Competition](https://img.shields.io/badge/HETIC-2026-29253e)

- **[Live demo](https://aivietnam-aio-felixdoit.github.io/KillSwitch/)** runs in your browser without an account.
- **[Open the app](index.html)** by downloading the repository, extracting it and double-clicking index.html.
- **[Review the decision flow](docs/06-decision.png)** to see the founder checkpoint.
- **[Inspect the model](engine.js)** to see every training example and decision rule.
- Built during **[AI Agents for Founders Challenge](https://ai-agents-founders-hetic-26.devpost.com/)**, December 2026.

## Why a founder would use it

Eighteen students liked a demo. Two left a deposit. The first number might help a team understand the product experience. The second tells them something different about the price. Both came from a synthetic pilot for StudyLoop, a study planner.

A founder preparing for a product review has to sort notes, find objections and decide what would change their mind. KillSwitch makes a first pass and keeps the exact words one click away.

![Six assumptions with the pricing evidence selected](docs/01-map.png)

## Reproduce the demo

1. Open **New analysis**, load the StudyLoop example and run it. You can also paste your own anonymized English observations, one per line.
2. Open **Willingness to pay**. Compare the conditional promise in source 1 with the deposit count in source 2. Set source 1 aside. The count drops from three to two. You can restore the note under Evidence.
3. Simulate failure. Pricing affects unit economics in this dependency model. The simulation leaves the underlying observations intact.
4. Design an experiment. Set a threshold such as three deposits from ten offers within seven days. Decide on this threshold before collecting results.
5. Choose **Make decision**, select a direction, explain it and confirm your review. Download the JSON record with original sources, corrections, assumptions, counterarguments and test plans. Revising the evidence or test invalidates the decision.

## Architecture

```mermaid
flowchart TD
 A[Idea, audience, price and notes] --> B[Trim and deduplicate]
 B --> C[Local topic and stance classifiers]
 C --> D[Group notes and flag conflicts]
 D --> E[Six hypotheses and source links]
 E --> F{Founder reviews evidence}
 F -->|Correct or set aside| D
 F -->|Explore impact| G[Dependency traversal]
 G --> H[Editable experiment]
 F -->|Choose direction| I{Founder confirms rationale}
 H --> I
 I --> J[Download JSON]
```

[engine.js](engine.js) learns class centroids from small, bundled English examples. A normalized word-count vector is compared to each centroid by dot product. Low scores and near ties abstain. Explicit negative phrases can override the stance. [app.js](app.js) constructs six hypotheses from project fields, prioritizes the first at-risk topic, pairs conflicting sources and suggests a test using a topic template and the first objection. [style.css](style.css) adapts the canvas to a compact mobile list.

The policy counts notes, not people. Two supporting notes with no challenge give **Supported**. Challenges equal to or greater than support give **At risk** if at least one challenge exists. Support ahead of a nonzero challenge count gives **Mixed**. The remaining cases are **Unproven**. These labels are review prompts.

| Runs locally | Illustrative or fixed |
|---|---|
| Classification, note review, status updates, dependency traversal, export | StudyLoop notes and proposed thresholds are synthetic |
| Editable experiments and confirmation | Six topics, dependencies and test templates are authored in advance |

## Setup and checks

No build, account, API key, environment variables or runtime dependencies. A current Chrome browser supports the tested flow. For a consistent local storage origin, run the following from the extracted folder with Python 3 and open [localhost](http://127.0.0.1:8080).

```sh
python -m http.server 8080 --bind 127.0.0.1
```

To run the optional unit checks with Node.js 22, use `node --test`. The 15 passing checks cover 12 short classification examples, pricing review, conflict handling and graph traversal. They are regression checks, not an accuracy estimate. Chrome checks exercised the complete flow, export, persistence, input escaping, duplicate notes and five viewport sizes.

## Time-Saved Report

For the 11-note fixture, assume a manual first pass of 11 × 30 seconds to read and tag, 120 seconds to reconcile contradictions and 120 seconds to draft a test. That totals 570 seconds. With the app, budget 30 seconds for entry, 11 × 15 seconds for verification, 45 seconds for correction and 90 seconds for the test. That totals 330 seconds, an estimated saving of **4 minutes (42%)**. Both paths exclude interviewing and the final decision. These are planning estimates. If verification takes another 22 seconds per note, the advantage disappears.

## Human Judgment

A founder can disagree with either classifier, retain a disputed quote without counting it, change the test and choose to proceed, pivot, stop or experiment. The app requires a written reason and an explicit confirmation. It never contacts a customer, collects money or launches a test.

## Responsible AI and reliability

Use synthetic or authorized, anonymized data. The app sends no network requests. One project is stored in browser local storage when available. New analysis replaces it. Project details lets you clear it and restore the synthetic sample. Downloaded files remain on disk. Avoid shared devices and sensitive notes.

An unfamiliar sentence can land in Unassigned. Review it in Evidence. Exact duplicate lines are removed, but paraphrases and observations from the same person can still inflate counts. A conditional promise can look positive. Sarcasm, negation, multilingual inputs and mixed topics are difficult for this small vocabulary. It cannot authenticate sources or determine market demand. Failure paths are a fixed scenario, not causal predictions.

Next we would test label agreement and timed reviews with founders, then let teams edit the dependency graph. The current prototype is free.

## Components

The app uses native HTML, CSS, JavaScript, inline vector icons and system fonts. The classifier, synthetic examples and interface are bundled here. No external model downloads, libraries, templates or paid services are needed to run it. The README badges are served by Shields.io. The browser UI uses no remote assets.
