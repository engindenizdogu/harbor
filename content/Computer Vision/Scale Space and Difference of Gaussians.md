---
title: Scale Space and Difference of Gaussians
tags: [computer-vision, scale-space, blob-detection, feature-detection, auto-captured]
draft: false
---
An object can appear at any size, so a detector that looks at one fixed window size misses most of them. **Scale space** solves this by looking at the image at **all scales at once**: a feature is reported together with the scale at which it is strongest.

## Scale Space

A scale space is the family of progressively blurred copies of the image:

$$L(x, y, \sigma) = G(x, y, \sigma) * I(x, y)$$

where $G$ is a Gaussian of width $\sigma$ ([[Gaussian Filtering and Convolution]]). Stacked together, the copies form a 3D volume indexed by $x$, $y$ and $\sigma$. Small $\sigma$ keeps fine detail, large $\sigma$ keeps only coarse structure, and $\sigma$ plays the role of **scale**.

**Why a Gaussian?** It is the unique kernel that is linear, shift invariant, rotation invariant and **causal**: as $\sigma$ grows, no new extrema (no new structure) can appear, so every feature at a coarse scale traces back to one at a finer scale. Equivalently, $L$ solves the **heat equation**

$$\frac{\partial L}{\partial t} = \tfrac{1}{2}\,\nabla^2 L, \qquad t = \sigma^2$$

so blurring is diffusion of intensity, with $\sigma^2$ acting as time.

**Scale selection.** In practice the volume is sampled as a pyramid with several $\sigma$ values per octave ([[Image Pyramids]]). The **characteristic scale** of a structure is where a scale-normalized derivative peaks over $(x, y, \sigma)$: $\sigma^2 \nabla^2 L$ for blobs, $\sigma\,\lVert\nabla L\rVert$ for edges. This is the basis of the scale invariance of [[SIFT]] and of multi-scale detection in general.

## Blob Detection With the Laplacian

A **blob** is a bright or dark region of roughly constant intensity. The **Laplacian of Gaussian** responds strongly to a blob when its width matches the blob's size. For this to be comparable across scales the response must be **scale-normalized**:

$$\text{LoG}_{norm}(x, y, \sigma) = \sigma^2\,\nabla^2 G * I$$

A disc of radius $r$ gives its strongest response at $\sigma = r / \sqrt{2}$, so a blob found at scale $\sigma$ has radius about $\sqrt{2}\,\sigma$. Maxima and minima of $\sigma^2 \nabla^2 G$ were found to be more stable image features than the gradient, the Hessian or the Harris function.

### Why second derivatives?

A blob is a bump. The first derivative peaks on its **flanks** and is zero at its centre, which traces a ring (useful for edges). The second derivative measures **curvature** and has a single extremum at the centre.

**Example** (1D): the signal $0, 0, 1, 3, 5, 3, 1, 0, 0$ has central differences $1, 3, 4, 0, -4, -3, -1$ (peaks at the flanks, zero at the centre) and second differences $1, 1, 0, -4, 0, 1, 1$ (one strong extremum at the centre).

- The **Laplacian** $\nabla^2 I = I_{xx} + I_{yy}$ adds the curvature in both directions. Blobs bend both ways, edges only one way, and the sum is rotation invariant.
- A **bright** blob gives a **negative** response and a **dark** blob a positive one.
- Zero crossings of the LoG mark edges, which is the Marr-Hildreth edge detector.

### The LoG as a template

Smoothing and differentiating commute, $\nabla^2(G * I) = (\nabla^2 G) * I$, so the LoG is one kernel: the **Mexican hat**, a positive (or negative) centre lobe with an opposite-signed ring. It acts like a template and responds most when the blob fills the centre lobe, at $r \approx \sqrt{2}\,\sigma$.

Second derivatives shrink like $1/\sigma^2$ as the image is blurred, so without the $\sigma^2$ factor large blobs would always lose to small ones. The normalization makes responses at different scales comparable. An alternative blob measure is the **determinant of the Hessian**, $I_{xx} I_{yy} - I_{xy}^2$, used by SURF.

| Detector | Derivatives used | Finds |
| -------- | ---------------- | ----- |
| [[Canny Edge Detector]] | First derivatives | Edges |
| [[Harris Corner Detector]] | Products of first derivatives, summed over a window | Corners |
| LoG and DoG | Second derivatives | Blob centres and their size |

## Difference of Gaussians

The naive search convolves the image with LoG kernels at many $\sigma$ values, each about $6\sigma$ wide, which is expensive at large scales. The **difference of Gaussians (DoG)** approximates the normalized Laplacian cheaply. Subtract two blurred copies whose scales differ by a factor $k$:

$$D(x, y, \sigma) = L(x, y, k\sigma) - L(x, y, \sigma) \approx (k - 1)\,\sigma^2 \nabla^2 G * I$$

The factor $(k-1)$ is constant, so extrema are in the same places as for the true normalized Laplacian, and the $\sigma^2$ normalization comes for free. By linearity, $(G_{k\sigma} - G_\sigma) * I$ equals the difference of the two blurred images, so **no DoG kernel is ever built**: the blurred images are needed anyway, and each DoG level costs one subtraction. A DoG is a **band-pass** filter (the difference of two low-passes), which is why it selects blobs of one size ([[Image Sharpening]]).

![[scale-space-dog-blobs.png]]

*A test image with four discs and its DoG at three scales. Red and blue mark opposite signs. Each disc lights up most strongly at the level matching its size.*

## Octaves and Levels

Scale space is built in **octaves**, each covering a doubling of $\sigma$:

- Split each octave into $s$ steps, so consecutive levels differ by $k = 2^{1/s}$.
- Produce $s + 3$ blurred images per octave. That gives $s + 2$ DoG images, so extrema can be checked at $s$ scales per octave using both the level above and the level below.
- After an octave, take the blurred image that has **twice** the starting $\sigma$ and **keep every second pixel** in each direction. This starts the next octave at half resolution without extra blurring, which is the same idea as an [[Image Pyramids]] level and avoids aliasing ([[Aliasing and Downsampling]]).

**Example** (SIFT layout, $\sigma_0 = 1.6$, $s = 3$, $k = 2^{1/3} \approx 1.26$): the blurred images have $\sigma = 1.6,\ 2.02,\ 2.54,\ 3.2,\ 4.03,\ 5.08$, giving 5 DoG images. The 26-neighbour check runs on the middle 3. The next octave restarts from the $\sigma = 3.2$ image, downsampled.

Keeping the cost down:

- **Incremental blurring.** Gaussians compose, $\sigma = \sqrt{\sigma_1^2 + \sigma_2^2}$, so each level is made from the previous one with a small extra blur. Going from 1.6 to 2.02 needs an extra blur of only about 1.23.
- **Separable** 1D passes instead of 2D kernels.
- **Downsampling** by 2 each octave, so the image shrinks instead of the kernel growing.

Layout and coordinates:

- All blurred and DoG images **within an octave have the same size**, and each octave halves it (512, 256, 128, 64, ...), so the $3 \times 3 \times 3$ check never crosses octaves.
- A keypoint at $(x, y)$ in octave $o$ maps to $(x \cdot 2^o, y \cdot 2^o)$ in the original image, and its $\sigma$ scales the same way. The $\sigma$ values continue across octaves.
- The number of octaves is about $\log_2(\text{smaller image dimension}) - 3$. SIFT first doubles the input size to catch the smallest blobs.

**Detection.** Each DoG sample is compared with its **26 neighbours** (3 x 3 in its own level and the two adjacent levels): non-maximum suppression in scale space ([[Non-Maximum Suppression]]). An extremum gives a position and, through its level, the blob size. Low-contrast points and edge responses are then dropped with a Hessian ratio test, the same idea Harris uses ([[SIFT]]). SIFT uses $s = 3$ and a base blur of $\sigma = 1.6$.

## Worked Example

![[scale-space-extrema-circles.png]]

*Circle radius is $\sqrt{2}\,\sigma$ at the level of the strongest DoG response at each disc centre. For discs of true radius 6, 12, 18 and 30, the estimates are 5.7, 11.4, 14.4 and 28.7. Scale is sampled in steps of about 26% ($k \approx 1.26$), which limits how close the estimate can be. The 18 estimate lands one step low.*

## Why It Matters

- **Scale invariance:** the same structure at two sizes peaks at two different $\sigma$, so detections in zoomed images match up after dividing out the scale ([[SIFT]]).
- **Scale-adapted corners:** Harris is not scale invariant ([[Harris Corner Detector]]), and scale-space versions search for extrema over $\sigma$ as well as position.
- **Detecting objects of any size:** sliding a fixed-size detector over a pyramid is the same idea ([[Face Detection]]).
- **Edges and noise:** blurring suppresses noise before differentiation, as in [[Image Gradients and the Sobel Operator]].

*Sources: Lowe, [Distinctive Image Features from Scale-Invariant Keypoints, IJCV 2004](https://www.cs.ubc.ca/~lowe/papers/ijcv04.pdf), for the DoG approximation, $s + 3$ levels, octave resampling and 26-neighbour search; [Blob detection (Wikipedia)](https://en.wikipedia.org/wiki/Blob_detection); [Scale space (Wikipedia)](https://en.wikipedia.org/wiki/Scale_space); Lindeberg, [Scale-space theory: A basic tool for analysing structures at different scales](https://www.csc.kth.se/~tony/abstracts/Lin94-SI-abstract.html). The radius numbers come from my own run on a synthetic test image.*

---
*Related:* [[Computer Vision MOC]], [[SIFT]], [[Image Pyramids]], [[Gaussian Filtering and Convolution]], [[Face Detection]]
