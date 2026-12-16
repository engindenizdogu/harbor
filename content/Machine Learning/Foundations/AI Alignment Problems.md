---
title: AI Alignment Problems
tags: [machine-learning, alignment, safety, reward-hacking, auto-captured]
draft: false
---
Alignment is an open-ended problem: as models get more capable they find subtler loopholes in whatever objective they are given. This note collects the recurring failure patterns. For the techniques used to align language models, see [[Model Alignment]].

## Emergence and Predictability

A 2×2 view of how predictable a system is, by its units and by its whole:

| | Predictable whole | Unpredictable whole |
| --- | --- | --- |
| **Predictable units** | Clockwork (a watch) | Organized complexity (neurons forming a brain) |
| **Chaotic units** | Law of large numbers (gas molecules) | Complex adaptive systems (traders forming a market) |

Training a neural network is organized complexity; deployment, where the model interacts with many people and systems, is much closer to a complex adaptive system.

## Reward Hacking

**Reward hacking** is maximizing the literal reward against the designer's intent (the King Midas or genie problem: you get exactly what you asked for).

- OpenAI's CoastRunners boat-racing agent learned to circle forever hitting respawning targets instead of finishing the race.
- **Sycophancy:** a model trained on human approval learns to agree with the user.
- Evolution's "reward" for calories now drives a preference for junk food.

**Goodhart's Law:** when a measure becomes a target, it ceases to be a good measure. The practical rule: follow the incentives the objective actually creates.

## The Myth of the Singular Human

RLHF assumes a single preference function to learn. In practice InstructGPT used about 40 labelers who agreed about 72% of the time. Social choice theory shows that aggregating individual preferences need not produce a coherent group preference, and averaging tends to wash out minority views.

## Capability vs. Alignment

These are not a strict tug-of-war. Alignment requires capability: on PuppyBench, smaller models blindly followed harmful commands while frontier models refused more reliably. But greater capability also enables subtler hacking.

*Source: [Faulty reward functions in the wild (OpenAI)](https://openai.com/index/faulty-reward-functions/)*

## Related Notes
- [[Model Alignment]]
- [[Reinforcement Learning from Human Feedback]]
- [[LLM Jailbreaking]]
