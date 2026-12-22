---
title: Experience
tags: [experience]
draft: false
---
<div class="harbor-cv" data-lens="top">

<p class="harbor-cv-contact"><strong>Engin Deniz Dogu</strong> · New York, NY · <a href="https://www.linkedin.com/in/engindenizdogu/">LinkedIn</a> · <a href="https://github.com/engindenizdogu">GitHub</a></p>

<div class="harbor-lens" role="group" aria-label="Highlight options">
<span>Looking for</span>
<button type="button" data-lens="top" aria-pressed="true">Highlights</button>
<button type="button" data-lens="research" aria-pressed="false">Research</button>
<button type="button" data-lens="ml" aria-pressed="false">ML Engineering</button>
<button type="button" data-lens="data" aria-pressed="false">Data Engineering</button>
<button type="button" class="harbor-heat-switch" role="switch" aria-checked="true">Heatmap</button>
</div>

## Summary

<mark data-heat="top-3 ml-2 data-1">Data scientist with 3 years of experience</mark> in data science and applied machine learning, plus 2 years in enterprise risk consulting. Engineered fraud classification models that contributed to <mark data-heat="top-1 ml-2">\$4M in prevented payments</mark>. <mark data-heat="top-2 research-2 ml-1">M.S. in Machine Learning (December 2026)</mark>. <mark data-heat="research-3">First author of a paper on query-aware truncation</mark> for long LLM inputs, accepted at an AAAI-27 workshop, with research experience in <mark data-heat="research-2 ml-1">long-context evaluation, retrieval, and semantic caching</mark>. Using AI-assisted coding to accelerate prototyping and development.

## Experience

### Data Scientist / ML Engineer

<p class="harbor-cv-meta" data-title-heat="top-3 ml-3 data-1"><span>Anadolu Insurance Company, Istanbul, Turkey</span><span>08/2023 – 08/2025</span></p>

- Enhanced the fraud detection pipeline by <mark data-heat="ml-1">training and tuning classification models</mark> with KNIME and scikit-learn, improving precision while maintaining <mark data-heat="ml-2">3-second end-to-end inference</mark> and contributing to <mark data-heat="top-3 ml-2">\$4M in prevented payments</mark> in FY2025.
- Administered the team’s KNIME Server and set up <mark data-heat="ml-2 data-1">executor Python environments on Kubernetes</mark>, standardizing production workflow deployments and sustaining <mark data-heat="top-1 ml-2 data-2">99.9% uptime for 12 data scientists</mark>.
- Designed KNIME dashboards tracking accuracy, precision, recall, and <mark data-heat="top-2 ml-3">drift across 50+ production models</mark>, replacing reactive, business-unit reported issues with weekly automated reviews and <mark data-heat="ml-1">threshold-based alerts that informed retraining decisions</mark>.

### Data Engineer

<p class="harbor-cv-meta" data-title-heat="top-2 data-3 ml-1"><span>Anadolu Insurance Company, Istanbul, Turkey</span><span>10/2022 – 08/2023</span></p>

- Restored integrity of a 3,000+ record repair shop database (50% missing data) by building an <mark data-heat="data-2">automated Python preprocessing pipeline</mark> with Google Maps API, <mark data-heat="data-1">cutting manual data cleanup time by 30%</mark> and enabling accurate real-time tow truck dispatching.
- Built and optimized <mark data-heat="data-3">production ETL pipelines in IBM InfoSphere DataStage</mark> using <mark data-heat="data-2">SQL and PostgreSQL</mark>, processing <mark data-heat="top-2 data-3">millions of records daily</mark> to feed SAP BusinessObjects analytics dashboards, enabling <mark data-heat="data-1">self-service reporting access for 10+ enterprise departments</mark>.

### Senior Associate IT Consultant

<p class="harbor-cv-meta" data-title-heat="top-1"><span>PricewaterhouseCoopers (PwC), Istanbul, Turkey</span><span>07/2022 – 10/2022</span></p>

- Contributed to a regulatory compliance assessment for an e-marketplace company preparing to launch its own e-wallet service.

### Associate IT Consultant

<p class="harbor-cv-meta" data-title-heat="top-1"><span>PricewaterhouseCoopers (PwC), Istanbul, Turkey</span><span>09/2020 – 07/2022</span></p>

- Advised executive leadership across 7 client engagements in banking, insurance, and e-payment sectors, delivering risk mitigation strategies that <mark data-heat="top-1">reduced audit findings by an estimated 40%</mark> on repeat engagements and helped clients pass subsequent audits.
- Performed SOX ITGC assessments across access management, change management, and data center/backup controls using the COBIT framework, delivering actionable remediation roadmaps for identified deficiencies.
- Identified and mitigated approximately 20 critical compliance risks through governance assessments and architecture reviews against ISO 27001 standards, safeguarding organizations from regulatory penalties, operational vulnerabilities, and reputational exposure.

## Education

### Stevens Institute of Technology

<p class="harbor-cv-meta"><span>Hoboken, NJ</span><span>12/2026</span></p>

- <mark data-heat="top-2 research-2 ml-1">Master of Science in Machine Learning</mark> (<mark data-heat="top-1 research-2">GPA: 4.0/4.0</mark>)
- <mark data-heat="research-1">Mentored 45+ students</mark> in Mathematical Foundations of Machine Learning as a graduate course assistant

### Koc University

<p class="harbor-cv-meta"><span>Istanbul, Turkey</span><span>06/2020</span></p>

- <mark data-heat="top-1 ml-1 data-1">Bachelor of Science in Computer Engineering</mark> & Bachelor of Arts in Economics

## Publications

### Query-Aware Truncation and Evidence Recall for Long Inputs

<p class="harbor-cv-meta"><span><a href="https://arxiv.org/abs/2612.27807">arXiv:2612.27807</a> · <a href="https://github.com/engindenizdogu/query-aware-truncation">Code and results</a> · <a href="./publications/query-aware-truncation-and-evidence-recall-for-long-inputs">Project page</a></span><span>12/2026</span></p>

- **E. D. Dogu**, A. Vatsa, and W. Eiers, <mark data-heat="top-2 research-3">accepted at the AAAI-27 Workshop on New Frontiers in Information Retrieval</mark> (FrontierIR), non-archival.
- Showed that the middle truncation used by long-context benchmarks measures the cut as well as the model, and that query-aware truncation (keeping the chunks that best match the question, in source order) recovers most of its loss at the same token budget: on AA-LCR at a 64K window it <mark data-heat="research-3">scored 64% against 40%</mark>, within a point of full context on <mark data-heat="research-2 ml-1">42% fewer input tokens</mark>, and on a 1.06M-token MRCR v2 conversation 63% against 10%.
- Built one pipeline in which overflow policies differ only in the text the model sees, with BM25, dense (Qwen3-Embedding, FAISS) and fused rankings, question-blind controls and an oracle, and ran <mark data-heat="research-1">29 conditions per configuration</mark> on AA-LCR, MRCR v2 and LongBench-v2 at 32K to 262K windows with Qwen3.6-35B-A3B and DeepSeek-V4-Flash, thinking off and on, <mark data-heat="ml-3 research-1">served with vLLM on Slurm GPU clusters</mark>.
- <mark data-heat="research-2">Introduced evidence recall</mark>, the share of prompts that keep the evidence, and showed on MRCR v2 that the method falls short of the oracle only when it drops the evidence; middle truncation also hid the gain from thinking (0 to -2 points, against +9 and +15 under the method).
- <mark data-heat="research-2">Pre-registered 20 primary comparisons</mark> with paired randomization tests and Holm correction (13 significant), <mark data-heat="research-1">hand-audited the LLM judge</mark> (95% estimated accuracy), and covered the research code with <mark data-heat="ml-1">279 unit tests</mark>.

### Joulin: Blockchain-based P2P Energy Trading Using Smart Contracts

<p class="harbor-cv-meta"><span><a href="https://ieeexplore.ieee.org/document/9219696">IEEE Xplore</a> · DOI: <a href="https://doi.org/10.1109/ISCC50000.2020.9219696">10.1109/ISCC50000.2020.9219696</a></span><span>07/2020</span></p>

- B. Perk, C. Bayraktaroğlu, **E. D. Doğu**, F. S. Ali, and Ö. Ökasap, <mark data-heat="top-1 research-2">2020 IEEE Symposium on Computers and Communications (ISCC)</mark>, Rennes, France, pp. 1–6.
- Proposed, designed, and analyzed Joulin, a peer-to-peer energy marketplace built on smart contracts where peers produce, buy, and sell energy without a trusted third party; built a proof-of-concept on the Ethereum blockchain.
- Demonstrated usability, flexibility, and resiliency with low Ethereum gas costs and quick response times, and tested the smart contracts with security tools to confirm they resist outside manipulation.

## Projects

### Graph-Based Personal News Recommender

<p class="harbor-cv-meta"><span>EM626 AI &amp; ML for Systems Project · <a href="https://github.com/engindenizdogu/personal-news">GitHub</a> · <a href="https://github.com/engindenizdogu/personal-news/blob/master/report/edogu_EM626%20Project%20Report.pdf">Report</a></span><span>10/2026 – 12/2026</span></p>

- Built a personal news feed that links 1,986 articles from 37 RSS feeds into a <mark data-heat="data-1">heterogeneous graph (4,013 nodes, 22,296 edges)</mark> of sources, 29 topics, LLM-extracted entities and similar-text links, and <mark data-heat="research-2 ml-1">compared 11 models over 5 seeds</mark>, from tree baselines to an MLP, GCN and TransformerConv (PyTorch Geometric), on a time-based split.
- Implemented <mark data-heat="ml-2">validated LLM entity extraction</mark> (GLM 5.3 Flash via OpenRouter) and decision-model topic tagging with schema checks, mention-in-text checks and an input-hash cache at about \$0.0004 per item; hand-checked entities reached <mark data-heat="research-1 ml-1">98% precision and 90% recall</mark>, against 58% and 77% for spaCy.
- Trained on persona labels from a decision model and <mark data-heat="research-1">tested on 364 of my own ratings</mark>: the best model, a random forest on text, source and topics, reached PR-AUC 0.506 (chance 0.27), and GCN beat the same network without the graph (0.485 vs. 0.434), while persona agreement (kappa 0.29) capped every model.
- Delivered a Streamlit feed app that explains each pick and retrains on new ratings: v2, retrained with 460 of my ratings, <mark data-heat="top-1 ml-2">raised the share of shown articles I liked to 53% against 26% for v1</mark> and 11% for random picks; a one-command rerun reproduces all 20 outputs identically from cached answers, with <mark data-heat="ml-1">189 pytest tests</mark>.

### NY Harbor Vessel Traffic Analytics

<p class="harbor-cv-meta"><span>vessel-watch, AAI627 Big Data Analytics Project · <a href="https://github.com/engindenizdogu/vessel-watch">GitHub</a> · <a href="https://vessel-watch.northcentralus.cloudapp.azure.com">Live App</a></span><span>10/2026 – 12/2026</span></p>

- <mark data-heat="top-1 ml-2 data-2">Built and deployed a big data app</mark> that tracks New York Harbor ship traffic from AIS position reports, with <mark data-heat="data-3 ml-1">Apache Spark 3.5 (batch and Structured Streaming), Apache Kafka</mark> (KRaft, Docker), Parquet, DuckDB, and a Streamlit dashboard, run as <mark data-heat="ml-1 data-1">four self-restarting services</mark> on one 2 vCPU, 4 GB Azure VM behind HTTPS.
- Engineered a <mark data-heat="data-2">resumable NOAA ingestion pipeline</mark> that cleaned 417 days (about 400 GB of CSV) into <mark data-heat="top-2 data-3">112M reports from 8,854 vessels</mark> with only 1.4 GB of raw data on disk at once; one cleaning module serves batch and streaming, and replaying archived days through Kafka <mark data-heat="data-1">reproduced 1,405 of 1,407 batch signal gaps</mark>.
- Forecast day-ahead cargo ship and tanker arrivals per 3-hour bin with a Poisson random forest and NOAA tide inputs: MAE of 0.96 ships, 3% below the time-of-day baseline and near the noise floor, beating it in <mark data-heat="research-1 ml-1">6 of 7 rolling-origin blocks and on unseen live weeks</mark>, with calibrated 80% ranges (94% coverage).
- Designed explainable signal-gap and off-route detectors with learned shutdown spots and shipping lanes; on planted anomalies they <mark data-heat="research-1 ml-1">caught 95% of 30-minute silences and 78% of 2 km detours</mark>, against 0-4% for an isolation forest at the same alert budget; covered by 143 pytest tests.

### Automatic Tag Generation and Clustering with LLMs

<p class="harbor-cv-meta"><span>CS584 NLP Project · <a href="https://github.com/engindenizdogu/octo-knowledge-graph/tree/main">GitHub</a> · <a href="https://github.com/engindenizdogu/octo-knowledge-graph/blob/main/docs/report/CS584_Project_Report.pdf">Report</a></span><span>01/2026 – 05/2026</span></p>

- Built a GenAI pipeline combining <mark data-heat="ml-1">LLM tag generation (OpenAI API)</mark>, Sentence-Transformers, KeyBERT, TextRank, NLTK, and NetworkX to extract, cluster, and link topics from unstructured documents. Achieved <mark data-heat="ml-1">0.97 weighted topic coherence</mark> on a 0-1 scale.
- Engineered an in-memory semantic knowledge graph (Python 3.13, sentence-transformers mpnet, NumPy) that turns local documents into topic-aware search, with LLM-backed tag extraction and statistical fallbacks (KeyBERT, TextRank).
- Designed a cosine-matching algorithm with configurable k and similarity threshold that links documents to topic centroids, then exported interactive PyVis HTML graphs and structured experiment logs for visualization and debugging.
- <mark data-heat="research-1">Evaluated extractors and thresholds</mark>: LLM tags at k=3, threshold 0.7 reached the best coherence (0.97), TextRank at k=5 or 7, threshold 0.3 reached full connectivity (largest-component ratio 1.00), and topic counts ranged from 32 to 475, exposing a clear granularity trade-off.

### BirdCLEF 2026 Competition

<p class="harbor-cv-meta"><span>With Gabriel Reynoso Romero · <a href="https://www.kaggle.com/code/engindenizdou/birdclef-2026-competition">Kaggle Notebook</a></span><span>06/2026</span></p>

- Built a <mark data-heat="ml-2 research-1">bioacoustics knowledge distillation pipeline</mark> with TensorFlow and Keras, converting audio signals into 2D Mel Spectrograms to train an EfficientNet Convolutional Neural Network (CNN) vision model on embeddings from Google's Perch v2 teacher model.
- Architected a multi-task EfficientNetB0 student with a shared backbone and two heads: a distillation head that mimics Perch v2 embeddings (1536 dimensions, mean squared error) and a classification head over 234 species trained on human-annotated soundscapes (binary cross-entropy), to identify overlapping bird calls in noisy Pantanal field recordings.
- Reached a leaderboard score of about 0.60 (best 0.603) after only 3 training epochs under Google Colab compute limits, with dual supervision acting as a regularizer against the teacher's biases.
- Documented the full pipeline in a commented, public starter notebook: 5-second windows at 32 kHz, 128-band mel spectrograms, Perch v2 embedding extraction, training on mixed clean and field-recording data, and Kaggle inference.

## Skills & Certifications

- **Data Science:** <mark data-heat="top-2 ml-2 data-2 research-1">Python</mark>, Jupyter, Pandas, NumPy, <mark data-heat="top-1 ml-2">scikit-learn, XGBoost</mark>, Random Forest, Optuna, Anomaly Detection, Time-Series Forecasting (Poisson count models, rolling-origin backtesting), Survival Analysis (Kaplan-Meier), <mark data-heat="ml-1">Recommender Systems</mark>, Geospatial Analytics (AIS vessel tracking), Data Visualization (Matplotlib, Altair, pydeck)
- **Deep Learning:** <mark data-heat="top-1 ml-2 research-2">PyTorch</mark>, <mark data-heat="ml-1">TensorFlow/Keras</mark>, CNNs, LSTMs/Seq2Seq, Autoencoders, Knowledge Distillation, <mark data-heat="research-1">Graph Neural Networks</mark> (PyTorch Geometric), Computer Vision (OpenCV)
- **AI & LLMs:** LLMs, <mark data-heat="ml-2 research-1">vLLM</mark> (multi-GPU serving of open-weight MoE models), <mark data-heat="ml-1 research-1">Hugging Face Transformers</mark>, <mark data-heat="top-1 ml-2">RAG and Embeddings</mark> (FAISS, sentence-transformers), <mark data-heat="research-2">Information Retrieval</mark> (BM25, hybrid search, rank fusion), LLM Information Extraction and NER (spaCy), LLM Data Labeling (weak supervision), Semantic Caching, <mark data-heat="top-1 ml-1">LLM Agents and Tool Use</mark>, OpenAI Agents SDK, Agentic Coding (Claude Code, Codex), MCP, Vector Search, Structured Output Validation, Prompt Engineering, OpenAI/Claude/OpenRouter APIs
- **Research Methods:** <mark data-heat="research-2">Experimental Design</mark> (pre-registered comparisons, interleaved A/B tests), <mark data-heat="research-2">Statistical Hypothesis Testing</mark> (bootstrap, permutation tests, Holm correction), <mark data-heat="research-2 ml-1">LLM Evaluation</mark> (long-context benchmarks, LLM-as-judge), <mark data-heat="research-1">Scientific Writing</mark> (LaTeX)
- **Data Engineering:** <mark data-heat="top-2 data-2 ml-1">SQL, PostgreSQL</mark>, <mark data-heat="data-2">ETL</mark>, <mark data-heat="top-1 data-2">PySpark, Spark Structured Streaming</mark> (stateful, event-time), <mark data-heat="data-2">Apache Kafka</mark>, <mark data-heat="data-1">DuckDB, Parquet</mark>, Web Data Collection (RSS, trafilatura), <mark data-heat="data-1">IBM DataStage</mark>, SAP BusinessObjects, Knowledge Graphs (NetworkX)
- **MLOps & Engineering:** <mark data-heat="data-1 ml-1">Azure (VMs)</mark>, Linux (Ubuntu, systemd), Caddy, <mark data-heat="top-1 ml-2 data-2">Docker, Kubernetes</mark>, <mark data-heat="ml-2">MLflow</mark>, KNIME, <mark data-heat="research-1 ml-1">Slurm GPU Clusters</mark>, Git, pytest, uv, <mark data-heat="ml-1">FastAPI</mark>, Streamlit, Reproducible Pipelines (input-hash caching)
- **Certifications:** <mark data-heat="top-1 ml-1 data-1">AWS Cloud Practitioner</mark>, AWS Partner Accreditation (Technical), <mark data-heat="data-1">Azure Data Fundamentals</mark>, ISO 27001 Lead Auditor

</div>
