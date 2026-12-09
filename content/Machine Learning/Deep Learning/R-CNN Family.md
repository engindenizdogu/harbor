---
title: R-CNN Family
tags: [machine-learning, deep-learning, computer-vision, object-detection, auto-captured]
draft: false
---
The **R-CNN family** (R-CNN, SPPnet, Fast R-CNN, Faster R-CNN, Mask R-CNN) is the line of **two-stage** [[Object Detection|object detectors]] that brought deep learning to detection between 2014 and 2017: first propose regions that may hold an object, then classify and refine each one. It came just before [[YOLO]], which collapsed both stages into one pass. This note also covers the hand-crafted detectors that came before them.

```mermaid
timeline
    2001 : Viola-Jones face detector
    2005 : HOG + linear SVM for pedestrians
    2008 : Deformable Part Models
    2013 : OverFeat sliding-window CNN
    2014 : R-CNN and SPPnet
    2015 : Fast R-CNN and Faster R-CNN
    2016 : YOLO and SSD, one-stage
    2017 : Mask R-CNN and FPN
```

## Before Deep Learning: Sliding Windows
A classifier that answers "is there an object in this patch?" becomes a detector by sliding it over every position and scale of an [[Image Pyramids|image pyramid]], then merging overlapping hits with [[Non-Maximum Suppression]]. The challenge was making the classifier both accurate and fast enough to run hundreds of thousands of times per image.

- **Viola-Jones (2001):** real-time face detection. Thousands of simple Haar-like features (differences of rectangle sums, each computed in constant time with [[Integral Images]]), AdaBoost to select the few that matter, and an **attention cascade** that rejects most background windows after only a handful of features. It ran at about 15 frames per second on a 2001 desktop CPU and shipped in cameras for a decade.
- **HOG + SVM (Dalal and Triggs, 2005):** histograms of gradient orientations (see [[Image Gradients and the Sobel Operator]]) over small cells, normalized over blocks, fed to a linear SVM. Became the standard pedestrian detector.
- **Deformable Part Models (DPM, Felzenszwalb et al., 2008 to 2010):** an object is a coarse HOG "root" template plus parts that may shift relative to it at a learned cost, which handles articulated poses. DPM dominated the PASCAL VOC challenge until 2012.
- **OverFeat (2013):** ran a CNN as a sliding window efficiently by computing it convolutionally over the whole image, and regressed boxes; it won the 2013 ImageNet localization task. It showed CNN features worked for detection but still scored dense windows.

The ceiling of this era was the features: hand-designed gradients and rectangles. After [[AlexNet]] showed in 2012 that learned CNN features were far better for classification, the question was how to use them for detection without running a CNN on every window.

## R-CNN (2014)
"Regions with CNN features" (Girshick, Donahue, Darrell and Malik) answered it by scoring only a few thousand plausible regions.
1. **Region proposals:** **selective search** generates about 2,000 class-agnostic candidate boxes per image by hierarchically merging similar superpixels (see [[Image Segmentation]]).
2. **Warp:** each proposal is cropped and resized to 227 x 227, ignoring aspect ratio.
3. **Features:** a CNN pretrained on ImageNet and fine-tuned on detection extracts a 4,096-dimensional feature per region.
4. **Classify:** one linear SVM per class scores each feature vector.
5. **Box regression:** a linear regressor per class refines the proposal's position and size, using the offsets described in [[Object Detection]].
6. **NMS** per class removes duplicates.

**Impact:** 53.3% mAP on PASCAL VOC 2012, a relative improvement of more than 30% over the previous best, which ended the DPM era. It also established **pretrain on ImageNet, fine-tune on the target task** as standard practice when labelled data is scarce.

**Problems:**
- **Slow:** the CNN runs separately on every proposal, about 2,000 forward passes per image (about 47 seconds per image with a VGG16 backbone on a GPU).
- **Multi-stage training:** fine-tune the CNN, then train SVMs on cached features (hundreds of gigabytes on disk), then train the box regressors; nothing is optimized jointly.
- **Fixed proposals:** selective search is a hand-designed CPU algorithm that the network cannot improve.

## SPPnet (2014)
He, Zhang, Ren and Sun ran the convolutional layers **once** on the whole image and cut each proposal out of the shared feature map. **Spatial pyramid pooling** pooled each region into a fixed set of bins (for example 1 x 1, 2 x 2 and 4 x 4) so any region size yields a fixed-length vector for the fully connected layers. Detection became 24 to 102 times faster than R-CNN at similar accuracy, but training was still multi-stage and the layers below the pyramid could not be fine-tuned.

## Fast R-CNN (2015)
Girshick made the second stage a single network trained end to end:
- Shared convolutional features for the whole image, as in SPPnet.
- **RoI pooling:** divide each proposal's area on the feature map into a fixed grid (7 x 7) and max-pool each cell, a single-level version of spatial pyramid pooling that gradients can pass through.
- Two sibling output layers: a softmax over $K + 1$ classes (including background), replacing the SVMs, and per-class box regression.
- A **multi-task loss**, classification cross-entropy plus a **smooth L1** box loss that is less sensitive to outliers than squared error:

$$
\text{smooth}_{L1}(x) = \begin{cases} 0.5x^2 & |x| < 1 \\ |x| - 0.5 & \text{otherwise} \end{cases}
$$

With VGG16 it trained 9 times faster and tested 213 times faster than R-CNN, with higher accuracy (66% mAP on VOC 2012). The remaining bottleneck was selective search itself, about 2 seconds per image on a CPU.

## Faster R-CNN (2015)
Ren, He, Girshick and Sun replaced selective search with a learned **Region Proposal Network (RPN)** that shares the backbone's features.
- At every position of the feature map, the RPN looks at $k = 9$ **anchors** (3 scales x 3 aspect ratios) and predicts, for each, an "objectness" score and box offsets.
- Anchors with IoU above 0.7 with a ground-truth box are positives, below 0.3 negatives (see [[Intersection over Union]]).
- The top proposals (about 300 after NMS) go to a Fast R-CNN head.

Proposals now cost about 10 ms instead of 2 seconds; the whole system ran at about **5 frames per second** with VGG16 and reached 73.2% mAP on VOC 2007. It made detection a single neural network and introduced anchors, which most detectors used for the next seven years.

## After Faster R-CNN
- **Feature Pyramid Network (FPN, 2017):** a top-down path with lateral connections gives strong features at every scale; RPN and RoI heads pick the pyramid level by object size. Large gains on small objects.
- **Mask R-CNN (2017):** adds a parallel branch that predicts a 28 x 28 binary mask per RoI, giving **instance segmentation** (see [[Image Segmentation]]). Replaces RoI pooling with **RoIAlign**, which samples the feature map with bilinear interpolation instead of rounding box coordinates to the grid; the rounding error was small for boxes but ruinous for masks.
- **Cascade R-CNN (2018):** a sequence of heads trained with rising IoU thresholds (0.5, 0.6, 0.7), each refining the previous head's boxes, for more precise localization.

## Summary
| Model | Proposals | Features | Classifier | Test speed (approx.) |
| --- | --- | --- | --- | --- |
| R-CNN | Selective search (~2,000) | CNN per region | SVMs | ~47 s / image |
| SPPnet | Selective search | Shared, spatial pyramid pooling | SVMs | Seconds (mostly proposals) |
| Fast R-CNN | Selective search | Shared, RoI pooling | Softmax, joint training | ~2 s / image incl. proposals |
| Faster R-CNN | RPN on shared features | Shared | Softmax | ~0.2 s / image (5 fps) |
| YOLO (2016) | None, grid predicts boxes directly | Shared | Softmax per cell | ~0.02 s / image (45 fps) |

Each step removed a bottleneck: per-region CNN passes, then multi-stage training, then hand-designed proposals. [[YOLO]] and SSD removed the remaining one, the per-region second stage, trading some accuracy for real-time speed; RetinaNet's focal loss then closed most of the accuracy gap.

---
*Sources: Viola and Jones, [Rapid Object Detection using a Boosted Cascade of Simple Features](https://www.cs.cmu.edu/~efros/courses/LBMV07/Papers/viola-cvpr-01.pdf) (CVPR 2001); Dalal and Triggs, [Histograms of Oriented Gradients for Human Detection](https://www.cs.princeton.edu/courses/archive/fall19/cos429/papers/Dalal-cvpr05.pdf) (CVPR 2005); Felzenszwalb et al., [Object Detection with Discriminatively Trained Part-Based Models](https://cs.brown.edu/people/pfelzens/papers/lsvm-pami.pdf) (PAMI 2010); Sermanet et al., [OverFeat](https://arxiv.org/abs/1312.6229); Uijlings et al., [Selective Search for Object Recognition](https://link.springer.com/article/10.1007/s11263-013-0620-5) (IJCV 2013); Girshick et al., [R-CNN](https://arxiv.org/abs/1311.2524) (CVPR 2014); He et al., [SPPnet](https://arxiv.org/abs/1406.4729); Girshick, [Fast R-CNN](https://arxiv.org/abs/1504.08083) (ICCV 2015); Ren et al., [Faster R-CNN](https://arxiv.org/abs/1506.01497) (NeurIPS 2015); Lin et al., [FPN](https://arxiv.org/abs/1612.03144); He et al., [Mask R-CNN](https://arxiv.org/abs/1703.06870); Cai and Vasconcelos, [Cascade R-CNN](https://arxiv.org/abs/1712.00726).*

*Related:* [[Object Detection]], [[YOLO]], [[History of Image Classification]], [[Integral Images]], [[Non-Maximum Suppression]]
