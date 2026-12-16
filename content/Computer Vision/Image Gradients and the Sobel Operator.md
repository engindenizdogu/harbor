---
title: Image Gradients and the Sobel Operator
tags: [computer-vision, image-processing, edge-detection, gradients, auto-captured]
draft: false
---
An **edge** is a place where intensity changes sharply. The **image gradient** measures that change: at each pixel it is a vector pointing toward the steepest increase in brightness. Edges, corners ([[Harris Corner Detector]]) and most feature detectors are built on gradients.

## The Gradient

$$
\nabla I = \begin{pmatrix} \partial I / \partial x \\ \partial I / \partial y \end{pmatrix} = \begin{pmatrix} G_x \\ G_y \end{pmatrix}, \qquad
\lVert \nabla I \rVert = \sqrt{G_x^2 + G_y^2}, \qquad
\theta = \operatorname{atan2}(G_y, G_x)
$$

- **Magnitude** says how strong the edge is.
- **Direction** $\theta$ points across the edge, perpendicular to it.
- A cheaper approximation of the magnitude is $|G_x| + |G_y|$ (the L1 norm). It overweights diagonal edges by up to $\sqrt{2}$: $G_x = G_y = 10$ gives 20 instead of 14.1.

On discrete images derivatives are **finite differences**, which are computed by correlating the image with a small kernel ([[Cross-Correlation and Convolution]]).

## Sobel Kernels

$$
S_x = \begin{pmatrix} -1 & 0 & 1 \\ -2 & 0 & 2 \\ -1 & 0 & 1 \end{pmatrix}, \qquad
S_y = \begin{pmatrix} 1 & 2 & 1 \\ 0 & 0 & 0 \\ -1 & -2 & -1 \end{pmatrix}
$$

![[sobel-gradients-example.png]]

*Absolute Sobel responses on a photograph. The two responses highlight different edge orientations, and the magnitude combines them.*

**Which kernel finds which edge?** $S_x$ subtracts the pixels on its left from those on its right, so it responds to intensity change **along x**: it fires on **vertical edges**. $S_y$ differences up against down, so it fires on **horizontal edges**. A quick test: a kernel whose columns are antisymmetric, `-1 0 1` across, is a horizontal derivative, hence a vertical-edge detector. The sign of the response depends on correlation vs. convolution and on whether $y$ points down, which is why the **absolute value** is displayed and the magnitude is unaffected.

### Why it works well

- Each kernel is **separable**: $S_x = \begin{pmatrix}1\\2\\1\end{pmatrix} \begin{pmatrix}-1 & 0 & 1\end{pmatrix}$. It differentiates along one axis and **smooths** along the other with weights $[1, 2, 1]$.
- Smoothing makes it less noise-sensitive than a bare difference `[-1, 1]`.
- Divide by 8 to get a true derivative estimate in intensity units per pixel.
- Flat regions give zero response, because each kernel's weights **sum to zero** ([[Gaussian Filtering and Convolution]]).

## Smooth First, Then Differentiate

Derivatives amplify noise: a single noisy pixel creates a large local difference. Pre-blurring with a Gaussian suppresses it, at the cost of fine edges. The scale $\sigma$ sets which structures survive:

| Smoothing | Result |
| --------- | ------ |
| None or small $\sigma$ | Many thin, noisy edges, including texture |
| Moderate $\sigma$ | Clean edges of the main structures |
| Large $\sigma$ | Only the broad outlines, with blurred locations |

**Why does a difference amplify noise?** Take two neighbouring pixels with independent noise of variance $\sigma_n^2$ each. Their difference has variance $\sigma_n^2 + \sigma_n^2 = 2\sigma_n^2$, because variances of independent quantities **add** even when you subtract. The noise standard deviation grows by $\sqrt{2}$, and since neighbouring noise is independent it cannot cancel. Smoothing does the opposite: averaging $n$ independent values divides the noise variance by $n$.

Smoothing and derivative filters are two different kinds of filter:

| | Smoothing filter | Derivative filter |
| - | ---------------- | ----------------- |
| Weights sum to | **1** | **0** |
| Frequency response | Low-pass | Band-pass or high-pass |
| Flat region | Unchanged | Zero response |
| Effect on noise | Reduces it | Amplifies it |

Border handling matters too: zero padding produces a false bright frame ([[Image Borders and Padding]]).

### The derivative of a Gaussian

Differentiation is itself a convolution with a derivative kernel $D$, and convolution is associative, so smoothing then differentiating collapses into **one filter**:

$$\frac{\partial}{\partial x}(G * I) = D * (G * I) = (D * G) * I = \frac{\partial G}{\partial x} * I$$

- **One convolution** with a precomputed kernel instead of two passes.
- **Separable:** $\frac{\partial G}{\partial x}(x, y) = G'(x)\,G(y)$, so it runs as two 1D passes.
- **Analytic:** $G'(x) = -\dfrac{x}{\sigma^2}\,G(x)$.
- **Sobel is a crude version:** $S_x = [1, 2, 1]^T [-1, 0, 1]$ is a small binomial smoothing combined with a central difference.

The identity is exact in discrete form when the same discrete kernels are used for $G$ and $D$. Sampling the analytic $G'$ directly gives slightly different numbers.

## From Gradients to Edge Maps

Thresholding the magnitude gives thick edge bands. Thin, connected edges need extra steps, as in the [[Canny Edge Detector]]: smoothing, gradient, **non-maximum suppression** across the edge direction ([[Non-Maximum Suppression]]), and hysteresis thresholding.

*Sources: [Sobel operator (Wikipedia)](https://en.wikipedia.org/wiki/Sobel_operator); [Canny edge detector (Wikipedia)](https://en.wikipedia.org/wiki/Canny_edge_detector).*

---
*Related:* [[Computer Vision MOC]], [[Harris Corner Detector]], [[Cross-Correlation and Convolution]], [[Corner Detection Snippets]]
