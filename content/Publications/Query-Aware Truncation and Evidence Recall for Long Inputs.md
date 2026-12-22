---
title: Query-Aware Truncation and Evidence Recall for Long Inputs
tags:
  - publications
  - portfolio
  - nlp
  - llm
  - retrieval
  - research
draft: false
---
> A workshop paper showing that when a long input overflows an LLM's context window, keeping the chunks that best match the question, in their original order, recovers most of the accuracy that the standard middle truncation throws away.

## Quick Facts
- **Venue:** AAAI-27 Workshop
- **Context:** Research with Adarsh Vatsa under Prof. William Eiers, Stevens Institute of Technology (06/2026 – 12/2026). Paper accepted at the **AAAI-27 Workshop on New Frontiers in Information Retrieval (FrontierIR)**, which is non-archival, and posted on arXiv (cs.IR) on December 17, 2026. The project started as "LLM Caching & Recursive Language Models (RLMs)" and was later called "Budget-Aware Long-Context Execution" before it settled on overflow policies.
- **Tech Stack:** **Python**, **vLLM**, **Qwen3.6-35B-A3B**, **DeepSeek-V4-Flash**, **BM25**, **Qwen3-Embedding-0.6B**, **FAISS**, reciprocal-rank fusion, **Slurm** (4x L40S and 4x H200 nodes), GPT-5.6 Luna as LLM judge via OpenRouter, paired bootstrap and randomization tests with Holm correction
- **Links:** [Paper (arXiv:2612.27807)](https://arxiv.org/abs/2612.27807) | [HTML Version](https://arxiv.org/html/2612.27807) | [Code and Results](https://github.com/engindenizdogu/query-aware-truncation) | [Research Repo](https://github.com/adarsh-vatsa/RLMs)

## Overview and Problem
When a long input exceeds a model's context window, an **overflow policy** has to decide which text to remove. Long-context benchmarks such as LongBench, LongBench-v2 and InfiniteBench usually cut out the middle of the prompt, keeping text by position alone, and never report the cut's **evidence recall**: how often the kept text still holds the evidence. Their scores therefore measure the cut as well as the model. We measured how much middle truncation loses against a full-context reference, and how much of that loss **query-aware truncation** recovers at the same token budget by ranking chunks against the question and keeping the best ones in their original order.

![[query-aware-truncation-kept-text.png]]
*The text that three policies keep from the six documents of one AA-LCR question at a 64K window, to scale (gray is dropped). Middle truncation loses documents 3 and 4, position runs out of budget before document 6, and the fusion recipe keeps question-relevant text from every document.*

## What I Built
- **Engineered** one shared pipeline in which any two policies at the same window differ only in the source text the model sees: it counts tokens on the fully rendered request with the served model's tokenizer and chat template, keeps the instructions and question whole, and treats chunking, ranking and packing as swappable stages.
- **Implemented** the **fusion recipe**, the configuration behind the primary comparisons: reciprocal-rank fusion of **BM25** and dense (**Qwen3-Embedding-0.6B**) rankings over 1,024-token chunks, plus neighbor expansion, fill packing that spends the leftover budget, and a per-document floor so that every document keeps some text.
- **Designed** controls that rank the same chunks without the question (position, random chunks, and a position recipe with the same steps), and an **oracle** on MRCR v2 that always keeps the passage the model must reproduce.
- **Measured** evidence recall on MRCR v2 by tracking which text each prompt keeps, splitting exact match into a retrieval factor (does the prompt keep the full target turn) and a reading factor (exact match given that it does).
- **Pre-registered** the recipe, **20 primary comparisons** and the ablation in a plan written before any reported run, tested with paired randomization tests, **Holm** correction and 10,000-sample bootstrap intervals clustered by document set.
- **Ran** the same 29 conditions in four configurations (two models, thinking off and on) on AA-LCR, MRCR v2 and LongBench-v2, at windows from **32K to 262K tokens** and on inputs of up to **1.06M tokens**, with **279 unit tests** in the research codebase.
- **Audited** the LLM judge by hand-labeling all 42 disagreements between two graders among 3,100 AA-LCR answers, plus a random sample of agreements: estimated **95.3%** judge accuracy, with no run's score moving more than 2 points.
- **Prototyped**, in the project's first phase, a FAISS semantic answer cache with an LLM equivalence verifier that cut token usage by **49%** on original and paraphrased LongBench-v2 questions.

![[query-aware-truncation-pipeline.png]]
*How selection builds a prompt: chunk each document, rank the chunks and pack them in rank order up to the budget, then render the kept text in its original order with omission markers.*

## Key Results and Impact
Scores at each benchmark's default window with Qwen3.6-35B-A3B, thinking off (accuracy on AA-LCR and LongBench-v2, exact match on MRCR v2):

| Policy | AA-LCR (64K) | MRCR v2 (262K) | LongBench-v2 (64K) |
|---|---:|---:|---:|
| Middle truncation | 40.0% | 38.3% | 40.7% |
| Position (ignores the question) | 46.0% | 38.3% | 42.5% |
| BM25 recipe | 53.0% | 57.5% | 49.8% |
| **Fusion recipe** | **64.0%** | **61.7%** | 47.1% |
| Full context (262K) | 65.0% | — | 46.6% |
| Oracle | — | 61.7% | — |

- Recovered **24 of the 25 points** that middle truncation loses on AA-LCR at 64K, scoring within a point of full context on **42% fewer input tokens**. At 32K the same model scores 21% under middle truncation, **58%** under the recipe and 65% with full context.
- Raised MRCR v2 exact match on the **1.06M-token** conversation from **10% to 63%**, matching the oracle on every conversation. The recipe's gain is significant at every window on AA-LCR and MRCR (**13 of 20** primary comparisons after Holm correction).
- Showed that ranking by the question matters: position and random chunks never significantly beat middle truncation, and the position recipe, with the same steps but no question, recovers 12 points on AA-LCR at 64K against the fusion recipe's 24.
- Explained the shortfall with evidence recall: on MRCR, no prompt that drops part of the target turn gets an exact match, and where the recipe keeps the target, the model reads it as well as the oracle's prompt. The recipe keeps the target complete in **48%** of prompts at 32K and **100%** at 262K, against **9%** and **62%** for middle truncation.
- Confirmed the lead for **DeepSeek-V4-Flash** (284B parameters, 13B active) and with thinking enabled: significant on MRCR at 32K to 128K and on AA-LCR at 32K in all four configurations. LongBench-v2 leaves little to recover, since its texts are worth only 14.5 points over no context, and the gain there was significant at one window at most in any configuration.
- Found that middle truncation hides what thinking adds: on MRCR at 64K, thinking changes middle truncation's score by -1.7 points (Qwen3.6) and 0.0 (DeepSeek) but raises the recipe's by **9.2** and **15.0**.
- Kept the cost small: the recipe adds 1.4 to 3.7 seconds per question, embedding included.

![[query-aware-truncation-results-by-window.png]]
*Score against the share of each prompt that fits the budget, at every window (Qwen3.6, thinking off). The fusion recipe stays close to full context on AA-LCR and to the oracle on MRCR v2, while middle truncation and position fall well below.*

![[query-aware-truncation-models-and-thinking.png]]
*The fusion recipe's lead over middle truncation (markers, with 95% intervals) and what middle truncation loses against full context or the oracle (bars), for both models with thinking off and on.*

## Core Learnings
- A truncated benchmark score mixes the model with its overflow policy, so evaluations that truncate should report the policy, how much of each prompt it keeps and, where the evidence is marked, its evidence recall.
- Thinking helps a model use the evidence its prompt keeps but cannot make up for evidence the cut removed, so comparisons between configurations under middle truncation can mislead.
- The serving stack is a hidden source of variance: one GPU node answered identical prompts differently under greedy decoding and moved scores by up to 6 points, which a rerun rule fixed in advance had to settle.
- Writing the plan before running keeps a large sweep honest: configurations designed after seeing results, such as the BM25 recipe, stay exploratory even when they score higher.

---
*Related:* [[Publications MOC]], [[Portfolio/index|Portfolio]], [[Retrieval-Augmented Generation]], [[LM Benchmarks]], [[Mixture of Experts]], [[Chain-of-Thought Prompting]], [[KV Cache]]
