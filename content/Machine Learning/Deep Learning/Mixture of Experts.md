---
title: Mixture of Experts
tags: [deep-learning, mixture-of-experts, moe, scaling, conditional-computation, auto-captured]
draft: false
---
A **mixture-of-experts (MoE)** layer contains many sub-networks ("experts") and a gating network that sends each input to only a few of them. Parameter count grows with the number of experts, while computation per input grows only with the number of experts used. Shazeer et al. (2017, Google Brain) made this practical at scale with the **sparsely-gated MoE**, which underlies GShard, Switch Transformer, and Mixtral.

## The Layer

With $n$ feed-forward experts $E_i$ and gate $G$:

$$
y = \sum_{i=1}^{n} G(x)_i\, E_i(x)
$$

Experts with $G(x)_i = 0$ are not computed. In the paper the layer sits between stacked LSTM layers and is applied to each token separately. Result: more than 1000x the capacity at similar compute.

## Noisy Top-k Gating

$$
\begin{aligned}
H(x)_i &= (x W_g)_i + \mathcal{N}(0, 1) \cdot \text{Softplus}\big((x W_{\text{noise}})_i\big) \\
G(x) &= \text{Softmax}\big(\text{KeepTopK}(H(x), k)\big)
\end{aligned}
$$

- **Top-k** gives sparsity: all but $k$ gate values are set to $-\infty$ before the softmax.
- **Noise** helps load balancing and gives a smooth, differentiable estimate of each expert's load.
- With $k > 1$ the gate is trained by ordinary backpropagation, unlike earlier boolean gates trained with REINFORCE.
- For thousands of experts, a **hierarchical MoE** uses a primary gate over groups of experts and a secondary gate within each group.

## Systems Challenges

- **Shrinking batch:** with batch size $b$, each expert sees only about $kb/n$ examples. Fix: data parallelism for the shared layers and the gate, model parallelism for the experts (one copy of each expert across $d$ devices, so each expert's batch grows by a factor of $d$), and batching across all time steps.
- **Network bandwidth:** use experts with large hidden layers, since the compute-to-communication ratio scales with the hidden size.

## Load Balancing

The gate tends to collapse onto a few experts: favored experts train faster and get chosen even more. Two auxiliary losses (CV = coefficient of variation):

- **Importance loss:** $w \cdot \text{CV}\big(\sum_x G(x)\big)^2$ equalizes total gate weight per expert.
- **Load loss:** $w \cdot \text{CV}\big(\sum_x P(x, i)\big)^2$, where $P(x, i)$ is the probability (from the normal CDF over the noise) that expert $i$ is selected. This equalizes the number of examples per expert.
- Gate weights start at zero so routing begins uniform.

## Results

- **Language modeling (1B words):** 24% lower perplexity at matched compute; a 4B-parameter MoE beat the best LSTM using about 6% of its compute.
- **100B words:** gains continued up to 65,536 experts (68B parameters, 39% lower perplexity) and got worse at 131,072 experts (137B).
- **Translation:** +1.1 to 1.3 BLEU over GNMT; a single multilingual MoE beat multilingual GNMT on 11 of 12 language pairs.
- Experts specialize by syntax and semantics.

*Source: [Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer](https://arxiv.org/abs/1701.06538)*

## Related Notes
- [[Neural Networks]]
- [[RNNs & LSTMs]]
- [[Large Language Models]]
- [[GPU Performance and Kernels]]
