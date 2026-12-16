---
title: Graph-Based Personal News Recommender
tags:
  - projects
  - recommender-systems
  - graph-neural-networks
  - llm
  - nlp
draft: false
---
> A personal news feed (personal-news) that links articles from 37 RSS feeds into a graph of sources, topics and LLM-extracted entities, then tests whether graph neural networks predict what one reader wants to read better than models that see each article on its own.

## Quick Facts
- **Context:** EM 626 AI and ML for Systems, Fall 2026 course project (Stevens Institute of Technology), solo. Submitted December 13, 2026; final presentation December 14, 2026.
- **Tech Stack:** **Python 3.12** with **uv**, feedparser, trafilatura, **GLM 5.3 Flash via OpenRouter** (entity extraction), OpenRouter **decision models** (topics and persona labels), **sentence-transformers** (ModernBERT embed, 768-d), **PyTorch Geometric** (GCN, TransformerConv), **scikit-learn**, NetworkX, spaCy (comparison), **Streamlit** (feed app and results dashboard), pytest
- **Links:** [GitHub Repo](https://github.com/engindenizdogu/personal-news) | [Project Report (PDF)](https://github.com/engindenizdogu/personal-news/blob/master/report/edogu_EM626%20Project%20Report.pdf) | [Final Presentation (PDF)](https://github.com/engindenizdogu/personal-news/blob/master/docs/Final%20Presentation_edogu.pdf)

## Overview and Problem
Feed readers solve collection, but most of what 37 feeds publish is not worth reading, and filtering by hand does not scale. The project builds a feed that sorts new articles into **More like this**, **Neutral** and **Show less** from the reader's own preferences, with no profile or personal data. The research question: do the links between articles (shared entities, topics, sources and similar text) help predict what the reader wants, compared with models that look at each article alone? Background: [[Graph Neural Networks]].

```mermaid
flowchart LR
    A["37 RSS feeds<br/>1,986 articles"] --> B["Collect and<br/>extract text"]
    B --> C{{"Entities (LLM)<br/>topics (decision model)"}}
    B --> D["Embed<br/>title + text"]
    P["Persona<br/>(written description)"] --> L{{"Persona labels<br/>(decision model)"}}
    B --> L
    C --> G["Graph: items, sources,<br/>topics, entities, similar"]
    D --> G
    G --> M["11 models x 5 seeds<br/>baselines, MLP, GCN,<br/>TransformerConv"]
    L -->|train| M
    R["Reader ratings"] -->|test| M
    M --> F["Feed app<br/>v1 vs. v2"]
    F -.->|new ratings| R
```
*Hexagons are LLM or decision-model calls; the persona labels train the models and only the reader's own ratings test them.*

![[personal-news-feed-app.png]]
*The feed app: new articles ranked by the current model, each card saying why it may be relevant (its topics, a similar article the reader liked, entities in liked articles), with Show less, Neutral and More like this buttons. Ratings train the next model version.*

## What I Built
- **Engineered** a daily, idempotent collector over **37 feeds** (AI labs, engineering blogs, science, world news, history and philosophy), frozen on November 27, 2026 at **1,986 articles**, with polite text extraction (robots.txt, one request per host per second, explicit status per item). Within each source, the oldest 60% of articles train, the next 15% validate and the newest 25% test, so every model is tested on articles newer than any it learned from.
- **Implemented** validated LLM entity extraction (people, organizations, products, places; temperature 0, fixed seed, JSON mode) and topic tagging with a **decision model** that returns probabilities over a frozen list of **29 topics**, so it cannot invent one. Code checks the format, drops any entity not found in the article text, merges aliases and strips page boilerplate; every answer is cached by input hash, at about **$0.0004 per item**.
- **Labeled** training data without hand-rating thousands of articles: a decision model reads a written **persona** of the reader with each article and predicts the rating. Persona labels train the models; the reader rated all **364 test articles** (median 4.7 s each), and only those ratings score them.
- **Built** a heterogeneous graph of **4,013 nodes** (1,439 articles, 37 sources, 29 topics, 2,508 entities shared by two or more articles) and **22,296 edges** (13,351 mentions, 2,644 topic, 1,439 source, 4,862 similar-text links to up to 5 neighbors above cosine 0.75), in one connected component where no article is isolated.
- **Trained** **11 models x 5 seeds** on the same features (768-d text embeddings, source, topics): a source-only guess, logistic regression, random forests and gradient-boosted trees, label propagation, an MLP (the graph networks without the graph), **GCN** and **TransformerConv**, with settings and thresholds chosen on validation and the test set scored once.
- **Delivered** a Streamlit **feed app** that ranks articles collected after the freeze, explains each pick, retrains a new model version from the reader's ratings, and compares versions by interleaving their picks; plus a results dashboard where one command (`run_all.py`) reruns all **16 stages** from cached model answers in about 8 minutes with no API key, ending with **20 of 20 outputs identical** to the shipped ones. Covered by **189 pytest tests**.

![[personal-news-feed-graph.jpg]]
*The final graph: articles colored by the reader's rating, with sources (orange), topics (purple) and entities in five or more articles (gold). Tech and AI sources gather in the lower half; world news, science and the humanities in the upper half.*

## Key Results and Impact
- Answered the research question honestly: against the reader's ratings (chance PR-AUC 0.27), no model beat the persona labels it learned from (**0.60**). The best was a **random forest on text, source and topics (PR-AUC 0.506)**; GCN reached 0.485 and TransformerConv 0.419.
- Showed the graph helps the same network: **GCN beat the MLP (0.485 vs. 0.434)**, and against the persona labels GCN scored highest of all 11 models (PR-AUC 0.822), so the graph models imitate their teacher best but the teacher caps them.
- Measured the ceiling: persona labels agree with the reader on 72% of binary decisions but only at Cohen's kappa **0.29** (0.16 over three classes); the persona over-recommended some sources and missed others.

![[personal-news-results-prauc.png]]
*Test PR-AUC of the 11 models over 5 seeds, against the reader's ratings (blue) and against the persona labels they were trained on (orange).*

- Proved a little personal labeling goes a long way: **v2**, a random forest retrained with 460 of the reader's own ratings (weighted 10x), lifted the share of shown articles the reader liked to **53%, against 26% for v1 and 11% for random picks** in the same round (one reader, interleaved; sign test p = 0.099, so a promising sign rather than a significant result).

![[personal-news-feed-versions.png]]
*Feed app: share of shown articles the reader liked, per round, for v1, v2 and random picks.*

- Validated the LLM entities by hand: on 371 sampled entities, **98.1% precision** (91.6% fully correct). On 20 articles checked for recall, the LLM reached 99.0% precision and 90.1% recall, against **57.8% and 76.6% for spaCy**.
- Opened the graph models up: TransformerConv's last layer gives **39% of its attention to the source**, which is only 7.6% of an article's edges, and its first layer leans on similar articles (38%).

![[personal-news-dashboard.png]]
*The results dashboard's Overview page: the project's numbers and the pipeline from collecting articles to testing the models.*

## Core Learnings
- A model trained on proxy labels is only as good as the proxy: the persona labeler set the ceiling, so measuring its agreement with the real reader first would have shown the limit before training 11 models.
- Graph structure helps a neural network that would otherwise see each article alone (GCN over MLP), but a strong tabular baseline on good text embeddings is hard to beat on a small dataset.
- A small amount of the target signal beats a large amount of proxy signal: a few hundred real ratings doubled the like rate over the persona-trained model.
- Cheap LLMs work for structured extraction when code enforces the contract, and decision models with fixed answer sets remove invented topics and labels altogether.
- Entity graphs from news are long-tailed (in an early 45-article sample, 90% of entities appeared once), so topics, similar-text edges and alias merging matter more than extraction volume.
- Reproducibility is a feature: caching every model answer by input hash makes the whole pipeline rerunnable for free and checkable output by output.
- Leakage control drives the design: features never include ratings, the topic list comes from article text only, and the split follows publish time within each source.

---
*Related:* [[Projects/index|Projects MOC]] | [[Graph Neural Networks]] | [[Random Forest]] | [[Automatic Tag Generation and Clustering with LLMs]]
