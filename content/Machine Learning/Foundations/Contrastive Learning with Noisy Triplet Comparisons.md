---
title: Contrastive Learning with Noisy Triplet Comparisons
tags: [machine-learning, contrastive-learning, metric-learning, pac-learning, learning-theory, auto-captured]
draft: false
---
**Contrastive learning** learns an embedding in which distance reflects task-relevant similarity. Instead of labels, it learns from **comparisons**: "is $x$ closer to $y$ or to $z$?" Which items count as anchor, positive, and negative depends on the task. The classic objective is the triplet loss (see [[Loss Functions]]):

$$\max\{0,\ \mu + d_+^2 - d_-^2\}$$

This note covers learning a **linear** metric from triplet comparisons when some of the answers are wrong, with a PAC guarantee.

## Linear Metric Model

Embed with $f_W(x) = Wx$. For a triplet $u = (x, y, z)$ define the score

$$g_W(u) = \|W(x - z)\|^2 - \|W(x - y)\|^2$$

and predict $\text{sign}(g_W(u))$: positive means $x$ is closer to $y$.

Rotations preserve every ranking, but stretching or shearing can reverse one. Example: $x = (0,0)$, $y = (0,2)$, $z = (1,0)$. With $W = I$ the score is $1 - 4 = -3$ ($x$ closer to $z$). With $W = \text{diag}(3, \tfrac{1}{2})$ it is $9 - 1 = +8$ ($x$ closer to $y$).

## PAC Learning

A learner is **PAC** (probably approximately correct) if $\Pr[\text{err}_D(\hat{h}) \le \varepsilon] \ge 1 - \delta$: $\varepsilon$ bounds future error and $1 - \delta$ is the probability that a training run succeeds. One also wants polynomial sample complexity, polynomial running time, and ideally **proper** learning (the output is itself a metric of the assumed form).

## Noise Models

| Model | Label flip probability |
| --- | --- |
| Noiseless | 0 |
| Random classification noise | A constant $\eta$ |
| Massart | Per-example $\eta(u) \le \eta < \tfrac{1}{2}$, so the true label is always the majority |
| Agnostic | Arbitrary |

Under a constant flip rate, $\text{err}_{\text{noisy}} = \eta + (1 - 2\eta)\, \text{err}_{\text{clean}}$. Example: $\eta = 10\%$ and clean error $5\%$ give noisy error $0.1 + 0.8 \times 0.05 = 14\%$.

## Algorithm Under Massart Noise

Assume a margin $|g_{W^*}(u)| \ge \gamma_c$ and bounded inputs $\|x\| \le \kappa$.

1. **Lift to a linear problem.** Let $G = W^\top W$. Then $g = \langle G, A(u) \rangle$ with $A(u) = (x-z)(x-z)^\top - (x-y)(x-y)^\top$, which is linear in $G$.
2. **Constrain** $G$ to $\{G \succeq 0,\ \operatorname{tr} G \le r^2\}$.
3. **Noise-aware loss:** a LeakyReLU-shaped loss $L_\eta$ with slopes $\eta$ and $1 - \eta$ (convex because $\eta < \tfrac{1}{2}$) applied to $-\tilde{b}\, \langle G, A \rangle$, where $\tilde{b}$ is the noisy label. Normalize by $\max\{|\langle H, A \rangle|,\ \gamma_c / 2\}$ with a fixed reference $H = G_t$.
4. **Optimize** with projected subgradient steps; pick the best iterate on a noisy validation set.
5. **Recover** $\hat{W} = \Sigma^{1/2} V^\top$ from the eigendecomposition of $\hat{G}$.

**Guarantee:** with probability at least $1 - \delta$, noisy error $\le \eta + \varepsilon$, $\|\hat{W}\|_F \le r$, in polynomial time, with $N = \tilde{O}\big(1 / (\bar{\gamma}^2 \varepsilon^2)\big)$ samples where $\bar{\gamma} = \gamma_c / (r^2 \cdot 8\kappa^2)$.

## Related Notes
- [[Loss Functions]]
- [[Building Embedding Models From Scratch]]
- [[Metrics and Model Evaluation]]
