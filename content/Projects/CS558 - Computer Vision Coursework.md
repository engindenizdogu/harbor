---
title: "CS558 - Computer Vision Coursework"
tags:
  - projects
  - computer-vision
  - python
  - auto-captured
draft: false
---
> A portfolio of CS558 Computer Vision work, from from-scratch Harris corner detection, RANSAC and template matching under heavy noise to a complete image-stitching pipeline, then PyTorch networks for regression, CIFAR-10 classification and U-Net segmentation.

## Quick Facts
- **Context:** CS558 Computer Vision Coursework, Stevens Institute of Technology (Fall 2026): Homework 1 to 5 plus in-class exercises
- **Tech Stack:** Python, NumPy, OpenCV (file I/O, display and AKAZE features only), PyTorch, torchvision, CUDA, Matplotlib, mediapy, Jupyter
- **Links:** None available

## Overview and Problem
The first three assignments share one rule: no library function may operate on the images, so padding, filtering, convolution and resizing are all hand-written. Homework 1 builds a corner detector (Sobel, Gaussian smoothing, Harris response, non-maximum suppression) on 800 x 531 photographs. Homework 2 detects a 38 x 32 logo in a noisy 150 x 300 image with SAD and NCC, then finds four logo instances at three scales in a 486 x 612 map where each instance has its own unknown brightness and contrast change. Homework 3 fits homographies to nine synthetic point sets, then stitches photographs: AKAZE keypoints, distance-ratio matching, RANSAC homography estimation and bilinear warping onto an enlarged canvas. Homework 4 moves to PyTorch on a GPU: an MLP regresses a two-variable quadratic, then a LeNet-style CNN classifies CIFAR-10 trained on 100%, 50%, 25% and 10% of the data. Homework 5 builds a U-Net-style network that segments foreground objects from background on the 11,355-image SBD dataset (PASCAL VOC classes), scored by intersection over union. Exercises cover NumPy image basics and robust line fitting.

## What I Built
- **Implemented** a complete Harris corner detector from scratch: zero-padded convolution, Sobel gradients, a Gaussian kernel generator, the structure-tensor response, and 3 x 3 non-maximum suppression with a relative threshold.
- **Implemented** sliding-window SAD and zero-mean NCC matchers in NumPy, with the template statistics hoisted out of the loop and an epsilon guard for flat windows.
- **Evaluated** both matchers on 8 noise levels (10% to 80%) with an exact-location detection check and a results table.
- **Designed** a multi-scale search that blurs and shrinks the image by **2x and 4x** instead of resizing the template, zeroes out found instances, and maps coordinates back to the original.
- **Built** a RANSAC line fitter on synthetic data with SVD-based total least squares, and explored the effect of noise level and threshold.
- **Implemented** a homography estimator (DLT with SVD) and a RANSAC wrapper that samples 4 points without replacement and refits on the inliers.
- **Built** an image stitcher: ratio-test matching on expanded binary AKAZE descriptors, canvas sizing from the warped corners, and RGB bilinear inverse warping with rounded `uint8` output.
- **Trained** two ReLU MLPs (2-32-32-1 and 2-32-64-32-1) to regress a quadratic surface, tuning learning rate and epochs from the shape of log-scale loss curves.
- **Built** two LeNet-style CNNs in PyTorch for CIFAR-10 and ran a training-set-size study (100% to 10%) under fixed hyperparameters.
- **Designed** a three-level U-Net-style encoder-decoder with stride-2 convolutions for downsampling, bilinear upsampling to the skip tensor's exact size, and additive skip connections, so it accepts any input size.
- **Implemented** binary label encoding, a class-weighted cross-entropy loss for the 2:1 background imbalance, a pixel-level confusion matrix, and an IoU metric.
- **Practised** NumPy image manipulation: slicing, masking, thresholding, colour masks, blending, and box filtering.

```mermaid
flowchart LR
    A[Pixels and slicing] --> B[Zero-padded filtering]
    B --> C[Sobel and Gaussian]
    C --> D[Harris corners and NMS]
    B --> E[SAD and NCC matching]
    E --> F[Multi-scale search]
    G[SVD line fit] --> H[RANSAC]
    H --> I[Homography fit]
    E --> J[AKAZE ratio-test matches]
    J --> I
    I --> K[Warp and stitch]
    L[MLP regression] --> M[LeNet CNN on CIFAR-10]
    M --> N[U-Net segmentation]
```

![[multiscale-matching-pipeline.png]]

![[stitching-result.jpg]]

## Key Results and Impact
- Produced **241 corners** on a test photograph with Harris at a threshold of 10% of the peak response, inside the 100 to 300 target (a 1% threshold gave about 2000).
- Located the logo at exact coordinates up to a **30% noise label with SAD** and **50% with NCC**, with SAD failing at 40% and NCC at 60% (about 64% and 84% of pixels actually corrupted, since salt and pepper are separate masks).
- Found all **4 of 4** instances with NCC at (100, 320), (430, 250), (200, 250) and (300, 60), while SAD found only the first.
- Recovered a noise-free line exactly with the SVD fit, and showed RANSAC with a 100-point sample at threshold 0.5 counting 25 inliers, matching the roughly **26%** expected when the threshold is a third of the noise standard deviation.

- Fitted homographies to nine synthetic point sets with mean errors of **0.00 to 0.47 px**, matching the roughly 0.38 px expected from integer rounding alone.
- Stitched a 1000 x 750 photo pair into a **1580 x 1483** canvas: 3454 and 2414 keypoints, 1023 putative matches, **335 RANSAC inliers** (about 33%). A harder pair with repeated foliage and sun flare failed, which showed the limits of a single homography.
- Fitted the quadratic with a test MSE of **0.0121** (train 0.0020) using the 2-32-32-1 MLP; the deeper MLP reached lower training loss but higher test loss (0.0132).
- Reached **61.2%** CIFAR-10 test accuracy with the deeper LeNet (57.3% for the base model, 63.0% at its best epoch); accuracy fell to **42.4%** and **32.3%** with 10% of the data.
- Segmented foreground at **0.583 IoU** and **80.9%** pixel accuracy on 2,857 validation images after 50 epochs, with both classes recovered at about 80%, against a 66.6% all-background baseline with IoU 0.

![[unet-segmentation-example-2.png]]

## Core Learnings
- Corners need gradients in both directions, and a relative threshold on the response controls how many survive: see [[Harris Corner Detector]].
- Zero padding invents edges and corners at the image border: see [[Image Borders and Padding]].
- Trade-offs between SAD (cheap, exact copies) and NCC (affine-invariant, more expensive): see [[Template Matching]].
- NCC's noise robustness comes from comparing patterns, not from its brightness and contrast invariance, because salt-and-pepper noise is neither.
- Low-pass filtering before subsampling prevents aliasing, and sigma should scale with the downsampling factor: see [[Aliasing and Downsampling]].
- The ratio test on binary descriptors works on Hamming distance, so thresholds differ from SIFT's: see [[AKAZE and Binary Descriptors]].
- Stitching hinges on keeping the homography direction and the (x, y) vs. [y, x] conventions consistent: see [[Image Stitching]].
- Least squares is dragged by outliers, while RANSAC's consensus voting ignores them: see [[RANSAC]].
- ReLU networks interpolate well but extrapolate linearly, so sparse tails of the input distribution dominate the test error: see [[Neural Networks]].
- With a fixed batch size and epoch count, less data also means fewer gradient steps, which confounds data-size studies; a high learning rate makes the final epoch much worse than the best: see [[LeNet-5]].
- Skip connections restore the boundary detail that downsampling loses, and resizing to the skip's exact size removes input-size constraints: see [[U-Net and Semantic Segmentation]].
- Pixel accuracy rewards predicting the majority class; IoU ignores true negatives and exposes it: see [[Intersection over Union]].

---
*Related:* [[Projects/index|Projects MOC]], [[Computer Vision MOC]], [[Harris Corner Detector]], [[Multi-Scale Template Matching]], [[RANSAC]], [[Image Stitching]], [[LeNet-5]], [[U-Net and Semantic Segmentation]], [[Template Matching Snippets]]
