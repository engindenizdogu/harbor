---
title: Fully Convolutional Networks
tags: [machine-learning, deep-learning, computer-vision, cnn, segmentation, auto-captured]
draft: false
---
A **fully convolutional network (FCN)** is a CNN built only from convolutions, pooling and pointwise operations, with **no fully connected layers**. It therefore accepts images of **any width and height** and outputs a spatial map instead of a single vector. Long, Shelhamer and Darrell introduced the idea in 2015 to turn image classifiers into per-pixel predictors for [[Semantic Segmentation]], and it now underlies most dense-prediction networks, including [[U-Net]] and modern detectors.

## Why Any Input Size Works

A convolution's weights depend only on the **kernel size and the channel counts**, not on the image size ([[Convolutional Neural Networks]]):

- **Example:** a $3 \times 3$ convolution from 3 to 64 channels has $3 \cdot 3 \cdot 3 \cdot 64 = 1{,}728$ weights plus 64 biases, whether the input is $32 \times 32$ or $4000 \times 3000$.
- The kernel simply slides over however many positions exist, so the output map grows and shrinks with the input. A network with total stride 32 turns a $224 \times 224$ image into a $7 \times 7$ map and a $512 \times 512$ image into a $16 \times 16$ map.

A **fully connected layer** is different: it has one weight per flattened input value, so it fixes the input size. In VGG-16, the first fully connected layer reads a flattened $7 \times 7 \times 512$ map (25,088 values) and has about 103 million weights. A larger image would produce values with no weights to multiply them.

FCNs replace such layers with convolutions: a fully connected layer over a $7 \times 7$ map is the same computation as a $7 \times 7$ convolution, and later ones become $1 \times 1$ convolutions. On a larger image these produce a grid of predictions instead of one.

### Caveats

- **Total stride:** with downsampling by 32 overall, sizes that are not multiples of 32 need padding or cropping, especially in encoder-decoders whose skip connections must line up.
- **Fixed receptive field:** each output sees a bounded region of the input, so objects much larger than it are hard to recognize as a whole.
- **Not channel-agnostic:** first-layer kernels are $k \times k \times C_{in}$, so a network trained on RGB cannot directly take grayscale or RGB-D input. Replicate or average the channels to fit, or replace the first layer and fine-tune.

## Training With Variable Image Sizes

Inference runs on one image at a time, so any size is fine. Training in **batches** needs tensors of equal size:

| Option | Trade-off |
| ------ | --------- |
| **Resize** to a fixed size | Simple, but distorts the aspect ratio |
| **Random crop** | Standard for segmentation, and doubles as data augmentation |
| **Pad** to the largest image in the batch | Padding must be masked out of the loss (an "ignore" label) |
| **Aspect-ratio bucketing** | Group images of similar shape into the same batch; common in detection ([[Object Detection]]) |
| **Batch size 1** | No padding needed, but slow and makes [[Batch Normalization]] statistics unstable |

For tasks that need a **fixed-size output**, such as classification, **global average pooling** collapses any $H \times W \times C$ feature map into a $C$-length vector, so the head stays size-independent.

*Source: Long, Shelhamer and Darrell, [Fully Convolutional Networks for Semantic Segmentation (2015)](https://arxiv.org/abs/1411.4038). The VGG-16 weight count is computed from its layer sizes.*

---
*Related:* [[Machine Learning MOC]], [[Convolutional Neural Networks]], [[Semantic Segmentation]], [[U-Net]]
