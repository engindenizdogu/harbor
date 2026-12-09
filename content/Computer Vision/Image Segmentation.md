---
title: Image Segmentation
tags: [computer-vision, segmentation, auto-captured]
draft: false
---
**Image segmentation** partitions an image into regions, giving each pixel a label so that pixels with the same label share some property: the same object, the same class, or simply similar colour and texture. Where [[Object Detection]] draws a box around each object, segmentation traces its exact outline. Uses include medical imaging (organ and tumour outlines), autonomous driving (road, lane, pedestrian), satellite mapping, photo editing (background removal) and robot grasping.

## Kinds of Segmentation
| Task | Question answered | Output | Typical model |
| --- | --- | --- | --- |
| **Unsupervised / low-level** | Which pixels look alike? | Regions with no class names | Thresholding, clustering, superpixels, watershed |
| **Semantic** | What class is each pixel? | One class per pixel; two touching cars share one region | [[Semantic Segmentation\|FCN, U-Net, DeepLab]] |
| **Instance** | Which pixels belong to which individual object? | A separate mask per object, only for countable "things" | Mask R-CNN, YOLO segmentation variants |
| **Panoptic** | Both: a class for every pixel and an id for every object | "Stuff" (sky, road, grass) as regions, "things" (cars, people) as instances | Panoptic FPN, Mask2Former |
| **Interactive / promptable** | Segment *this*, given a click, box or text | A mask for the prompted object or concept | GrabCut, Segment Anything (SAM) |

## Classical Methods
These use no labelled training data. They group pixels by intensity, colour, texture or edges, and remain useful for simple scenes, preprocessing, and when no training set exists.

### Thresholding
The simplest segmentation: pixels above a threshold $T$ are foreground (see [[Pixel-Level Operations]]).
- **Otsu's method** picks $T$ automatically from the histogram by maximizing the **between-class variance** of the two groups:

$$
\sigma_B^2(T) = \omega_0(T)\,\omega_1(T)\,\big(\mu_0(T) - \mu_1(T)\big)^2
$$

  where $\omega_0, \omega_1$ are the fractions of pixels below and above $T$ and $\mu_0, \mu_1$ their mean intensities. It works when the histogram has two clear peaks.
- **Adaptive (local) thresholding** computes a different $T$ for each neighbourhood (for example the local mean minus a constant), which handles uneven lighting such as shadows on a scanned page.

### Region-based
- **Region growing:** start from seed pixels and add neighbours whose intensity is close to the region's mean.
- **Split and merge:** recursively split the image into quadrants until each is uniform, then merge similar neighbours.
- **Watershed:** treat the gradient magnitude (see [[Image Gradients and the Sobel Operator]]) as a landscape and "flood" it from local minima; dams built where floods meet become boundaries. Plain watershed over-segments badly on noise, so it is usually run from **markers** (seeds placed by thresholding or distance transforms), a classic way to separate touching cells or coins.

### Clustering
- **k-means** in colour space (optionally with pixel coordinates added) groups pixels into $k$ colour clusters; simple, but $k$ must be chosen and regions need not be connected.
- **Mean shift** moves each pixel's feature vector toward the nearest density peak; the number of segments falls out of a bandwidth parameter instead of $k$.
- **Superpixels (SLIC):** k-means restricted to a local window in combined colour and position space, giving hundreds of compact, roughly equal-sized regions that follow edges. Superpixels are a common first step that reduces millions of pixels to a few hundred units for later processing.

### Graph-based
Pixels become nodes of a graph with edges weighted by similarity; segmentation becomes cutting the graph.
- **Felzenszwalb-Huttenlocher (2004):** fast greedy merging along the cheapest edges, with an adaptive threshold; used inside selective search, which generated proposals for the first R-CNN detector.
- **Normalized cuts (Shi and Malik, 2000):** split the graph so that the cut is cheap relative to the total connection of each side, avoiding the tiny isolated pieces a plain minimum cut favours; solved approximately as an eigenvector problem.
- **Graph cuts and GrabCut:** a minimum cut that balances a per-pixel foreground/background likelihood against a smoothness penalty across neighbouring pixels. **GrabCut** (2004) needs only a rough box from the user and iterates colour models; it is the classic "remove background" tool and is available as `cv2.grabCut`.

### Active contours
**Snakes** (Kass, Witkin and Terzopoulos, 1988) evolve a curve to minimize an energy that pulls it toward strong edges while keeping it smooth; **level-set** methods let the contour split and merge. Still used in medical imaging for refining outlines.

```python
import cv2, numpy as np

gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
T, mask = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)   # Otsu
adaptive = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_MEAN_C,
                                 cv2.THRESH_BINARY, 31, 5)                   # local

pixels = img.reshape(-1, 3).astype(np.float32)                                # k-means on colour
_, labels, centres = cv2.kmeans(pixels, 4, None,
    (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0), 3, cv2.KMEANS_PP_CENTERS)
segmented = centres[labels.flatten()].reshape(img.shape).astype(np.uint8)
```

**Limits of classical methods:** they group by appearance, not meaning. A person in a striped shirt splits into stripes, and a brown dog on brown grass merges with it. Knowing that a region is "a dog" requires learning from labelled examples.

## Deep Learning Methods
- **[[Semantic Segmentation]]:** fully convolutional encoder-decoder networks ([[U-Net]], DeepLab) that output a class score map the size of the input.
- **Instance segmentation:** usually detection plus a mask per box. **Mask R-CNN** adds a small mask head to the Faster R-CNN detector (see [[Object Detection]]); [[YOLO]] segmentation variants add mask coefficients to a one-stage head.
- **Panoptic segmentation** (Kirillov et al., 2019) unifies the two and introduced the **Panoptic Quality** metric (segment-matching quality times recognition quality). **Mask2Former** (2022) handles semantic, instance and panoptic segmentation with one architecture of masked-attention Transformer queries.
- **Promptable foundation models:** **Segment Anything (SAM, 2023)** was trained on SA-1B (about 11 million images and 1.1 billion masks) and segments any object from a point, box or mask prompt without retraining. **SAM 2** (2024) extends it to video with a memory of earlier frames. **SAM 3** (November 2025) adds *concept* prompts: given a short noun phrase ("yellow school bus") or example images, it detects, segments and tracks every instance of that concept.

## Evaluation
| Task | Metric |
| --- | --- |
| Semantic | Pixel accuracy, per-class and mean [[Intersection over Union]] (mIoU) |
| Binary / medical | IoU, Dice coefficient, boundary F-score or Hausdorff distance for outline accuracy |
| Instance | Mask AP (COCO-style average precision with mask IoU instead of box IoU) |
| Panoptic | Panoptic Quality (PQ) |

---
*Sources: Otsu, [A Threshold Selection Method from Gray-Level Histograms](https://doi.org/10.1109/TSMC.1979.4310076) (1979); Felzenszwalb and Huttenlocher, [Efficient Graph-Based Image Segmentation](https://cs.brown.edu/people/pfelzens/segment/) (IJCV 2004); Shi and Malik, [Normalized Cuts and Image Segmentation](https://people.eecs.berkeley.edu/~malik/papers/SM-ncut.pdf) (PAMI 2000); Rother, Kolmogorov and Blake, [GrabCut](https://dl.acm.org/doi/10.1145/1015706.1015720) (SIGGRAPH 2004); Achanta et al., [SLIC Superpixels](https://www.epfl.ch/labs/ivrl/research/slic-superpixels/) (PAMI 2012); Kass, Witkin and Terzopoulos, [Snakes](https://link.springer.com/article/10.1007/BF00133570) (IJCV 1988); He et al., [Mask R-CNN](https://arxiv.org/abs/1703.06870); Kirillov et al., [Panoptic Segmentation](https://arxiv.org/abs/1801.00868); Cheng et al., [Mask2Former](https://arxiv.org/abs/2112.01527); Kirillov et al., [Segment Anything](https://arxiv.org/abs/2304.02643); Ravi et al., [SAM 2](https://arxiv.org/abs/2408.00714); Meta, [SAM 3: Segment Anything with Concepts](https://arxiv.org/abs/2511.16719) and [announcement](https://ai.meta.com/blog/segment-anything-model-3); OpenCV, [Image Thresholding](https://docs.opencv.org/4.x/d7/d4d/tutorial_py_thresholding.html).*

*Related:* [[Semantic Segmentation]], [[U-Net]], [[Object Detection]], [[Intersection over Union]], [[Pixel-Level Operations]]
