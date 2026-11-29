---
title: AlexNet
tags: [deep-learning, computer-vision, cnn, image-classification, imagenet, auto-captured]
draft: false
---
**AlexNet** is the convolutional neural network that won the 2012 ImageNet image-classification challenge by a wide margin and started the deep-learning era in computer vision. It was introduced by Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton in *ImageNet Classification with Deep Convolutional Neural Networks* (NeurIPS 2012). The ideas were not all new, but the combination of a **large CNN**, **GPU training**, **ReLU** activations, **dropout** and **data augmentation** on a **large labelled dataset** worked far better than anything before it. Where it fits in the bigger story: [[History of Image Classification]].

## The Result

| | Top-5 error |
| --- | ----------- |
| AlexNet, ILSVRC-2012 winning entry | **15.3%** |
| Second-best entry (hand-crafted features: Fisher vectors and SIFT) | 26.2% |

On the earlier ILSVRC-2010 test set the network reached **37.5% top-1** and **17.0% top-5** error, against 47.1% and 28.2% for the best entry in that year's competition.

**Top-5 error** counts a prediction as correct if the true class is among the model's five highest-scoring classes, which is forgiving when an image shows several objects or fine-grained classes such as 120 dog breeds.

The 15.3% came from averaging seven networks, two of them pre-trained on a larger ImageNet release. Five networks trained only on the challenge data gave 16.4%, and a single network about 18.2% on the validation set.

## Architecture

![[alexnet-architecture.png]]

Eight learned layers, **five convolutional** and **three fully connected**, about **60 million parameters** and **650,000 neurons**:

| Layer | Filters | Kernel and stride | After the layer |
| ----- | ------- | ----------------- | --------------- |
| Input | | 224 x 224 x 3 RGB image | |
| Conv1 | 96 | 11 x 11 x 3, stride 4 | ReLU, local response normalization, max-pool |
| Conv2 | 256 | 5 x 5 x 48 | ReLU, local response normalization, max-pool |
| Conv3 | 384 | 3 x 3 x 256 | ReLU |
| Conv4 | 384 | 3 x 3 x 192 | ReLU |
| Conv5 | 256 | 3 x 3 x 192 | ReLU, max-pool |
| FC6 | 4096 neurons | fully connected | ReLU, dropout 0.5 |
| FC7 | 4096 neurons | fully connected | ReLU, dropout 0.5 |
| FC8 | 1000 neurons | fully connected | softmax over the 1000 classes |

Why the kernel depths look odd (48 and 192 rather than 96 and 384): the network was **split across two GPUs**, each holding half of every layer's kernels. Most layers see only the kernel maps on their own GPU, while Conv3 and the fully connected layers connect across both. Splitting this way cut top-1 and top-5 error by 1.7% and 1.2% compared with a one-GPU network with half as many kernels per convolutional layer.

The paper states a 224 x 224 input, but with an 11 x 11 kernel and stride 4 the commonly cited 55 x 55 output of Conv1 only works out for a 227 x 227 input (or with padding), so many reimplementations use 227. The layer basics are in [[Convolutional Neural Networks]].

## What Made It Work

### 1. ReLU instead of tanh

The paper used the rectified linear unit $f(x) = \max(0, x)$ instead of saturating functions such as tanh ([[Activation Functions]]). A four-layer CNN with ReLUs reached 25% training error on CIFAR-10 **six times faster** than the same network with tanh. ReLU does not saturate for positive inputs, so its gradient does not vanish there, and training large networks became practical.

### 2. Training on GPUs

The network took **five to six days** to train on **two NVIDIA GTX 580 GPUs with 3 GB each**. The 3 GB memory limit is why the model was split across the two cards. The paper notes the results could likely be improved simply by waiting for faster GPUs and bigger datasets. Why GPUs suit this workload: [[GPU Performance and Kernels]].

### 3. Fighting overfitting

Sixty million parameters on 1.2 million training images overfit badly, so the paper used two kinds of data augmentation and dropout:

| Technique | How | Effect reported |
| --------- | --- | --------------- |
| **Random crops and flips** | Rescale to 256 x 256, train on random 224 x 224 patches and their horizontal mirror images | Training set effectively 2048 times larger. Without it, substantial overfitting |
| **PCA colour augmentation** | Add random multiples of the principal components of the RGB values, so lighting colour and intensity vary | Top-1 error down by over 1% |
| **Dropout** | In FC6 and FC7, set each neuron's output to zero with probability 0.5 during training | Without it, substantial overfitting. Training takes about twice as many iterations to converge |

At test time the prediction is averaged over **ten patches**: the four corners and the centre, plus their mirror images.

### 4. Two smaller tricks

- **Local response normalization (LRN)** after Conv1 and Conv2 normalizes each activation by its neighbours across kernel maps. It cut top-1 and top-5 error by 1.4% and 1.2%.
- **Overlapping max-pooling** with a 3 x 3 window and stride 2 (instead of non-overlapping 2 x 2) cut top-1 and top-5 error by 0.4% and 0.3%.

## Training Recipe

| Setting | Value |
| ------- | ----- |
| Optimizer | Stochastic gradient descent with momentum 0.9 ([[Gradient Descent]]) |
| Batch size | 128 |
| Weight decay | 0.0005 (the paper found it reduced training error, not only overfitting) |
| Initialization | Weights from a Gaussian with standard deviation 0.01; biases of 1 in some layers so ReLUs start active |
| Learning rate | 0.01, divided by 10 whenever validation error stopped improving (three times in total) |
| Length | About 90 passes over the 1.2 million training images |
| Preprocessing | Rescale and crop to 256 x 256, subtract the mean training image |

## Why It Matters

- It showed that **learned features** beat decades of hand-designed features such as [[SIFT]] once enough data and compute were available.
- The ingredients it popularized, **GPUs, ReLU, dropout and augmentation**, became standard practice.
- Almost every ImageNet entry in the following years was a deep CNN, and the winning error kept falling ([[History of Image Classification]]).
- The visualization of its first-layer filters showed edge and colour-blob detectors learned from data, similar to the hand-built filters of classical vision ([[Image Gradients and the Sobel Operator]]).

*Source: Krizhevsky, Sutskever and Hinton, [ImageNet Classification with Deep Convolutional Neural Networks](https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf), NeurIPS 2012. The 227 x 227 input size is discussed in [Wikipedia: AlexNet](https://en.wikipedia.org/wiki/AlexNet).*

---
*Related:* [[Machine Learning MOC]], [[Convolutional Neural Networks]], [[History of Image Classification]], [[Activation Functions]]
