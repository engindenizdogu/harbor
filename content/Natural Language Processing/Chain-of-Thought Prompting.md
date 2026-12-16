---
title: Chain-of-Thought Prompting
tags: [nlp, llms, prompting, reasoning, auto-captured]
draft: false
---
**Chain-of-thought (CoT) prompting** gets a large language model to write out intermediate reasoning steps in natural language before giving its final answer. Wei et al. (2022, Google) showed that this alone, with no fine-tuning, sharply improves performance on arithmetic, commonsense, and symbolic reasoning.

## How It Works

Standard [[Few-Shot Prompting and Emergent Abilities|few-shot prompting]] uses ⟨input, output⟩ examples. CoT turns each example into a triple: ⟨input, chain of thought, output⟩. About 8 hand-written exemplars per task are prepended to every test question. The model then writes its own reasoning and ends with "The answer is X", which is parsed out. Only the final answer is graded.

Example exemplar:

> Q: Roger has 5 tennis balls. He buys 2 cans of 3 balls each. How many does he have now?
> A: Roger started with 5 balls. 2 cans of 3 balls is 6 balls. 5 + 6 = 11. The answer is 11.

Key properties:
- **One generation.** One prompt in, one continuous output (reasoning plus answer). No external loop and no fixed number of steps; the model chooses the chain length, in the style set by the exemplars. Longer chains on harder problems amount to spending more computation within a single pass.
- **Exemplars teach format, not content.** No new dataset is needed.
- It combines two earlier ideas: rationale-augmented training (effective but needs costly rationale datasets) and few-shot prompting (cheap but weak on reasoning, with flat scaling curves).

Methods that make several calls build on top of CoT: **self-consistency** (Wang et al., 2022) samples many chains and majority-votes the answer, and [[ReAct]] interleaves reasoning with tool calls.

## Results

- **Emergent with scale:** CoT helps only at roughly 100B+ parameters. Smaller models write fluent but illogical chains and do worse than with standard prompting.
- Gains are largest on hard multi-step problems (GSM8K math word problems) and small on one-step problems.
- PaLM 540B with 8 CoT exemplars set a new state of the art on GSM8K, beating a fine-tuned GPT-3 with a verifier.
- On symbolic tasks (coin flip, last-letter concatenation) it enables **length generalization** to longer inputs than in the exemplars.

## Ablations: Where the Benefit Comes From

| Variant | Effect on GSM8K |
| --- | --- |
| Equation only (no natural language) | Does not help |
| Variable compute only (output dots instead of reasoning) | About the same as baseline |
| Reasoning written **after** the answer | About the same as baseline |
| Same 8 exemplars without reasoning, or 16 plain exemplars | Do not close the gap |

So the gain comes from **sequential natural-language steps that precede the answer**, not from extra tokens or from activating stored knowledge. Results were robust across annotators, exemplar sets (including crowd-written GSM8K solutions), exemplar order, and models, though wording still matters (coin-flip accuracy ranged from about 71% to 100% across annotators).

## Error Analysis

On LaMDA 137B and GSM8K: among 50 correct answers, all chains were correct except two that reached the answer by coincidence. Among 50 wrong answers, 46% had nearly correct chains with minor errors (a calculator slip, a missing step) and 54% had major semantic or coherence errors.

## Limitations

- Whether the model is actually "reasoning" is left open.
- Chains can be wrong even when the answer is right, and vice versa.
- It needs large, costly models.

*Source: [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903)*

## Related Notes
- [[Few-Shot Prompting and Emergent Abilities]]
- [[ReAct]]
- [[Large Language Models]]
- [[LM Benchmarks]]
