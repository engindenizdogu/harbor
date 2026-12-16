---
title: Machine Learning MOC
tags: [machine-learning, moc, dashboard]
draft: false
---
Welcome to the Machine Learning Map of Contents. This dashboard organizes notes logically to provide structured learning paths and rapid discovery.

## Foundations
Core vocabulary, problem types, and evaluation, located in the `Foundations/` directory.
- [[Glossary]] - Foundational machine learning definitions (Bias, Variance, etc.).
- [[Machine Learning Domains]] - Breakdown of ML problem types (Classification, Regression, Unsupervised).
- [[Metrics and Model Evaluation]] - Guide on evaluating models, bias/variance tradeoff, and regularization.
- [[Intersection over Union]] - Overlap metric for segmentation and detection: IoU vs. pixel accuracy, Dice, mean IoU, and a worked confusion matrix.
- [[ROC and AUC Curves]] - Threshold sweeps, AUC meaning, ROC vs. precision-recall under class imbalance, and choosing thresholds.
- [[Probability Calibration]] - Reliability diagrams, Brier score, Platt and isotonic calibration, and why AUC does not imply good probabilities.
- [[Clustering Evaluation Metrics]] - Purity, Rand Index, Adjusted Rand Index, NMI, and silhouette for judging clusters.
- [[Loss Functions]] - How models measure error: MSE, cross-entropy, and other losses such as focal, Dice, triplet, InfoNCE, CTC, and GAN losses.
- [[Contrastive Learning with Noisy Triplet Comparisons]] - Learning a linear metric from triplet comparisons, PAC learning, noise models, and a Massart-noise algorithm.
- [[Regularization]] - L1/L2/Elastic Net, why lasso gives sparsity, coefficient paths, tuning, and regularization in logistic regression and beyond.
- [[Exploratory Data Analysis]] - The crucial first step of inspecting and understanding your data.
- [[Feature Selection Methods]] - Why select features; filter, wrapper, and embedded methods; evaluating selections (stability); scaling to big data with Spark.
- [[Feature Importance Methods]] - Coefficients, impurity, permutation importance, and SHAP, with when each misleads.
- [[Scaling Techniques]] - Methods for normalization and when to use them.
- [[AI Open-Ended Questions]] - Open-ended concept and application questions on Transformers, pre-training, reinforcement learning, and learning from human feedback.
- [[AI Alignment Problems]] - Reward hacking, Goodhart's Law, the myth of the singular human, and capability vs. alignment.

## Math for Machine Learning
Mathematical foundations, located in the `Math/` directory.
- [[0. Glossary (ML Math)]]
- [[1. Probability]]
- [[2. Linear Algebra]]
- [[3. Calculus]]
- [[4. Bayesian Decision Theory]]
- [[5. Determinants]]
- [[6. Fourier Transform]]
- [[7. Chaos Theory]]
- [[8. Law of Large Numbers]]
- [[9. Vector Calculus]]
- [[10. Vector Norms]]

## Classical ML
Deep dives into specific algorithms, located in the `Classical ML/` directory.

### Linear & Parametric Models
- [[Linear Classifiers]] - Hyperplanes and decision boundaries.
- [[Linear Regression]]
- [[Logistic Regression]]
- [[Polynomial Regression]]
- [[Least-Square Classification]]
- [[Fisher's Linear Discriminant]]
- [[Rosenblatt's Perceptron]]
- [[Gradient Descent]]

### Tree-Based & Ensemble Methods
- [[Decision Trees]] - Gini splits, pruning, and a worked Iris example with tree visualization.
- [[Random Forest]]
- [[Bagging]]
- [[Boosting]]

### Support Vector Machines & Non-Parametric
- [[Support Vector Machines]]
- [[k-Nearest Neighbors]]

### Bayesian Methods
- [[Bayesian Decision Methods]]
- [[Bayesian Networks]]

### Unsupervised Learning (Clustering & PCA)
- [[k-Means]] - Centroid-based clustering, with a worked Iris example and evaluation.
- [[Hierarchical Clustering]]
- [[Locally Adaptive Clustering (LAC)]]
- [[Mixtures of Gaussians]]
- [[Principal Component Analysis (PCA)]]
- [[Singular Value Decomposition]]
- [[Self-organizing Map]]

## Deep Learning
Neural network fundamentals and architectures, located in the `Deep Learning/` directory. Sequence models and Transformers live under [[Natural Language Processing MOC]]; VAEs and GANs under [[Generative AI MOC]].
- [[Neural Networks]] - MLP architecture, backpropagation, and training challenges.
- [[Activation Functions]] - Non-linearities and when to use them.
- [[Batch Normalization]] - Stable gradients and faster convergence.
- [[Convolutional Neural Networks]] - Forward pass, backpropagation through convolutional and pooling layers.
- [[History of Image Classification]] - From hand-crafted features to deep CNNs and Transformers, with ImageNet challenge results by year.
- [[LeNet-5]] - The classic small CNN: original and modern layouts, shape and parameter trace, and a CIFAR-10 data-size experiment.
- [[AlexNet]] - The 2012 ImageNet winner: architecture, ReLU, GPUs, dropout, augmentation, and training recipe.
- [[R-CNN Family]] - Detection before YOLO: sliding windows, Viola-Jones, HOG and DPM, then R-CNN, SPPnet, Fast and Faster R-CNN, and Mask R-CNN.
- [[Object Detection]] - Boxes, anchors, two-stage vs. one-stage vs. Transformer detectors, label assignment, NMS, and mAP.
- [[YOLO]] - One-pass real-time detection: the grid formulation and loss, versions from v1 to YOLO26, and practical use.
- [[Fully Convolutional Networks]] - Networks with no fully connected layers: why any input size works, stride and channel caveats, and batching variable image sizes.
- [[Semantic Segmentation]] - Per-pixel classification: FCN, encoder-decoders, dilated convolution and DeepLab, Transformers, training, mIoU, and datasets.
- [[U-Net]] - The encoder-decoder with skip connections: architecture, design choices, variants, and a worked foreground-segmentation example.
- [[Autoencoders]] - Bottleneck architectures, reconstruction loss, and latent spaces.
- [[Mixture of Experts]] - Sparsely-gated MoE: noisy top-k gating, load-balancing losses, systems tricks, and scaling results.
- [[Graph Neural Networks]] - Message passing over graphs: GCN, GraphSAGE, GAT, and tasks such as node classification and link prediction. Related: [[Centrality Measures]].
- [[GPU Performance and Kernels]] - What a GPU kernel is, compute vs. memory-bandwidth vs. overhead bottlenecks, arithmetic intensity, and operator fusion. Related: [[KV Cache]].
- [[Keras vs. PyTorch vs. TensorFlow]] - Framework comparison.
- [[Keras Data Generators]] - Memory-efficient on-the-fly data generation with `keras.utils.Sequence`.

## Reinforcement Learning
Detailed domain dashboard: [[Reinforcement Learning MOC]]
- [[Reinforcement Learning]] - The agent-environment interaction loop.
- [[Markov Decision Processes]] - Mathematical framework (States, Actions, Transitions).
- [[Q-Learning]] - Off-policy value-based learning.
- [[Deep Reinforcement Learning]] - Scaling RL with Neural Networks.
- [[Dynamic Programming]] - The foundational framework for solving MDPs.

## Applications
Located in the `Applications/` directory.
- [[Recommendation Systems]]
- [[Learning To Rank]] - Pointwise/pairwise/listwise ranking, LambdaMART, libraries (LightGBM, XGBoost), benchmark datasets, and input format.
- [[Anti-Bot Machine Learning]] - How ML is used to detect and mitigate automated agents.

## Related Domains
- [[Natural Language Processing MOC]] - Language modeling, embeddings, Transformers, and LLMs.
- [[Computer Vision MOC]] - Template matching, filtering, and resolution changes.
- [[Generative AI MOC]] - Image generation, VAEs, and GANs.
- [[Agents MOC]] - Agent memory, benchmarks, and conversational agents.

---
## To Research / Inbox
*(Drop new concepts or terms you want to research here as unlinked wiki-links, e.g., `[[Transformers]]`)*
