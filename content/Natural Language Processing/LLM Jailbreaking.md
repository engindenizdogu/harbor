---
title: LLM Jailbreaking
tags: [nlp, llms, safety, jailbreaking, alignment, auto-captured]
draft: false
---
A **jailbreak** is an input crafted to make a safety-aligned LLM produce content it was trained to refuse. Jailbreaks show how far [[Model Alignment]] actually holds under adversarial pressure.

## Attack Families

| Family | Idea | Examples |
| --- | --- | --- |
| Human design | Hand-written prompts that reframe the request | Role-play, nested scenarios, in-context examples of compliance |
| Long-tail encoding | Put the request in a format alignment training rarely covered | Low-resource languages, ciphers, CodeChameleon (encrypt the query as code) |
| Prompt optimization | Search automatically for a prompt that works | GCG (gradient-based token edits), AutoDAN (genetic algorithm), GPTFuzzer (fuzzing), PAIR and TAP (an attacker LLM refines prompts), ReNeLLM, PAP (persuasion techniques) |

## EasyJailbreak

EasyJailbreak (Zhou et al., 2024, Fudan University and Shanghai AI Lab) is a framework that breaks any jailbreak attack into four modules:

1. **Selector:** picks promising candidate prompts (Exp3, UCB, MCTS).
2. **Mutator:** changes them (rephrase, translate, encode, crossover, gradient-based token edits).
3. **Constraint:** drops candidates that drifted off-topic or became harmless.
4. **Evaluator:** judges whether the target model complied (rule matching, a trained classifier, or an LLM judge).

It reimplements 11 attacks so they can be compared fairly on the same queries (AdvBench), target models, and judge (GPT-4-turbo).

**Results over 10 LLMs:**
- Every model was vulnerable; average attack success rate (ASR) was about 60%.
- GPT-3.5-Turbo 57%, GPT-4 33%. Closed models averaged about 45%, open models about 66%; Llama 2 chat was comparable to GPT-4.
- The 13B versions of Llama 2 and Vicuna were slightly more vulnerable than the 7B versions.
- Evaluator comparison against 400 human labels: the GPT-4 judge was most accurate but slowest; the GPTFuzzer classifier was fast with the lowest false-positive rate; rule matching had a high false-positive rate.

*Source: [EasyJailbreak: A Unified Framework for Jailbreaking Large Language Models](https://arxiv.org/abs/2403.12171)*

## Related Notes
- [[Model Alignment]]
- [[AI Alignment Problems]]
- [[Large Language Models]]
