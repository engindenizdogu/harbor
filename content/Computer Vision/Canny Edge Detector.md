---
title: Canny Edge Detector
tags: [computer-vision, edge-detection, gradients, auto-captured]
draft: false
---
The **Canny edge detector** (John Canny, 1986) turns an image into a map of **thin, connected, single-pixel-wide edges**. Thresholding the gradient magnitude alone ([[Image Gradients and the Sobel Operator]]) gives thick bands and ragged fragments. Canny adds three ideas to fix this: smooth first, thin the edges, and use two thresholds.

## The Pipeline

```mermaid
flowchart LR
    A[Gray image] --> B["1. Gaussian smoothing"]
    B --> C["2. Gradient magnitude and direction"]
    C --> D["3. Non-maximum suppression across the edge"]
    D --> E["4. Double threshold + hysteresis"]
    E --> F[Edge map]
```

1. **Smooth** with a Gaussian of scale $\sigma$ to suppress noise, since derivatives amplify it ([[Gaussian Filtering and Convolution]]). Larger $\sigma$ keeps only broad edges, smaller $\sigma$ keeps fine detail and noise.
2. **Compute the gradient** at each pixel, for example with Sobel: the two derivatives $G_x$ and $G_y$ are computed separately, then combined into the magnitude $\lVert\nabla I\rVert = \sqrt{G_x^2 + G_y^2}$ and the direction $\theta = \operatorname{atan2}(G_y, G_x)$, which points **across** the edge. Steps 1 and 2 together are the derivative of a Gaussian ([[Image Gradients and the Sobel Operator]]).
3. **Non-maximum suppression (NMS).** A thick edge band has high gradient over several pixels. Keep a pixel only if its magnitude is the **largest along the gradient direction**, comparing it with the two neighbours on either side of the edge (the direction is rounded to 0, 45, 90 or 135 degrees, or the neighbours are interpolated). Everything else is set to zero, leaving a one-pixel-wide ridge.
4. **Hysteresis thresholding** with two thresholds $T_{high} > T_{low}$, applied once to the NMS output:
   - magnitude $\ge T_{high}$: **strong** edge pixel, always kept;
   - $T_{low} \le$ magnitude $< T_{high}$: **weak** pixel, kept **only if connected** (through other weak pixels) to a strong one;
   - magnitude $< T_{low}$: discarded.

## Magnitude vs. Direction

After step 2, $G_x$ and $G_y$ are never used on their own again:

- The **magnitude** is the only quantity NMS compares and the two thresholds test. Thresholding $G_x$ or $G_y$ alone would miss **diagonal edges**, whose strength is split between the two.
- The **direction** only decides **which two neighbours** NMS compares.

**Example:** $G_x = 30$, $G_y = 40$ gives magnitude $50$ and $\theta \approx 53^\circ$, which rounds to $45^\circ$, so NMS compares the two diagonal neighbours (which diagonal depends on whether the $y$ axis points up or down).

OpenCV's `Canny` uses the cheaper **L1 magnitude** $|G_x| + |G_y|$ by default (`L2gradient=True` switches to the true magnitude). L1 overweights diagonals ($G_x = G_y = 10$ gives 20 instead of 14.1), so suitable thresholds differ between the two settings.

## Why NMS Looks Along the Gradient

The gradient is perpendicular to the edge, so a blurred edge forms a **ridge of magnitude across that direction**. Keeping only the local maximum across the ridge thins it to one pixel.

- **Example:** magnitudes $2,\ 7,\ 12,\ 8,\ 3$ measured across a vertical edge keep only the $12$.
- Comparing **along** the edge instead would not thin it: neighbours along a ridge have similar values, so the edge would break into fragments and stay thick.
- A **fixed** comparison direction fails for every edge parallel to it.

## Why Two Thresholds?

| Single threshold | Problem |
| ---------------- | ------- |
| **High** | Only the clearest edges survive, and real edges break into fragments wherever the contrast dips |
| **Low** | Edges stay connected, but noise and texture produce many false edges |

Hysteresis gets the best of both: strong pixels act as **seeds** that vouch for the weak pixels along the same contour, while isolated weak pixels (noise) are dropped, since nothing strong vouches for them. A common rule of thumb is $T_{high} : T_{low}$ between 2:1 and 3:1.

**Example** with $T_{low} = 30$ and $T_{high} = 50$, along one contour whose gradient magnitudes are $20,\ 55,\ 40,\ 60,\ 25,\ 10$:

- $55$ and $60$ are strong, so they are kept.
- $40$ is weak but sits between two strong pixels, so it is kept.
- $25$ and $20$ are below $T_{low}$, and $10$ too: discarded.

## Hysteresis Is a Flood Fill

A common misreading is that a weak pixel survives if one of its neighbours exceeds $T_{high}$. The actual rule is about **connectivity to an already confirmed edge**:

1. Label every NMS survivor once as strong, weak or none.
2. Seed a flood fill (breadth- or depth-first search) from all strong pixels.
3. Spread through **8-connected weak pixels**, stopping at pixels labelled none.
4. Set every weak pixel the fill never reached to zero.

Consequences:

- Weak pixels only **relay** edge status from a strong pixel. A connected group made only of weak pixels (for example $15, 13, 11$) is removed entirely.
- Paths can be arbitrarily long, so an edge can run far from its strong seed.
- A single pass of "keep a weak pixel if any neighbour is strong" is only an approximation. Repeating it until nothing changes gives the true result.

## Worked Example

Gradient magnitudes after smoothing, with $T_{high} = 20$, $T_{low} = 10$, every gradient direction equal to $0^\circ$ (so NMS compares the left and right neighbours) and pixels outside the image treated as 0:

| | c0 | c1 | c2 | c3 | c4 | c5 |
| -- | -- | -- | -- | -- | -- | -- |
| **r0** | 1 | 8 | 25 | 10 | 2 | 1 |
| **r1** | 2 | 9 | 14 | 8 | 3 | 0 |
| **r2** | 1 | 5 | 12 | 6 | 1 | 0 |
| **r3** | 0 | 9 | 13 | 11 | 2 | 1 |
| **r4** | 1 | 3 | 6 | 4 | 15 | 3 |
| **r5** | 0 | 0 | 0 | 0 | 0 | 0 |

**NMS** keeps only column c2 ($25, 14, 12, 13, 6$) and the $15$ at (r4, c4). It removes the $10$ at (r0, c3) and the $11$ at (r3, c3) even though both exceed $T_{low}$, because each has a larger left neighbour.

**Labels and hysteresis:**

| Pixel | Magnitude | Label | Hysteresis |
| ----- | --------- | ----- | ---------- |
| (r0, c2) | 25 | strong | seed |
| (r1, c2) | 14 | weak | confirmed in pass 1 |
| (r2, c2) | 12 | weak | confirmed in pass 2 |
| (r3, c2) | 13 | weak | confirmed in pass 3 |
| (r4, c2) | 6 | none | dropped |
| (r4, c4) | 15 | weak | never reached, dropped |

The final edge is column c2, rows r0 to r3. A one-pass "any neighbour strong" check would keep only r0 and r1 and cut the edge short.

## Which Steps Use Kernels

| Step | Operation | Neighbourhood |
| ---- | --------- | ------------- |
| Gaussian smoothing | Convolution with a weighted kernel | $k \times k$ Gaussian |
| Gradient | Convolution with weighted derivative kernels | $3 \times 3$ Sobel |
| Non-maximum suppression | Comparison only | Two neighbours in an unweighted $3 \times 3$ window |
| Double threshold | Per-pixel test | None |
| Hysteresis | Connectivity only, repeated until stable | Unweighted $3 \times 3$ (8-connected) |

## NMS Here vs. Elsewhere

The suppression direction differs from [[Harris Corner Detector]]. Canny's NMS is **one-dimensional, across the edge**, because an edge is a curve and we want to keep its ridge. Harris NMS is applied in **all directions**, because a corner is a single point ([[Non-Maximum Suppression]]). Box NMS in object detectors follows the same principle (keep the local maximum, suppress its neighbours), but the neighbourhood is defined by box overlap (IoU) instead of pixel adjacency.

## Parameters

| Parameter | Effect |
| --------- | ------ |
| $\sigma$ | Scale of the edges found, and noise suppression |
| $T_{high}$ | How strong an edge must be to start a contour |
| $T_{low}$ | How far a contour may continue through weaker pixels |

*Sources: Canny, A Computational Approach to Edge Detection, IEEE TPAMI, 1986; [Canny edge detector (Wikipedia)](https://en.wikipedia.org/wiki/Canny_edge_detector); [OpenCV Canny documentation](https://docs.opencv.org/4.x/dd/d1a/group__imgproc__feature.html).*

---
*Related:* [[Computer Vision MOC]], [[Image Gradients and the Sobel Operator]], [[Non-Maximum Suppression]], [[Gaussian Filtering and Convolution]], [[Harris Corner Detector]]
