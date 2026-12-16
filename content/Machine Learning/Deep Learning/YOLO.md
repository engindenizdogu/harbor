---
title: YOLO
tags: [machine-learning, deep-learning, computer-vision, object-detection, auto-captured]
draft: false
---
**YOLO** ("You Only Look Once", Redmon, Divvala, Girshick and Farhadi, 2016) is a family of one-stage, real-time [[Object Detection|object detectors]]. Instead of proposing regions and classifying each one, YOLO looks at the whole image once and predicts all boxes and classes in a single forward pass. It is the default choice when detection must run on video, on a phone, or on an embedded device.

**What came before:** sliding-window detectors (Viola-Jones, HOG, DPM) and then the two-stage [[R-CNN Family]], whose fastest member, Faster R-CNN, ran at about 5 fps. YOLO's speed came from dropping the per-region second stage entirely.

## The Original Idea (YOLOv1)
Detection is treated as a single regression problem from pixels to a fixed-size output tensor.
- The 448 x 448 input is divided into an $S \times S$ grid ($S = 7$).
- The cell that contains an object's **centre** is responsible for detecting it.
- Each cell predicts $B = 2$ boxes, each with $(x, y, w, h)$ and a **confidence** $= \Pr(\text{object}) \times \mathrm{IoU}$ with the true box, plus one set of $C$ class probabilities shared by the cell.
- Output size: $S \times S \times (5B + C) = 7 \times 7 \times 30$ for the 20 PASCAL VOC classes.
- At test time, class-specific scores are the class probability times the box confidence; low scores are thresholded and duplicates removed with [[Non-Maximum Suppression]].

The network was a 24-layer CNN followed by 2 fully connected layers. It ran at **45 fps** (a smaller "Fast YOLO" at 155 fps) with 63.4 mAP on VOC 2007, about twice the accuracy of earlier real-time systems, though behind Faster R-CNN.

### The loss
A sum of squared errors over the grid, with two weights to fix its imbalances:

$$
\begin{aligned}
\mathcal{L} =\; & \lambda_{\text{coord}} \sum_{i,j} \mathbb{1}_{ij}^{\text{obj}} \left[ (x_i - \hat{x}_i)^2 + (y_i - \hat{y}_i)^2 + (\sqrt{w_i} - \sqrt{\hat{w}_i})^2 + (\sqrt{h_i} - \sqrt{\hat{h}_i})^2 \right] \\
& + \sum_{i,j} \mathbb{1}_{ij}^{\text{obj}} (C_i - \hat{C}_i)^2 + \lambda_{\text{noobj}} \sum_{i,j} \mathbb{1}_{ij}^{\text{noobj}} (C_i - \hat{C}_i)^2 \\
& + \sum_{i} \mathbb{1}_{i}^{\text{obj}} \sum_{c} (p_i(c) - \hat{p}_i(c))^2
\end{aligned}
$$

- $\lambda_{\text{coord}} = 5$ boosts the box terms; $\lambda_{\text{noobj}} = 0.5$ shrinks the confidence loss for the many empty cells, which would otherwise swamp the gradient.
- Square roots of width and height make an error of a few pixels matter more on a small box than on a large one.
- $\mathbb{1}_{ij}^{\text{obj}}$ selects the one predictor in cell $i$ whose box has the highest IoU with the object.

### Strengths and limits
- **Global context:** it sees the whole image, so it makes fewer background false positives than region-based methods.
- **Speed:** one network, one pass.
- **Spatial constraint:** each cell predicts only two boxes and one class, so groups of small objects (a flock of birds) are missed.
- **Coarse localization:** the 7 x 7 grid and downsampled features give less precise boxes, especially for small objects.

Later versions attacked exactly these limits.

## Version History
Versions after v3 come from different groups; the number does not mean a single lineage.

| Version           | Year    | Authors                           | Key changes                                                                                                                                                |
| ----------------- | ------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| YOLOv2 / YOLO9000 | 2016    | Redmon, Farhadi                   | Batch norm, **anchor boxes** with sizes from k-means on the training boxes, Darknet-19, multi-scale training                                               |
| YOLOv3            | 2018    | Redmon, Farhadi                   | Darknet-53 with residual blocks, predictions at **3 scales** (FPN-like), independent logistic class outputs                                                |
| YOLOv4            | 2020    | Bochkovskiy, Wang, Liao           | CSPDarknet53, SPP, PANet neck, mosaic augmentation, a systematic "bag of freebies"                                                                         |
| YOLOv5            | 2020    | Ultralytics                       | PyTorch implementation, easy training and export; no paper                                                                                                 |
| YOLOX             | 2021    | Megvii                            | **Anchor-free**, decoupled classification and box heads, SimOTA assignment                                                                                 |
| YOLOv6 / YOLOv7   | 2022    | Meituan / Wang, Bochkovskiy, Liao | Industrial deployment focus; E-ELAN, re-parameterized blocks                                                                                               |
| YOLOv8            | 2023    | Ultralytics                       | Anchor-free, decoupled head; one framework for detection, segmentation, pose and classification                                                            |
| YOLOv9            | 2024    | Wang, Yeh, Liao                   | Programmable gradient information (PGI) and the GELAN backbone                                                                                             |
| YOLOv10           | 2024    | Tsinghua                          | **NMS-free** via consistent dual assignments: a one-to-many head for rich training signal, a one-to-one head for inference                                 |
| YOLO11            | 2024    | Ultralytics                       | Refined backbone and attention blocks, fewer parameters for similar accuracy                                                                               |
| YOLOv12           | 2025    | Tian, Ye, Doermann                | **Attention-centric**: area attention and FlashAttention at CNN-like speed; YOLOv12-N 40.6% COCO mAP at 1.64 ms on a T4 GPU                                |
| YOLO26            | 2025-26 | Ultralytics                       | Native NMS-free end-to-end inference, Distribution Focal Loss removed, aimed at edge and low-power devices; unveiled September 2025, launched January 2026 |

## Anatomy of a Modern YOLO
- **Backbone:** a CNN (CSP-style blocks in most versions, attention in v12) that extracts features at strides 8, 16 and 32.
- **Neck:** an FPN plus PAN that mixes features top-down and bottom-up so each scale sees both detail and context.
- **Head:** at every location of each scale, predicts class scores and a box, usually **anchor-free** and **decoupled** (separate branches for classification and regression, which otherwise compete).
- **Training tricks:** mosaic and mixup augmentation, task-aligned label assignment, IoU-based box losses (CIoU), exponential moving average of weights.
- **Post-processing:** confidence threshold plus NMS, or nothing for NMS-free versions.

## Using YOLO in Practice
The Ultralytics package wraps training, validation and export:

```python
from ultralytics import YOLO

model = YOLO("yolo11n.pt")                  # pretrained on COCO (80 classes)
results = model("street.jpg", conf=0.25)    # inference
for box in results[0].boxes:
    print(box.cls, box.conf, box.xyxy)      # class id, score, corners

# Fine-tune on a custom dataset described by a YAML file (image paths + class names)
model.train(data="my_data.yaml", epochs=100, imgsz=640)
model.export(format="onnx")                 # or "engine" (TensorRT), "coreml", "tflite"
```

Labels use the YOLO text format: one line per object, `class x_center y_center width height`, all normalized to [0, 1]. Sizes go from nano (n) to extra large (x); start small and scale up only if accuracy is short. Ultralytics code is AGPL-3.0, which matters for commercial use; Apache-licensed alternatives include YOLOX and RT-DETR.

---
*Sources: Redmon et al., [You Only Look Once](https://arxiv.org/abs/1506.02640) (CVPR 2016); Redmon and Farhadi, [YOLO9000](https://arxiv.org/abs/1612.08242) and [YOLOv3](https://arxiv.org/abs/1804.02767); Bochkovskiy et al., [YOLOv4](https://arxiv.org/abs/2004.10934); Ge et al., [YOLOX](https://arxiv.org/abs/2107.08430); Wang et al., [YOLOv7](https://arxiv.org/abs/2207.02696) and [YOLOv9](https://arxiv.org/abs/2402.13616); Wang et al., [YOLOv10](https://arxiv.org/abs/2405.14458); Tian et al., [YOLOv12](https://arxiv.org/abs/2502.12524); Ultralytics, [Why YOLO26 removes NMS](https://www.ultralytics.com/blog/why-ultralytics-yolo26-removes-nms-and-how-that-changes-deployment) and [YOLO26 launch announcement](https://www.businesswire.com/news/home/20260114168538/en); [Ultralytics documentation](https://docs.ultralytics.com/).*

*Related:* [[Object Detection]], [[R-CNN Family]], [[Non-Maximum Suppression]], [[Intersection over Union]], [[Convolutional Neural Networks]]
