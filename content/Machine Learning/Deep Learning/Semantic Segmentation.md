---
title: Semantic Segmentation
tags: [machine-learning, deep-learning, computer-vision, segmentation, auto-captured]
draft: false
---
**Semantic segmentation** assigns a class label to every pixel of an image: the output is a label map the same size as the input. It says *what* each pixel is (road, car, person, sky) but not *which* car: two touching cars form one "car" region. Separating individuals is instance segmentation; doing both is panoptic segmentation (see [[Image Segmentation]] for the full family and the classical methods).

## The Core Tension: Context vs. Resolution
To label a pixel correctly a network needs **context** (a grey patch is "road" or "wall" depending on its surroundings), which comes from a large receptive field, which in turn comes from downsampling. But downsampling loses **resolution**, and the output must be pixel-accurate at object boundaries. Every architecture below is a different answer to this tension.

## Architectures
### Fully Convolutional Networks (FCN, 2015)
Long, Shelhamer and Darrell took an ImageNet classifier (see [[Convolutional Neural Networks]]), replaced its fully connected layers with convolutions so it outputs a coarse score map instead of one vector, and **upsampled** the map back to input size. FCN-8s fused predictions from earlier, finer layers (strides 16 and 8) with the coarse stride-32 output, the first form of skip connection for segmentation. It established end-to-end, per-pixel training on any image size (why that works, and how to batch variable sizes: [[Fully Convolutional Networks]]).

### Encoder-decoder networks
An **encoder** downsamples to gather context; a **decoder** upsamples step by step to restore resolution.
- **SegNet (2015)** records the max-pooling indices in the encoder and reuses them to place values when unpooling in the decoder.
- **[[U-Net]] (2015)** concatenates the full encoder feature maps into the decoder at each level through skip connections, recovering fine detail. It is the default for medical and small-data problems.

### Dilated (atrous) convolution and DeepLab
A **dilated convolution** inserts gaps between kernel taps: a 3 x 3 kernel with dilation rate $r$ covers a $(2r+1) \times (2r+1)$ area with the same 9 weights. Replacing the last downsampling steps of a backbone with dilated convolutions keeps the feature map at 1/8 or 1/16 of the input instead of 1/32, without losing receptive field or adding parameters.
- **DeepLab v1/v2 (2015 to 2017):** atrous convolution, plus a fully connected CRF afterwards to sharpen boundaries; v2 added **Atrous Spatial Pyramid Pooling (ASPP)**, parallel dilated convolutions at several rates to capture objects at several scales.
- **DeepLab v3 (2017)** improved ASPP with image-level pooling and dropped the CRF; **v3+ (2018)** added a light decoder to refine boundaries, combining the dilated and encoder-decoder ideas.
- **PSPNet (2017)** pools the final features over 1 x 1, 2 x 2, 3 x 3 and 6 x 6 grids and concatenates them, giving each pixel global scene context; it won the 2016 ImageNet scene-parsing challenge.

### Transformers
- **SegFormer (2021):** a hierarchical Transformer encoder with a lightweight all-MLP decoder; efficient and robust.
- **Mask2Former (2022):** predicts a set of masks, each with a class, using masked-attention Transformer queries; one architecture covers semantic, instance and panoptic segmentation.
- **Foundation models** such as SAM produce class-agnostic masks from prompts; combined with open-vocabulary classifiers, they segment classes absent from any training set (see [[Image Segmentation]]).

```mermaid
flowchart LR
    A[Input] --> B[Encoder: downsample<br/>gain context]
    B --> C[Context module<br/>ASPP / pyramid pooling]
    C --> D[Decoder: upsample<br/>restore resolution]
    B -- skip connections --> D
    D --> E[Per-pixel class logits]
```

### Upsampling options
| Method | Learned? | Notes |
| --- | --- | --- |
| Nearest-neighbour or bilinear interpolation | No | Smooth, cheap, artifact-free; often followed by a conv (see [[Image Interpolation]]) |
| Transposed convolution | Yes | Learnable; can produce checkerboard artifacts when kernel size is not divisible by stride |
| Max unpooling | No | Places values at the remembered max-pool positions (SegNet) |
| Pixel shuffle | Yes | Rearranges channels into space; common in super-resolution |

## Training
- **Loss:** per-pixel cross-entropy (see [[Loss Functions]]). In PyTorch, `nn.CrossEntropyLoss` takes logits `[B, C, H, W]` and integer targets `[B, H, W]`; `ignore_index=255` skips unlabeled or boundary pixels, as in PASCAL VOC masks.
- **Class imbalance:** background, road or sky can cover most pixels. Use per-class weights (often inverse frequency), focal loss, or Dice/Lovász losses that optimize overlap directly.
- **Paired augmentation:** flips, crops, scaling and rotation must be applied identically to image and mask. Resize masks with **nearest-neighbour** interpolation so labels stay valid integers; colour jitter applies to the image only. In torchvision v2, wrapping the target as `tv_tensors.Mask` does this automatically.
- **Pretrained backbones:** initializing the encoder from ImageNet weights is the single biggest gain on small datasets.
- **Inference tricks:** multi-scale and flipped test-time augmentation, and sliding windows for very large images (satellite, pathology).

## Evaluation
The standard metric is **mean IoU** (mIoU): compute [[Intersection over Union]] per class from the pixel confusion matrix over the whole dataset, then average over classes. Pixel accuracy is also reported but is dominated by large classes. Boundary-focused metrics (boundary IoU, boundary F-score) measure outline quality separately.

## Datasets
| Dataset | Content | Classes | Size |
| --- | --- | --- | --- |
| PASCAL VOC 2012 | Everyday objects | 20 + background | ~2,900 train/val images with masks; extended by SBD (8,498 train / 2,857 val) |
| Cityscapes | Urban street scenes from 50 cities, 2048 x 1024 | 19 evaluated | 5,000 finely annotated images |
| ADE20K | Indoor and outdoor scenes | 150 | ~25,000 images |
| COCO-Stuff | COCO images with "stuff" labels | 171 | ~164,000 images |
| Medical (e.g. ISBI, BraTS, Medical Segmentation Decathlon) | Cells, tumours, organs | Task-specific | Often only tens to hundreds of images |

---
*Sources: Long, Shelhamer and Darrell, [Fully Convolutional Networks for Semantic Segmentation](https://arxiv.org/abs/1411.4038) (CVPR 2015); Badrinarayanan et al., [SegNet](https://arxiv.org/abs/1511.00561); Ronneberger et al., [U-Net](https://arxiv.org/abs/1505.04597); Yu and Koltun, [Multi-Scale Context Aggregation by Dilated Convolutions](https://arxiv.org/abs/1511.07122); Chen et al., [DeepLab v2](https://arxiv.org/abs/1606.00915), [DeepLab v3](https://arxiv.org/abs/1706.05587) and [DeepLab v3+](https://arxiv.org/abs/1802.02611); Zhao et al., [PSPNet](https://arxiv.org/abs/1612.01105); Xie et al., [SegFormer](https://arxiv.org/abs/2105.15203); Cheng et al., [Mask2Former](https://arxiv.org/abs/2112.01527); Odena, Dumoulin and Olah, [Deconvolution and Checkerboard Artifacts](https://distill.pub/2016/deconv-checkerboard/); dataset pages for [Cityscapes](https://www.cityscapes-dataset.com/) and [ADE20K](https://groups.csail.mit.edu/vision/datasets/ADE20K/).*

*Related:* [[Image Segmentation]], [[U-Net]], [[Intersection over Union]], [[Object Detection]], [[Convolutional Neural Networks]]
