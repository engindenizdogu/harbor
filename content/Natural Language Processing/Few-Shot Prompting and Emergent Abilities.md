---
title: Few-Shot Prompting and Emergent Abilities
tags: [nlp, llms, prompting, in-context-learning, scaling, auto-captured]
draft: false
---
## Few-Shot Prompting

**Few-shot prompting** (also called **in-context learning**) puts $k$ input-output examples in the prompt, followed by a new input, and lets the model continue the pattern. No weights change. It was popularized by GPT-3 (Brown et al., 2020); see [[GPT-2 and GPT-3]].

| Setting | What the prompt contains |
| --- | --- |
| Zero-shot | An instruction only |
| One-shot | An instruction and one example |
| Few-shot | An instruction and a handful of examples (often 5-32) |
| Fine-tuning (contrast) | No examples at inference; a separate trained checkpoint per task |

Example: to classify sentiment, the prompt lists three reviews each followed by "Positive" or "Negative", then a new review followed by a blank label. The model fills in the label.

The examples mostly teach the **format** and the task, not new facts. [[Chain-of-Thought Prompting]] extends this by adding reasoning steps to each example.

## Emergent Abilities

Wei et al. (2022) define an **emergent ability** as one that is absent in smaller models and present in larger ones, and that cannot be predicted by extrapolating the performance of the smaller models. On a plot of accuracy against model scale, the curve stays near chance and then jumps sharply past some size. Multi-step arithmetic and chain-of-thought reasoning are standard examples.

**Critique:** Schaeffer et al. (2023) argue that some of these jumps are an artifact of the metric. Discontinuous metrics such as exact match give zero credit until every token is right, so steady improvement looks like a sudden leap; with continuous metrics (such as token-level log-likelihood) many curves become smooth.

## Sources
- [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165)
- [Emergent Abilities of Large Language Models](https://arxiv.org/abs/2206.07682)
- [Are Emergent Abilities of Large Language Models a Mirage?](https://arxiv.org/abs/2304.15004)

## Related Notes
- [[Large Language Models]]
- [[Chain-of-Thought Prompting]]
- [[GPT-2 and GPT-3]]
