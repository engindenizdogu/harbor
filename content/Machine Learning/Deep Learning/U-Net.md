---
title: U-Net
tags: [machine-learning, deep-learning, computer-vision, segmentation, auto-captured]
draft: false
---
**U-Net** (Ronneberger, Fischer and Brox, 2015) is the classic encoder-decoder architecture for [[Semantic Segmentation]]: a contracting path that gathers context, an expanding path that restores resolution, and skip connections that carry fine spatial detail across. It was built for biomedical images with very few training examples and remains the default starting point for medical imaging, satellite imagery, and the denoising networks inside diffusion models.

## Architecture
- **Contracting path (encoder):** at each level, two 3 x 3 convolutions with ReLU, then 2 x 2 max pooling. The number of channels doubles at each level, from 64 to 1024 at the bottom (1/16 resolution).
- **Expanding path (decoder):** at each level, a 2 x 2 "up-convolution" doubles the resolution and halves the channels, the result is **concatenated** with the matching encoder features, and two more 3 x 3 convolutions follow.
- **Output:** a 1 x 1 convolution maps the last features to one score (logit) per class per pixel. The predicted label is the argmax over classes.

The drawing of the two paths forms a "U", hence the name. The skip connections are the key idea: the decoder gets both the deep, context-rich features from below and the sharp, high-resolution features from the same level of the encoder, so boundaries stay crisp.

The original paper used unpadded convolutions (a 572 x 572 input gave a 388 x 388 output), tiled large images with overlap, used heavy elastic-deformation augmentation to learn from about 30 training images, and weighted the loss to separate touching cells. It won the 2015 ISBI cell-tracking challenge.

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

## Design Choices
| Choice | Options | Trade-off |
| --- | --- | --- |
| Downsampling | Max pooling vs. **strided convolution** | Pooling is fixed and parameter-free; a stride-2 conv learns how to downsample and extracts features in the same layer. |
| Upsampling | **Bilinear interpolation** (+ conv) vs. **transposed convolution** | Interpolation has no parameters and no checkerboard artifacts; transposed conv is learned (see [[Image Interpolation]]). |
| Skip merge | **Concatenation** vs. **addition** | Concatenation keeps both feature sets and lets the next conv weigh them; addition is cheaper but needs equal channel counts, so a conv on the skip path must match them first. |
| Padding | "Same" vs. unpadded | Same padding keeps sizes aligned; unpadded needs cropping of the skip features. |
| Depth | Number of resolution levels | More levels give a larger receptive field (more context) at the cost of parameters and memory. |

**Arbitrary input sizes.** If each upsampling step resizes to the exact size of the matching skip tensor instead of using a fixed factor of 2, the network accepts heights and widths that are not divisible by the total downsampling factor.

**Variants:** U-Net++ (nested, dense skip paths), Attention U-Net (gates that weight the skip features), 3D U-Net and V-Net (volumetric scans), nnU-Net (a self-configuring pipeline that picks U-Net settings from the dataset and is a strong medical baseline), and the U-Net denoisers used in diffusion image generators.

Training practice (losses, class imbalance, paired augmentation) is the same as for any segmentation network: see [[Semantic Segmentation]].

## Example: A Small Additive U-Net for Foreground Segmentation
A compact variant trained on SBD (PASCAL VOC images) to separate the 20 VOC object classes (merged into one "foreground" label) from background:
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
*Input, ground truth and prediction. Top: sheep are recovered with some background mixed in. Bottom: a dog lit like its surroundings is hard to separate.*

---
*Sources: Ronneberger, Fischer and Brox, [U-Net: Convolutional Networks for Biomedical Image Segmentation](https://arxiv.org/abs/1505.04597) (MICCAI 2015); Zhou et al., [UNet++](https://arxiv.org/abs/1807.10165); Oktay et al., [Attention U-Net](https://arxiv.org/abs/1804.03999); Isensee et al., [nnU-Net](https://www.nature.com/articles/s41592-020-01008-z) (Nature Methods 2021); Odena, Dumoulin and Olah, [Deconvolution and Checkerboard Artifacts](https://distill.pub/2016/deconv-checkerboard/) (Distill 2016); PyTorch, [SBDataset](https://docs.pytorch.org/vision/main/generated/torchvision.datasets.SBDataset.html).*

*Related:* [[Semantic Segmentation]], [[Image Segmentation]], [[Intersection over Union]], [[Convolutional Neural Networks]], [[Image Interpolation]]
