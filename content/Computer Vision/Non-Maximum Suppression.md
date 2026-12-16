---
title: Non-Maximum Suppression
tags: [computer-vision, object-detection, template-matching, auto-captured]
draft: false
---
**Non-maximum suppression (NMS)** keeps only the strongest response in each neighbourhood and discards (suppresses) the weaker ones around it. A detector rarely fires once per object: nearby windows or boxes all score highly, so without NMS one object produces a cluster of duplicate detections.

## Two Common Forms

| Form | Input | Rule |
| ---- | ----- | ---- |
| **Score map** (template matching, edges, corners) | A 2D map of scores, one per window position | Keep a pixel only if it is the maximum within its neighbourhood and above a threshold |
| **Bounding boxes** (object detection) | A list of boxes with confidence scores | Keep the top box, drop boxes that overlap it too much, repeat |

### On a score map

This is the general fix for multiple instances in [[Multi-Scale Template Matching]]: compute the **score map** for the whole image, **threshold** it, then keep one detection per **local peak**.

```mermaid
flowchart LR
    A[Score map] --> B[Threshold: drop weak scores]
    B --> C[Keep local maxima in a radius r]
    C --> D[One detection per instance]
```

The radius should be about the template size, so two detections cannot sit on the same object.

**Corner response maps** use the smallest case: compare each pixel with its 8 neighbours in a $3 \times 3$ window and keep it only if it is the maximum and above a relative threshold. Corners are isolated points, so a window this small is enough. With `>=` the ties on a flat plateau are all kept, while a strict `>` would drop them all, so the choice decides what happens to equal neighbours ([[Harris Corner Detector]]). Edge detectors use the same idea along the gradient direction to thin edges to one pixel ([[Canny Edge Detector]]), and blob detectors extend it to a $3 \times 3 \times 3$ neighbourhood across position and scale ([[Scale Space and Difference of Gaussians]]).

### On bounding boxes (greedy NMS)

Overlap is measured by **intersection over union**:

$$\text{IoU}(A, B) = \frac{|A \cap B|}{|A \cup B|}$$

Run separately for each class:

1. Drop boxes below a confidence threshold.
2. Sort the rest by confidence score.
3. Take the best box and add it to the output.
4. Remove every remaining box whose IoU with it exceeds the NMS threshold (commonly 0.45 to 0.7).
5. Repeat with the next best remaining box until none are left.

It is the same principle as score-map NMS (keep the local maximum, suppress its neighbours), except that "neighbour" is defined by IoU instead of pixel adjacency ([[Intersection over Union]]).

**Example** (boxes as $(x_1, y_1, x_2, y_2)$, NMS threshold 0.5):

| Box | Coordinates | Score |
| --- | ----------- | ----- |
| A | (10, 10, 50, 50) | 0.95 |
| B | (12, 12, 52, 52) | 0.90 |
| D | (100, 100, 140, 140) | 0.80 |
| C | (30, 30, 70, 70) | 0.75 |
| E | (32, 28, 72, 68) | 0.60 |

Overlaps: IoU(A, B) $= 1444 / 1756 = 0.82$, IoU(A, C) $= 400 / 2800 = 0.14$, IoU(C, E) $= 0.82$, and D overlaps nothing.

1. Keep **A**, remove B (0.82). C and E overlap A by only about 0.14, so they stay.
2. Keep **D**.
3. Keep **C**, remove E (0.82).

The output is A, D and C. A and C overlap, but not enough to be duplicates, so they are treated as two different objects.

**Limitation:** a fixed threshold can wrongly suppress a genuine neighbour in crowded scenes, since overlap is treated as all-or-nothing.

### Variants

| Variant | Change |
| ------- | ------ |
| **Soft-NMS** | Decays the scores of overlapping boxes instead of deleting them, for example $s \leftarrow s \cdot e^{-\text{IoU}^2 / \sigma}$, which helps in crowded scenes |
| **Class-agnostic NMS** | Runs across all classes at once, removing two different labels on the same object |
| **Batched per-class NMS** | Offsets each box by a class-dependent amount so boxes of different classes never overlap, then runs a single NMS call |
| **DIoU-NMS** | Adds the distance between box centres to the overlap test, so close but offset boxes survive |
| **NMS-free detectors** | DETR and YOLOv10 use one-to-one label assignment during training, so each object gets a single prediction and no duplicates need removing ([[Object Detection]]) |

## Versus "Remove and Repeat"

A simpler alternative is **greedy remove-and-repeat**: find the best match, zero out its window, search again. That is NMS in spirit, but it needs the number of instances in advance and re-runs the whole search each time. Score-map NMS runs the search once.

Code for both forms: [[Template Matching Snippets]].

*Sources: [Datature glossary: Non-Maximum Suppression](https://datature.io/glossary/non-maximum-suppression-nms); [Hosang et al., Learning non-maximum suppression](https://arxiv.org/pdf/1705.02950); [Soft-NMS (Bodla et al. 2017)](https://arxiv.org/abs/1704.04503); [DETR (Carion et al. 2020)](https://arxiv.org/abs/2005.12872); [YOLOv10 (Wang et al. 2024)](https://arxiv.org/abs/2405.14458).*

---
*Related:* [[Computer Vision MOC]], [[Template Matching]], [[Multi-Scale Template Matching]], [[Harris Corner Detector]], [[Object Detection]], [[YOLO]], [[Corner Detection Snippets]]
