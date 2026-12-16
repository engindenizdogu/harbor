---
title: ReAct
tags: [agents, llms, prompting, reasoning, tool-use, auto-captured]
draft: false
---
**ReAct** (Reasoning + Acting; Yao et al., 2023, Princeton and Google) prompts a frozen LLM to interleave **Thought**, **Action**, and **Observation** steps, so it can reason about what to do, act in an external environment, and use what comes back. It is the template behind most tool-using LLM agents.

## Core Idea

The action space is augmented with language: $\hat{A} = A \cup L$. A *thought* is an action in $L$: it does not change the environment and returns no observation; it only extends the context (a plan, an extracted fact, a progress note, how to recover from an error). The paper's slogan: **reason to act** and **act to reason**.

The original experiments used PaLM-540B prompted with a few human-written trajectories, with no fine-tuning.

## The Loop

```mermaid
flowchart LR
    P["Prompt + trajectory so far"] --> M["LLM writes Thought + Action"]
    M -->|"generation stops at the action"| E["External program executes it"]
    E --> O["Observation appended to context"]
    O --> P
    M -->|"finish[answer]"| A["Answer"]
```

Unlike [[Chain-of-Thought Prompting]], which is a single generation, ReAct is a closed loop of many model calls. Thoughts are dense (every step) for question answering and fact verification, and sparse (the model decides when) for long decision-making tasks.

Example trajectory (HotpotQA style):

> Thought: I need the birth year of the director of film X.
> Action: search[Film X]
> Observation: Film X is a 1994 film directed by Y...
> Thought: Now find Y's birth year.
> Action: lookup[born]

## Knowledge Tasks (HotpotQA, FEVER)

Tools were a deliberately weak Wikipedia API: `search[entity]`, `lookup[string]`, `finish[answer]`. The weakness forces retrieval through explicit reasoning, in contrast to [[Retrieval-Augmented Generation]]'s single learned retrieval step.

- ReAct beats act-only prompting. Against CoT it is mixed: better on FEVER, slightly worse on HotpotQA. Combining them (fall back from ReAct to self-consistent CoT, or the reverse, using simple heuristics) works best.
- **Error analysis on HotpotQA:** hallucination caused 56% of CoT failures but 0% of ReAct failures. ReAct had more reasoning errors (47% vs. 16%, including repetitive loops) and 23% of its errors came from uninformative search results. The trade-off is **factuality vs. flexibility**.
- Fine-tuning PaLM-8B/62B on 3,000 ReAct trajectories beat much larger prompted models: it teaches a retrieval skill rather than memorized facts.

## Decision-Making Tasks (ALFWorld, WebShop)

With 1-2 examples, ReAct beat act-only prompting and imitation or RL agents trained on $10^3$-$10^5$ task instances (+34% absolute success on ALFWorld, +10% on WebShop). An *Inner Monologue*-style ablation, with thoughts that only restate environment feedback, was much worse: it lacked goal decomposition and commonsense reasoning.

## Benefits and Risks

- Interpretable trajectories; it is clear what came from internal knowledge and what came from the environment; humans can edit a thought to correct the agent.
- Letting LLMs take real-world actions raises safety risks.

*Source: [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629)*

## Related Notes
- [[Chain-of-Thought Prompting]]
- [[Retrieval-Augmented Generation]]
- [[Agentic Information Traversal]]
