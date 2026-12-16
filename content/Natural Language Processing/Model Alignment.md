---
title: Model Alignment
tags: [nlp, llms, alignment, rlhf, dpo, auto-captured]
draft: false
---
**Alignment** means making an AI system's goals and behavior match human intent. A pretrained language model is misaligned by default: predicting the next token on web text is not the same as following instructions helpfully, honestly, and harmlessly (the **HHH** criteria of Askell et al.).

## Why Alignment Is Hard

- **Unverifiable.** There is no formula for a "good answer" to an open request. This differs from verifiable domains (games, code with tests, math with checkable answers), where reinforcement learning with verifiable rewards (RLVR) can be used directly.
- **Judging is easier than specifying.** People struggle to write down a reward but can easily say which of two answers is better.
- **RL needs many steps,** far too many for a human to score each one. The fix is to learn a **reward model** from human comparisons and let it stand in for the human. That is [[Reinforcement Learning from Human Feedback]] (RLHF), introduced by Christiano et al. (2017) on Atari and simulated robots (including a backflip learned from about an hour of comparisons of 1-2 second clips); see [[Deep Reinforcement Learning from Human Preferences]].

## InstructGPT (Ouyang et al., 2022)

Three stages:

1. **SFT:** fine-tune GPT-3 on about 13k prompts with demonstrations written by labelers.
2. **Reward model (6B):** labelers rank $K = 4$ to $9$ outputs per prompt. The loss is pairwise, $-\log \sigma(r_w - r_l)$, over all $\binom{K}{2}$ pairs. All pairs from one prompt go in the same batch element, because treating them as independent examples made the reward model overfit.
3. **PPO** against the reward model with a per-token KL penalty toward the SFT model. **PPO-ptx** also mixes in pretraining gradients to reduce the *alignment tax* (regressions on standard NLP benchmarks).

About 40 labelers, with roughly 73% inter-labeler agreement.

**Results:**
- Outputs of the 1.3B InstructGPT were preferred over the 175B GPT-3. The 175B InstructGPT was preferred 85% of the time against GPT-3 and 71% against few-shot-prompted GPT-3.
- Closed-domain hallucination fell from 41% to 21%.
- About 25% less toxic, but only when asked to be respectful; no improvement on bias benchmarks.
- Generalized to held-out labelers and to code and non-English instructions.
- FLAN and T0 fine-tunes did worse on real API prompts, which are about 57% generation and brainstorming rather than classic NLP tasks.
- **Failures:** accepts false premises, hedges too much, struggles with multiple constraints, and follows harmful instructions.
- The model is aligned to its labelers, researchers, and API customers, not to "human values" in general (see [[AI Alignment Problems]]).

## Direct Preference Optimization (DPO)

DPO (Rafailov et al., 2023) removes both the reward model and the RL loop. It trains the policy directly on preference pairs $(x, y_w, y_l)$:

$$\mathcal{L}_{\text{DPO}} = -\log \sigma\left(\beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)$$

The log-ratio between the policy and the reference model acts as an **implicit reward**. DPO is offline, supervised learning; PPO-based RLHF is online RL that must hold four models in memory (policy, reference, reward model, critic) and is often unstable.

## Sources
- [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155)
- [Deep Reinforcement Learning from Human Preferences](https://arxiv.org/abs/1706.03741)
- [Direct Preference Optimization](https://arxiv.org/abs/2305.18290)

## Related Notes
- [[Reinforcement Learning from Human Feedback]]
- [[AI Alignment Problems]]
- [[LLM Jailbreaking]]
- [[Large Language Models]]
