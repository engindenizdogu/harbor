---
title: Object Detection
tags: [machine-learning, deep-learning, computer-vision, object-detection, auto-captured]
draft: false
---
**Object detection** finds every object of interest in an image and returns, for each one, a **bounding box**, a **class label** and a **confidence score**. It sits between image classification (one label per image) and segmentation (a label per pixel; see [[Image Segmentation]]). Detectors power self-driving perception, retail shelf scanning, medical lesion finding, video analytics and robot grasping.

## The Problem
A detector must answer *what* and *where* for an unknown number of objects, at many sizes, some overlapping. That raises four design questions that every family below answers differently:
1. **Where to look:** which candidate locations and shapes to score.
2. **How to describe a box:** usually centre $(x, y)$, width and height $(w, h)$, or two corners $(x_1, y_1, x_2, y_2)$.
3. **Which prediction is responsible for which object** during training (label assignment).
4. **How to remove duplicates** at inference, usually [[Non-Maximum Suppression]].

### Anchors and box regression
Most detectors from 2015 to 2022 predicted boxes as offsets from **anchors** (also called priors or default boxes): fixed reference boxes of several sizes and aspect ratios tiled over the image. For an anchor with centre $(x_a, y_a)$ and size $(w_a, h_a)$, the network predicts offsets $(t_x, t_y, t_w, t_h)$:

$$
\begin{aligned}
x &= x_a + t_x w_a, & y &= y_a + t_y h_a \\
w &= w_a e^{t_w}, & h &= h_a e^{t_h}
\end{aligned}
$$

The log scale for width and height makes the regression target symmetric for growing and shrinking. **Anchor-free** detectors (FCOS, CenterNet, recent YOLOs) drop anchors and predict boxes directly from each feature-map location, removing the anchor sizes as hyperparameters.

## Detector Families

```mermaid
flowchart TB
    subgraph Two-stage
    A1[Image] --> B1[Backbone CNN]
    B1 --> C1[Region proposals<br/>RPN]
    C1 --> D1[RoI pooling<br/>per proposal]
    D1 --> E1[Classify + refine box]
    end
    subgraph One-stage
    A2[Image] --> B2[Backbone + neck]
    B2 --> E2[Dense head: class + box<br/>at every location]
    end
    E1 --> N[NMS]
    E2 --> N
```

### Two-stage detectors: the R-CNN family
First propose regions that probably contain an object, then classify and refine each one. The full story, including the hand-crafted detectors before them, is in [[R-CNN Family]].
- **R-CNN (2014):** about 2,000 proposals from selective search (a classical grouping algorithm), each cropped, warped and passed through a CNN separately, then classified with SVMs. Accurate for its time but very slow, since the CNN ran thousands of times per image.
- **Fast R-CNN (2015):** run the CNN once on the whole image, then cut each proposal out of the shared feature map with **RoI pooling**. Training became a single network with a classification and a box-regression loss.
- **Faster R-CNN (2015):** replaced selective search with a learned **Region Proposal Network** that scores anchors (3 scales x 3 aspect ratios per location) on the same features, making the whole pipeline a neural network running at about 5 frames per second.
- **Feature Pyramid Network (FPN, 2017):** builds a top-down pyramid of features so small objects are detected on high-resolution maps and large ones on coarse maps; now standard in almost every detector.
- **Mask R-CNN (2017):** adds a small mask branch for [[Image Segmentation|instance segmentation]] and replaces RoI pooling with RoIAlign (bilinear sampling, no rounding), which matters for pixel-accurate masks.

### One-stage detectors
Skip the proposal step and predict classes and boxes densely in one pass. Faster and simpler, historically less accurate.
- **[[YOLO]] (2016):** splits the image into a grid; each cell predicts boxes and class probabilities directly. The first truly real-time detector (45 fps).
- **SSD (2016):** predicts from default boxes on several feature maps of different resolutions, so different layers handle different object sizes; SSD300 reached 74.3 mAP on PASCAL VOC 2007 at 59 fps.
- **RetinaNet (2017):** showed that the accuracy gap came from **class imbalance**: a dense detector scores ~100,000 locations, almost all easy background. **Focal loss** (see [[Loss Functions]]) down-weights easy examples, and a one-stage detector matched two-stage accuracy for the first time.
- **Anchor-free (2019):** FCOS predicts, at each location inside an object, the distances to the four box edges; CenterNet ("Objects as Points") predicts a heatmap of object centres plus a size at each peak.

### Transformer detectors
- **DETR (2020):** a CNN backbone plus a Transformer encoder-decoder (see [[Attention & Transformers]]) with a fixed set of learned "object queries", each of which outputs one box or "no object". Training uses **Hungarian matching** to pair each ground-truth object with exactly one prediction, so there are no anchors and no NMS. Its weakness was slow convergence (hundreds of epochs) and poor small-object accuracy.
- **Deformable DETR (2021)** attends only to a few sampled points per query, converging about 10x faster. **RT-DETR (2023)** made DETR-style detection real-time and competitive with YOLO.
- **Open-vocabulary detectors** such as OWL-ViT, Grounding DINO and YOLO-World take a text prompt and detect classes never seen in the training labels, by aligning box features with a language model's text embeddings (the idea behind CLIP).

### Comparison
| Family | Speed | Strength | Weakness |
| --- | --- | --- | --- |
| Two-stage (Faster/Mask R-CNN) | Slower | Accurate, strong on small and crowded objects, easy to add masks | Complex pipeline, harder to deploy on edge devices |
| One-stage (YOLO, SSD, RetinaNet) | Real-time | Simple, fast, easy to export | Needs focal loss or careful assignment for imbalance |
| Transformer (DETR, RT-DETR) | Moderate to real-time | End-to-end, no NMS or anchors | Data- and compute-hungry training |

## Training: Label Assignment
For every ground-truth box, training must decide which predictions are "positives" responsible for it:
- **IoU-based:** an anchor is positive if its [[Intersection over Union|IoU]] with a ground-truth box exceeds a threshold (e.g. 0.5 or 0.7), negative below a lower threshold, ignored in between.
- **Centre-based:** locations inside (or near the centre of) the box are positives (FCOS, YOLO).
- **Dynamic:** pick the predictions that currently fit best by a combined classification and localization cost (ATSS, SimOTA, task-aligned assignment in recent YOLOs).
- **One-to-one:** exactly one prediction per object (DETR's Hungarian matching, YOLOv10's one-to-one head). Since only one prediction fires per object, duplicate removal is no longer needed.

The loss sums a **classification** term (cross-entropy or focal), a **box** term (L1, smooth L1, or an IoU-based loss such as GIoU, DIoU or CIoU, which stay informative when boxes do not overlap), and often an **objectness** or quality term.

## Inference: Removing Duplicates
Dense detectors fire many overlapping boxes per object. Standard **NMS** keeps the highest-scoring box and removes others of the same class whose IoU with it exceeds a threshold (often 0.45 to 0.7), then repeats. Soft-NMS lowers neighbours' scores instead of deleting them, which helps in crowds, and class-agnostic NMS removes two different labels on one object. A step-by-step worked example and more variants are in [[Non-Maximum Suppression]]. NMS-free designs (DETR, YOLOv10, YOLO26) avoid it, which simplifies deployment and makes latency predictable.

## Evaluation: Average Precision
1. For one class, sort all detections by confidence.
2. Walk down the list: a detection is a **true positive** if its IoU with a not-yet-matched ground-truth box is at least the threshold; otherwise it is a false positive (including duplicates).
3. This traces a precision-recall curve; **AP** is the area under it (with interpolation).
4. **mAP** averages AP over classes.

| Benchmark | Threshold | Notes |
| --- | --- | --- |
| PASCAL VOC | IoU 0.5 ("AP50") | 20 classes; lenient on localization. |
| COCO | Mean over IoU 0.50, 0.55, ..., 0.95 ("AP" or "mAP@[.5:.95]") | 80 classes; rewards precise boxes; also reports AP for small, medium and large objects. |

Report latency (ms per image on named hardware) alongside mAP: the speed-accuracy trade-off is the main axis on which detectors are compared.

## Datasets
- **PASCAL VOC** (2005 to 2012): 20 everyday classes; the benchmark of the R-CNN era.
- **MS COCO** (2014): 80 classes, about 118,000 training and 5,000 validation images with boxes and instance masks; the standard today.
- **Open Images** (Google): about 600 box classes over millions of images. **LVIS:** over 1,000 classes with a long tail of rare ones.
- **Objects365**, **CrowdHuman** (dense pedestrians), and domain sets such as KITTI and nuScenes (driving) and DOTA (aerial, rotated boxes).

## Choosing a Detector
- **Real-time or edge:** a recent [[YOLO]] or RT-DETR, exported to ONNX or TensorRT.
- **Highest accuracy, offline:** a large DETR-family model or a two-stage detector with a strong backbone.
- **Need masks too:** Mask R-CNN, or a YOLO segmentation variant.
- **Classes not in any dataset:** an open-vocabulary detector, or fine-tune a pretrained detector on a few hundred labelled images per class.

---
*Sources: Girshick et al., [R-CNN](https://arxiv.org/abs/1311.2524); Girshick, [Fast R-CNN](https://arxiv.org/abs/1504.08083); Ren et al., [Faster R-CNN](https://arxiv.org/abs/1506.01497); Lin et al., [Feature Pyramid Networks](https://arxiv.org/abs/1612.03144); He et al., [Mask R-CNN](https://arxiv.org/abs/1703.06870); Redmon et al., [YOLO](https://arxiv.org/abs/1506.02640); Liu et al., [SSD](https://arxiv.org/abs/1512.02325); Lin et al., [Focal Loss for Dense Object Detection](https://arxiv.org/abs/1708.02002); Tian et al., [FCOS](https://arxiv.org/abs/1904.01355); Zhou et al., [Objects as Points](https://arxiv.org/abs/1904.07850); Carion et al., [DETR](https://arxiv.org/abs/2005.12872); Zhu et al., [Deformable DETR](https://arxiv.org/abs/2010.04159); Zhao et al., [RT-DETR](https://arxiv.org/abs/2304.08069); Wang et al., [YOLOv10](https://arxiv.org/abs/2405.14458); Rezatofighi et al., [Generalized IoU](https://arxiv.org/abs/1902.09630); [COCO detection evaluation](https://cocodataset.org/#detection-eval).*

*Related:* [[R-CNN Family]], [[YOLO]], [[Intersection over Union]], [[Non-Maximum Suppression]], [[Image Segmentation]], [[Convolutional Neural Networks]]
