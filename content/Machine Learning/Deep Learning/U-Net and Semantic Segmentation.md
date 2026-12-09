---
title: U-Net and Semantic Segmentation
tags: [machine-learning, deep-learning, computer-vision, segmentation, auto-captured]
draft: false
---
**Semantic segmentation** assigns a class label to every pixel of an image, so the output is a label map the same size as the input rather than one label per image. **U-Net** is the classic encoder-decoder architecture for it: a contracting path that gathers context, an expanding path that restores resolution, and skip connections that carry fine spatial detail across.

## Segmentation Tasks
| Task | Output | Example |
| --- | --- | --- |
| Image classification | One label per image | "this image contains a dog" |
| Object detection | A box and label per object | box around each dog |
| **Semantic segmentation** | A class per pixel; objects of the same class are not told apart | every dog pixel labelled "dog" |
| Instance segmentation | A mask per object | dog 1 and dog 2 get separate masks |
| Panoptic segmentation | Semantic + instance: every pixel gets a class, countable objects also get an id | sky and road as regions, each car separate |

A binary segmentation (foreground vs. background) is the simplest case: two classes per pixel.

## From Classifiers to Dense Prediction
A classification CNN (see [[Convolutional Neural Networks]]) repeatedly downsamples and ends in fully connected layers, throwing away *where* things are. **Fully Convolutional Networks** (FCN, Long, Shelhamer and Darrell, 2015) replaced the fully connected layers with convolutions so the network outputs a coarse score map, then upsampled it back to input size. Two problems follow:
- **Context vs. resolution.** Downsampling grows the receptive field, so each feature "sees" more of the image, but it blurs boundaries.
- **Recovering detail.** Upsampling a coarse map alone gives blobby edges. The fix is to reuse the high-resolution features from early layers.

## The U-Net Architecture
U-Net (Ronneberger, Fischer and Brox, 2015) was built for biomedical images with few training examples.
- **Contracting path (encoder):** at each level, two 3 x 3 convolutions with ReLU, then 2 x 2 max pooling. The number of channels doubles at each level, from 64 to 1024 at the bottom (1/16 resolution).
- **Expanding path (decoder):** at each level, a 2 x 2 "up-convolution" doubles the resolution and halves the channels, the result is **concatenated** with the matching encoder features, and two more 3 x 3 convolutions follow.
- **Output:** a 1 x 1 convolution maps the last features to one score (logit) per class per pixel. The predicted label is the argmax over classes.

The drawing of the two paths forms a "U", hence the name. The original paper used unpadded convolutions (a 572 x 572 input gave a 388 x 388 output), tiled large images with overlap, used heavy elastic-deformation augmentation, and weighted the loss to separate touching cells.

```mermaid
flowchart LR
    I[Input H x W] --> E1[Encoder 1<br/>H x W]
    E1 --> E2[Encoder 2<br/>H/2]
    E2 --> E3[Bottleneck<br/>H/4]
    E3 --> U1[Upsample to H/2]
    E2 -- skip --> D1[Decoder 1]
    U1 --> D1
    D1 --> U2[Upsample to H]
    E1 -- skip --> D2[Decoder 2]
    U2 --> D2
    D2 --> O[1 x 1 conv:<br/>class logits per pixel]
```

### Design choices
| Choice | Options | Trade-off |
| --- | --- | --- |
| Downsampling | Max pooling vs. **strided convolution** | Pooling is fixed and parameter-free; a stride-2 conv learns how to downsample and extracts features in the same layer. |
| Upsampling | **Bilinear interpolation** (+ conv) vs. **transposed convolution** | Interpolation has no parameters and no checkerboard artifacts; transposed conv is learned (see [[Image Interpolation]]). |
| Skip merge | **Concatenation** vs. **addition** | Concatenation keeps both feature sets and lets the next conv weigh them; addition is cheaper but needs equal channel counts, so a conv on the skip path must match them first. |
| Padding | "Same" vs. unpadded | Same padding keeps sizes aligned; unpadded needs cropping of the skip features. |
| Depth | Number of resolution levels | More levels give a larger receptive field (more context) at the cost of parameters and memory. |

**Arbitrary input sizes.** If each upsampling step resizes to the exact size of the matching skip tensor instead of using a fixed factor of 2, the network accepts heights and widths that are not divisible by the total downsampling factor.

## Training Considerations
- **Loss:** per-pixel cross-entropy over the class logits (see [[Loss Functions]]); in PyTorch, `CrossEntropyLoss` takes logits `[B, C, H, W]` and integer targets `[B, H, W]`.
- **Class imbalance:** background usually dominates. A model that predicts "background" everywhere can score high accuracy. Counter it with per-class weights in the loss, or a Dice/IoU loss that optimizes overlap directly.
- **Paired augmentation:** geometric transforms (crops, flips, resizing) must be applied identically to the image and its mask; masks must be resized with nearest-neighbour, never bilinear, so labels stay valid integers. In torchvision, wrapping the target as `tv_tensors.Mask` makes the v2 transforms do this automatically.
- **Evaluation:** report [[Intersection over Union]] (per class and mean), not just pixel accuracy.

## Datasets
- **PASCAL VOC:** 20 object classes plus background; the standard segmentation benchmark before COCO.
- **SBD (Semantic Boundaries Dataset):** extra annotations for VOC images, 8,498 training and 2,857 validation images, available as `torchvision.datasets.SBDataset`.
- Others: COCO (instance and panoptic), Cityscapes (street scenes), ADE20K (150 scene classes), and medical sets such as the ISBI cell challenges U-Net was built for.

## Example: A Small Additive U-Net for Foreground Segmentation
A compact variant trained on SBD to separate the 20 VOC object classes (merged into one "foreground" label) from background:
- **Encoder:** three levels with base width 64. Level 1: two 3 x 3 convs (3 to 64). Levels 2 and 3: a 5 x 5 conv with stride 2 (instead of max pooling), then two 3 x 3 convs, giving 128 channels at H/2 and 256 at H/4.
- **Decoder:** bilinear upsampling to the skip tensor's exact size; the skip features pass through a 3 x 3 conv to match channels and are **added**; a 1 x 1 conv mixes them. The final 1 x 1 conv outputs 2 logits per pixel with no activation.
- **Training:** 256 x 256 random resized crops (scale 0.75 to 1.0), Adam at learning rate 0.0005, batch size 16, 50 epochs, cross-entropy with class weights [1.0, 2.0] because about two thirds of the pixels are background.

**Results on the 2,857 validation images:** 80.9% pixel accuracy and a foreground IoU of **0.583**. Both classes were recovered at about 80% (background 81.4%, foreground 79.9%). A 2-epoch run reached only 54% accuracy and IoU 0.41, and the last ten of 50 epochs stayed between 79% and 81%, so longer training would add little. The foreground weight was lowered from 2.5 to 2.0 for the long run: a model trained longer fits the weighted loss more closely, and a large weight then pushes it toward false positives.

| | True background | True foreground |
| --- | --- | --- |
| **Predicted background** | 54.16% | 6.71% |
| **Predicted foreground** | 12.39% | 26.73% |

Compared with the original U-Net, this network has three levels instead of five (1/4 vs. 1/16 resolution at the bottom, 256 vs. 1024 channels), so it has far fewer parameters but sees less context around each pixel. Foreground here is a mix of 20 unrelated categories and background is everything else (sky, walls, vegetation, objects outside the 20 classes), so neither class has a consistent appearance: the network has to learn *which kinds of object* count, not just where an object ends. Errors concentrate where the object and its surroundings share lighting and texture.

![[unet-segmentation-example-1.png]]
![[unet-segmentation-example-3.png]]
*Input, ground truth and prediction. Top: animals are recovered with some background mixed in. Bottom: a dog lit like its surroundings is hard to separate.*

---
*Sources: Ronneberger, Fischer and Brox, [U-Net: Convolutional Networks for Biomedical Image Segmentation](https://arxiv.org/abs/1505.04597) (MICCAI 2015); Long, Shelhamer and Darrell, [Fully Convolutional Networks for Semantic Segmentation](https://arxiv.org/abs/1411.4038) (CVPR 2015); Kirillov et al., [Panoptic Segmentation](https://arxiv.org/abs/1801.00868) (CVPR 2019); Odena, Dumoulin and Olah, [Deconvolution and Checkerboard Artifacts](https://distill.pub/2016/deconv-checkerboard/) (Distill 2016); PyTorch, [SBDataset](https://docs.pytorch.org/vision/main/generated/torchvision.datasets.SBDataset.html).*

*Related:* [[Convolutional Neural Networks]], [[Intersection over Union]], [[Loss Functions]], [[LeNet-5]], [[Image Interpolation]]
