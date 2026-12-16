---
title: Retrieval-Augmented Generation
tags: [nlp, llms, rag, graphrag, retrieval, knowledge-graphs, auto-captured]
draft: false
---
**Retrieval-augmented generation (RAG)** lets a language model look things up before it answers. Instead of relying only on what is stored in its weights, the system **retrieves** relevant passages from an external collection at inference time and gives them to the model as context. This makes answers easier to trace to a source and lets the knowledge base be updated without retraining the model ([[Large Language Models]]).

## The Original RAG Paper

Lewis et al. (2020) combined two memories:

| Component | Role |
| --------- | ---- |
| **Generator** (parametric memory) | A pretrained sequence-to-sequence model that writes the answer |
| **Retriever** (non-parametric memory) | A neural retriever over a dense vector index of Wikipedia |

The paper compared conditioning on the **same** retrieved passages for the whole output against using **different** passages for each generated token. It reported state-of-the-art results on open-domain question answering and more specific, diverse and factual generation than models using only parametric memory.

### Components in detail

- **Parametric memory** is the weights of a BART-large generator. **Non-parametric memory** is a dense index of about 21M 100-word Wikipedia passages (December 2018 dump) stored in FAISS with HNSW search. "Non-parametric" describes *where* the knowledge lives (explicit stored text), not whether a component is trained.
- **Retriever:** Dense Passage Retrieval (DPR), a BERT-base bi-encoder already trained with supervision on Natural Questions and TriviaQA. It scores passages with $p(z \mid x) \propto \exp\big(d(z)^\top q(x)\big)$ and keeps the top $K$.
- **What gets trained:** only the query encoder $q$ and the generator. The document encoder $d$ and the index stay frozen, because changing $d$ would force re-encoding all 21M passages.

### Training without retrieval labels

There is no supervision telling the retriever which passage is right. The retrieved document $z$ is treated as a **latent variable** and the model minimizes the negative marginal log-likelihood

$$-\log \sum_{z \in \text{top-}K} p(z \mid x)\, p(y \mid x, z)$$

Passages that make the target answer likely get their retrieval probability pushed up. Only the top-$K$ passages receive gradient; the maximum inner product search itself is not differentiable.

### RAG-Sequence vs. RAG-Token

| | RAG-Sequence | RAG-Token |
| --- | --- | --- |
| Marginalization | Once per output: $p(y \mid x) \approx \sum_z p(z \mid x)\, p(y \mid x, z)$ | Per token; each token can draw on a different passage |
| Decoding | One beam search per passage, pool candidates, score each candidate under every passage, output the best marginal | Standard beam search |
| Strength | Short factual answers | Outputs that mix facts from several passages (e.g. Jeopardy question generation) |

In RAG-Sequence the generator always sees the input plus **one** passage at a time; there is no fusion pass. *Thorough decoding* runs extra forward passes to score candidates that did not appear in a passage's beam; *Fast decoding* treats those scores as roughly zero. Fusion-in-Decoder (Izacard and Grave) later fed all passages into the decoder jointly.

### Findings

- State of the art on open-domain QA without an extractive reader or re-ranker, with about 626M trainable parameters, far ahead of a closed-book T5-large.
- **Index hot-swap:** replacing the 2018 Wikipedia index with a 2016 one changed answers about world leaders without retraining. Accuracy on mismatched index years fell to 4-12%. This works only inside the trained domain: the new index must be encoded with the same frozen document encoder and look like the training text. The paper did not test an unrelated domain, so hot-swapping is not domain adaptation.
- BM25 beat dense retrieval on the entity-centric FEVER fact-verification task.
- **Failure modes:** *retrieval collapse* on story generation (the retriever returns the same passages for every input and the generator learns to ignore them); a "null document" mechanism was tried and dropped.
- **Future work named by the authors:** pre-train retriever and generator jointly from scratch with a self-supervised objective, instead of joining a separately pre-trained BART and a supervised DPR only at fine-tuning. The obstacle is re-indexing cost whenever the document encoder changes. REALM did retrieval-augmented pre-training for masked LMs; Atlas (2022) did it for a sequence-to-sequence generator.

*Sources: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401); [Dense Passage Retrieval for Open-Domain Question Answering](https://arxiv.org/abs/2004.04906)*. Related: [[ReAct]] (retrieval through explicit tool calls instead of a learned retriever).

## Baseline RAG Pipeline

```mermaid
flowchart LR
    A[Documents] --> B[Split into chunks]
    B --> C[Embed each chunk]
    C --> D[(Vector index)]
    Q[Question] --> E[Embed question]
    E --> F["Retrieve top-k similar chunks"]
    D --> F
    F --> G["Put chunks and question in the prompt"]
    G --> H[LLM generates the answer]
```

1. **Chunk** the documents.
2. **Embed** each chunk into a vector ([[Word Vectors]] explains the idea of embeddings).
3. **Store** the vectors in an index.
4. At question time, **embed** the question and **retrieve** the $k$ most similar chunks.
5. Put them in the prompt and **generate**.

**Weakness:** it works well for questions that point at specific passages but struggles with **global questions** about a whole collection ("What are the main themes across these documents?") and with **connecting facts** spread over many documents, because similar-looking chunks are not the same as relevant evidence.

## GraphRAG

GraphRAG (Edge et al., Microsoft, 2024, "From Local to Global") adds structure. An LLM builds a **graph index** in two stages:

1. Extract an **entity knowledge graph** from the documents.
2. Pre-generate **summaries for communities** of closely related entities.

At query time each community summary produces a **partial answer**, and the partial answers are summarized into the final response. It targets global sensemaking questions over private text collections (the paper uses corpora of about one million tokens) and reports substantial gains over conventional RAG in the comprehensiveness and diversity of answers.

```mermaid
flowchart LR
    A[Corpus] --> B["TextUnits (chunks)"]
    B --> C["Extract entities, relationships and claims"]
    C --> D[Knowledge graph]
    D --> E["Hierarchical clustering (Leiden)"]
    E --> F["Community summaries, built bottom-up"]
    Q[Question] --> G{Search mode}
    F --> G
    D --> G
    G --> H[Answer]
```

### Implementation details (Microsoft's open-source GraphRAG)

| Stage | What happens |
| ----- | ------------ |
| TextUnits | The corpus is sliced into analyzable chunks that give fine-grained references |
| Extraction | Entities, relationships and key claims are extracted from each TextUnit |
| Clustering | The graph is clustered hierarchically with the **Leiden** community-detection algorithm |
| Community reports | Summaries are generated for each community and its parts, bottom-up |

| Query mode | Best for |
| ---------- | -------- |
| **Global Search** | Holistic questions about the corpus, answered from community summaries |
| **Local Search** | Specific entities, fanning out to their neighbours and related concepts |
| **DRIFT Search** | Local search enriched with community information |
| **Basic Search** | Plain top-k vector search, which is baseline RAG, for queries it suits |

## Baseline RAG vs. GraphRAG

| | Baseline RAG | GraphRAG |
| --- | ------------ | -------- |
| Index | Vector index of chunks | Knowledge graph plus community summaries |
| Good at | Questions answered by a few specific passages | Corpus-wide themes and linking scattered facts |
| Indexing work | Embed the chunks | LLM extraction and summarization over the whole corpus (more work, which I expect to cost more) |
| Evidence | Retrieved chunks | Entities, relationships and summaries |

The GraphRAG documentation describes the benefit for global questions but gives no cost figures or benchmarks, so the claims of large gains are the authors' and are not independently checked here. The extra indexing cost is my inference from the pipeline, since every chunk needs LLM calls.

## Links to Graph Methods

The graph machinery in GraphRAG is ordinary network analysis: **communities**, neighbourhoods and the importance of nodes over an entity graph ([[Centrality Measures]], [[Graph Neural Networks]]). A related idea in agent systems is the context graph ([[Context Graphs]]).

*Sources: [Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020)](https://arxiv.org/abs/2005.11401); [Edge et al., From Local to Global: A Graph RAG Approach to Query-Focused Summarization (2024)](https://arxiv.org/abs/2404.16130); [Microsoft GraphRAG documentation](https://microsoft.github.io/graphrag/), which I read for the pipeline stages and query modes. The baseline pipeline is standard background.*

---
*Related:* [[Natural Language Processing MOC]], [[Large Language Models]], [[Context Graphs]], [[Word Vectors]]
