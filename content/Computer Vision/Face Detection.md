---
title: Face Detection
tags: [computer-vision, object-detection, scale-space, face-detection, auto-captured]
draft: false
---
**Face detection** finds every face in an image and returns a bounding box for each. It answers "where are the faces?", not "whose face is this?" (that is face recognition, which runs on the detected crops). It is a special case of [[Object Detection]], and its central difficulty is the same one that scale space solves for blobs: a face can appear at almost any size.

## The Scale Problem

The size of a face in pixels shrinks in proportion to **1 / distance** from the camera. A selfie face can span more than 1000 pixels, while a face in a group photo may be about 30 pixels wide.

Detectors, however, work at **one fixed size**: a classical detector is trained on a fixed window (Viola-Jones uses 24 x 24 pixels), and a CNN has a fixed receptive field. So the detector must be **searched across scales**.

## Searching an Image Pyramid

```mermaid
flowchart LR
    A[Image] --> B["Image pyramid<br/>(shrink by 1.25 per level)"]
    B --> C["Slide the fixed-size<br/>detector over each level"]
    C --> D["Map boxes back to<br/>original coordinates"]
    D --> E["Merge duplicates<br/>with NMS"]
    E --> F[Face boxes]
```

1. Build an image pyramid ([[Image Pyramids]]) that shrinks the image by a small factor per level, for example 1.25.
2. Slide the fixed-size detector over every level.
3. Map each detection back to the original image by multiplying its box by that level's scale.
4. The same face fires at several neighbouring positions and levels, so merge them with [[Non-Maximum Suppression]].

**Example:** a 240-pixel face shrinks by $1.25$ per level and reaches the 24-pixel detector size after about 10 levels ($1.25^{10} \approx 9.3$).

Scale invariance here comes from **searching over scales**, exactly as in blob detection, where a fixed-shape kernel is applied at many $\sigma$ values and the best scale wins ([[Scale Space and Difference of Gaussians]]).

## Making It Fast

- **Reuse one small detector** at every scale instead of training one per size.
- **The pyramid is cheap.** With octave steps (halving each level), the total number of pixels is $1 + \tfrac14 + \tfrac1{16} + \dots \approx 1.33$ times the original. With finer 1.25x steps the sum is $1 / (1 - 1/1.25^2) \approx 2.8$ times.
- **Scale the detector instead of the image.** Viola-Jones evaluates rectangular (Haar-like) features with [[Integral Images]], where a rectangle sum costs the same at any size, so it enlarges the features rather than shrinking the image. Its attention cascade then rejects most windows after a few features ([[R-CNN Family]]).
- **Multi-scale CNNs.** Mobile detectors such as BlazeFace and other SSD-style networks predict boxes from feature maps at several resolutions in **one forward pass**, so the network itself plays the role of the pyramid.
- **On phones**, detectors also cap the minimum face size (skipping the most expensive fine levels) and track faces between video frames instead of detecting from scratch every frame.

*Sources: Viola and Jones, [Rapid Object Detection using a Boosted Cascade of Simple Features (2001)](https://www.cs.cmu.edu/~efros/courses/LBMV07/Papers/viola-cvpr-01.pdf); Bazarevsky et al., [BlazeFace (2019)](https://arxiv.org/abs/1907.05047). The pyramid cost for 1.25x steps is computed from the geometric series.*

---
*Related:* [[Computer Vision MOC]], [[Image Pyramids]], [[Integral Images]], [[Non-Maximum Suppression]], [[Multi-Scale Template Matching]]
