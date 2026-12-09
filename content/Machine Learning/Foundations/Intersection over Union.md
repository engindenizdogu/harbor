---
title: Intersection over Union
tags: [machine-learning, evaluation, computer-vision, segmentation, auto-captured]
draft: false
---
**Intersection over Union** (IoU), also called the **Jaccard index**, measures how well a predicted region overlaps the true one: the size of their overlap divided by the size of their union. It is the standard metric for segmentation and object detection because, unlike accuracy, it ignores the large, easy background.

## Definition
For a predicted set of pixels $A$ and a ground-truth set $B$:

$$
\mathrm{IoU}(A, B) = \frac{|A \cap B|}{|A \cup B|}
$$

IoU is 1 for a perfect match and 0 when the regions do not touch. For boxes in object detection, $A$ and $B$ are rectangles and the sizes are areas.

## From a Confusion Matrix
For one class, count pixels into true positives (TP), false positives (FP), false negatives (FN) and true negatives (TN), as in [[Metrics and Model Evaluation]]. The intersection is TP; the union is everything that is that class in the prediction, the truth, or both:

$$
\mathrm{IoU} = \frac{TP}{TP + FP + FN}
$$

True negatives do not appear. That is the point: in an image that is 70% background, a model gets 70% pixel accuracy by predicting background everywhere, yet its foreground IoU is 0.

**Check the layout.** Conventions differ: scikit-learn's `confusion_matrix` puts the true class on the rows and the prediction on the columns; some course code and papers do the reverse. Name the cells explicitly before computing anything.

## Related Metrics
| Metric | Formula | Notes |
| --- | --- | --- |
| Pixel accuracy | $(TP + TN) / \text{all}$ | Inflated by the majority class. |
| IoU (Jaccard) | $TP / (TP + FP + FN)$ | Ignores true negatives. |
| Dice (F1) | $2TP / (2TP + FP + FN)$ | Same ranking as IoU; $\mathrm{Dice} = 2\,\mathrm{IoU} / (1 + \mathrm{IoU})$, so it is always at least as large. Common in medical imaging. |
| Mean IoU (mIoU) | Average of per-class IoU | The headline number for multi-class segmentation (PASCAL VOC, Cityscapes, ADE20K). Every class counts equally, however rare. |
| Frequency-weighted IoU | Per-class IoU weighted by class frequency | Closer to pixel accuracy; hides rare-class failures. |

**Aggregation matters.** Summing TP, FP and FN over the whole dataset and then dividing (dataset IoU) is not the same as averaging per-image IoU: the first is dominated by large objects, the second punishes misses on small ones.

## IoU in Object Detection
- **Matching:** a predicted box counts as correct if its IoU with a ground-truth box is above a threshold, traditionally 0.5 (PASCAL VOC). COCO averages mean average precision over thresholds from 0.5 to 0.95.
- **[[Non-Maximum Suppression]]:** among overlapping boxes, keep the highest-scoring one and drop others whose IoU with it exceeds a threshold.

## IoU as a Loss
IoU itself is not differentiable over hard labels, but "soft" versions computed on predicted probabilities are, and are used as losses (soft Dice, Lovász-softmax) when foreground is rare. See the Dice and IoU section of [[Loss Functions]].

## Example: Binary Foreground Segmentation
A small U-Net (see [[U-Net and Semantic Segmentation]]) evaluated on about 187 million validation pixels gave these shares:

| | True background | True foreground |
| --- | --- | --- |
| Predicted background | TN = 54.16% | FN = 6.71% |
| Predicted foreground | FP = 12.39% | TP = 26.73% |

$$
\begin{aligned}
\text{Accuracy} &= 54.16 + 26.73 = 80.9\% \\
\mathrm{IoU} &= \frac{26.73}{26.73 + 12.39 + 6.71} = 0.583 \\
\mathrm{Dice} &= \frac{2 \times 26.73}{2 \times 26.73 + 12.39 + 6.71} = 0.737
\end{aligned}
$$

Background is 66.6% of the pixels, so the all-background baseline already scores 66.6% accuracy with an IoU of 0. The 14-point accuracy gain looks modest; the IoU shows the model actually found most of the foreground.

---
*Sources: Everingham et al., [The PASCAL Visual Object Classes Challenge](http://host.robots.ox.ac.uk/pascal/VOC/pubs/everingham10.pdf) (IJCV 2010), for the IoU segmentation and 0.5 detection criteria; [COCO detection evaluation](https://cocodataset.org/#detection-eval); Berman, Rannen Triki and Blaschko, [The Lovász-Softmax Loss](https://arxiv.org/abs/1705.08790) (CVPR 2018); scikit-learn, [confusion_matrix](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html).*

*Related:* [[Metrics and Model Evaluation]], [[ROC and AUC Curves]], [[U-Net and Semantic Segmentation]], [[Non-Maximum Suppression]]
