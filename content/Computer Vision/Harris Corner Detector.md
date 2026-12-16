---
title: Harris Corner Detector
tags: [computer-vision, feature-detection, corners, auto-captured]
draft: false
---
A **corner** is a point where the image changes strongly in **every** direction. Corners are good landmarks: they can be located precisely and found again in another view of the same scene, which makes them the first step of image matching, tracking and 3D reconstruction. The **Harris detector** (Harris and Stephens, 1988) finds them from image gradients.

## Intuition: Shift a Small Window

Slide a small window by $(u, v)$ and measure how much its contents change:

| Region | What happens when the window shifts | Verdict |
| ------ | ------------------------------------ | ------- |
| **Flat** | No change in any direction | Not distinctive |
| **Edge** | No change along the edge, large change across it | Ambiguous along the edge |
| **Corner** | Large change in every direction | Distinctive |

Formally, the change for a shift $(u, v)$ is a weighted sum of squared differences over the window $w$ (usually a Gaussian):

$$E(u, v) = \sum_{x, y} w(x, y)\,\big[I(x + u, y + v) - I(x, y)\big]^2$$

Evaluating this for every shift at every pixel would be expensive.

## The Structure Tensor

A first-order Taylor expansion, $I(x + u, y + v) \approx I + I_x u + I_y v$, turns $E$ into a quadratic form, $E(u, v) \approx [u\ v]\, M\, [u\ v]^T$, where $M$ is the **structure tensor** (second-moment matrix), built from the image derivatives $I_x, I_y$ ([[Image Gradients and the Sobel Operator]]) and summed over the same window $w$:

$$M = \sum_{(x, y) \in \text{window}} w(x, y) \begin{pmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{pmatrix}$$

One $2 \times 2$ matrix per pixel summarizes the response to **all** small shifts at once. Like any first-order approximation, it is valid only for small shifts.

The products $I_x^2$, $I_y^2$, $I_x I_y$ are **products of first derivatives**, not second derivatives. The eigenvalues $\lambda_1 \ge \lambda_2$ of $M$ tell the regions apart:

| $\lambda_1$ | $\lambda_2$ | Region |
| ----------- | ----------- | ------ |
| small | small | Flat |
| large | small | Edge: the image changes across it, not along it |
| large | large | **Corner** |

For example, a vertical edge has large $I_x$ and zero $I_y$, so $M \approx \begin{pmatrix} \text{big} & 0 \\ 0 & 0 \end{pmatrix}$.

### Why the window is essential

At a single pixel the matrix $\begin{pmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{pmatrix}$ always has determinant $I_x^2 I_y^2 - (I_x I_y)^2 = 0$: one gradient has one direction, so one eigenvalue is zero and every pixel looks like an edge. A corner only appears when the window **gathers gradients pointing in different directions**. This makes $w$ a real weighted kernel (a convolution applied to each product image), unlike the unweighted comparison windows of non-maximum suppression or the hysteresis step of the [[Canny Edge Detector]].

## The Response Function

Computing eigenvalues per pixel is costly, so Harris uses a score that needs only the determinant and trace:

$$R = \det(M) - k\,\operatorname{trace}(M)^2 = \lambda_1 \lambda_2 - k\,(\lambda_1 + \lambda_2)^2$$

with $\det(M) = I_{xx} I_{yy} - I_{xy}^2$ built from the window sums, and $k \approx 0.04$ to $0.06$.

- $R$ **large and positive:** corner.
- $R$ **negative:** edge (one eigenvalue dominates).
- $|R|$ **small:** flat region.

## Algorithm

```mermaid
flowchart LR
    A[Gray image] --> B["Gradients Ix, Iy (Sobel)"]
    B --> C["Products Ix², Iy², IxIy"]
    C --> D["Sum over a window to get M"]
    D --> E["Response R = det M - k trace² M"]
    E --> F[Threshold]
    F --> G["Non-maximum suppression (3x3)"]
    G --> H[Corner list]
```

1. Compute $I_x$ and $I_y$ with Sobel or a derivative of Gaussian.
2. Form $I_x^2$, $I_y^2$ and $I_x I_y$ at every pixel.
3. Sum each over a window (for example a $5 \times 5$ box) or smooth it with a Gaussian to get the entries of $M$.
4. Compute $R$ at every pixel.
5. **Threshold** $R$, then apply **non-maximum suppression** in a $3 \times 3$ or larger window so each corner is one pixel instead of a blob ([[Non-Maximum Suppression]]).

### Worked example

A $7 \times 7$ image is 0 except for a bright square (value 10) whose top-left corner is at (r3, c3). Central differences $I(c{+}1) - I(c{-}1)$ with replicated borders give $I_x = 10$ in rows r3 to r6, columns c2 and c3, and $I_y = 10$ in rows r2 and r3, columns c3 to c6. The product $I_x I_y = 100$ only at (r3, c3), where both gradients are present. With a $3 \times 3$ box window and $k = 0.05$:

| Pixel | Region | $M$ | $R$ |
| ----- | ------ | --- | --- |
| (r3, c3) | Corner | $\begin{pmatrix} 400 & 100 \\ 100 & 400 \end{pmatrix}$, eigenvalues 500 and 300 | **118000** |
| (r5, c3) | Vertical edge | $\begin{pmatrix} 600 & 0 \\ 0 & 0 \end{pmatrix}$ | $-18000$ |
| (r3, c5) | Horizontal edge | $\begin{pmatrix} 0 & 0 \\ 0 & 600 \end{pmatrix}$ | $-18000$ |
| (r1, c1) | Flat | all zeros | 0 |

Neighbours of the corner also score positive: (r4, c4) gives 62000, (r3, c2) 52000 and (r2, c2) 22000. Thresholding alone would report a small cluster, and NMS on $R$ keeps only (r3, c3). The window effect is visible too: the single-pixel matrix at (r3, c3) is $\begin{pmatrix} 100 & 100 \\ 100 & 100 \end{pmatrix}$, with eigenvalues 200 and 0, which on its own looks like a diagonal edge.

![[harris-corner-pipeline.png]]

*Harris on a photograph with a $5 \times 5$ box window and a threshold of 10% of the maximum response. 241 corners survive 3 x 3 suppression. The edge of the image also attracts corners, which is a border artifact ([[Image Borders and Padding]]).*

## Parameters

| Parameter | Effect |
| --------- | ------ |
| Window size and weights | Larger windows give smoother, more robust responses with slightly worse localization. A **Gaussian** window is smoother and more rotation-invariant than a box window. |
| $k$ | Larger $k$ penalizes edges more and keeps fewer, stronger corners. |
| Threshold | Controls how many corners are kept. It is best set **relative to the maximum** of $R$, since the absolute scale depends on image contrast and can be around $10^{13}$. |
| Pre-smoothing $\sigma$ | Suppresses noise-induced corners. |

How the threshold sets the corner count (same photograph as above, 800 x 531, thresholds as a fraction of the maximum $R$):

| Threshold | Corners after 3 x 3 NMS |
| --------- | ----------------------- |
| 1% | about 2000 |
| 5% | about 570 |
| 10% | **241** |
| 20% | about 67 |

A common target is 100 to 300 corners per image.

## Properties and Limits

- **Rotation invariant:** the eigenvalues of $M$ do not change when the image rotates.
- **Robust to additive brightness change**, since derivatives ignore a constant offset. Scaling contrast changes $R$ (it scales with the fourth power of the gain), which is why the threshold is relative.
- **Not scale invariant:** a corner at one scale looks like a curved edge at a coarser one. Multi-scale detectors search over a scale space ([[Image Pyramids]]), and later detectors such as [[SIFT]] build on this idea ([[Scale Space and Difference of Gaussians]]).
- **Computation:** a naive per-pixel loop with a $k \times k$ window costs $O(HWk^2)$, and the box sums are a classic use of [[Integral Images]].

*Sources: [Harris corner detector (Wikipedia)](https://en.wikipedia.org/wiki/Harris_corner_detector); Harris and Stephens, [A Combined Corner and Edge Detector, 1988](https://www.bmva.org/bmvc/1988/avc-88-023.pdf). The threshold sweep is my own measurement on the example photograph.*

---
*Related:* [[Computer Vision MOC]], [[Image Gradients and the Sobel Operator]], [[Non-Maximum Suppression]], [[Corner Detection Snippets]]
