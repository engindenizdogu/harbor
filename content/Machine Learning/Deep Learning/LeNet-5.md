---
title: LeNet-5
tags: [machine-learning, deep-learning, computer-vision, cnn, auto-captured]
draft: false
---
**LeNet-5** (LeCun, Bottou, Bengio and Haffner, 1998) is the classic small convolutional network: two convolution and subsampling stages followed by three fully connected layers. It was built to read handwritten digits and was used commercially to read bank cheques. Its conv-pool-conv-pool-FC pattern is still the standard first CNN to build, and the template that [[AlexNet]] scaled up in 2012.

## Original Architecture
Input: a 32 x 32 grayscale image (MNIST digits padded from 28 x 28).

| Layer | Operation | Output |
| --- | --- | --- |
| C1 | 6 filters, 5 x 5 | 6 x 28 x 28 |
| S2 | 2 x 2 subsampling | 6 x 14 x 14 |
| C3 | 16 filters, 5 x 5 (each connected to a subset of S2 maps) | 16 x 10 x 10 |
| S4 | 2 x 2 subsampling | 16 x 5 x 5 |
| C5 | 120 filters, 5 x 5 (equivalent to fully connected) | 120 |
| F6 | Fully connected | 84 |
| Output | 10 units (Euclidean RBF in the paper) | 10 |

About 60,000 trainable parameters. Differences from modern practice: squashing (scaled tanh) activations instead of ReLU, subsampling by a trainable weighted average instead of max pooling, sparse C1-to-C3 connections to break symmetry and save compute, and an RBF output layer instead of softmax with cross-entropy.

## The Modern Variant
The version usually built today keeps the layer sizes but uses ReLU, max pooling, full connectivity between conv layers, and a linear output trained with cross-entropy (see [[Loss Functions]]). Use the output-size formula from [[Convolutional Neural Networks]] to trace shapes. For a 3 x 32 x 32 colour image with padding 2 on the first conv:

```python
class LeNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.conv1 = nn.Conv2d(3, 6, kernel_size=5, padding=2)
        self.conv2 = nn.Conv2d(6, 16, kernel_size=5)
        self.fc1 = nn.Linear(16 * 6 * 6, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, num_classes)

    def forward(self, x):
        x = F.max_pool2d(F.relu(self.conv1(x)), 2)  # 6 x 32 x 32 -> 6 x 16 x 16
        x = F.max_pool2d(F.relu(self.conv2(x)), 2)  # 16 x 12 x 12 -> 16 x 6 x 6
        x = x.flatten(1)                            # 576
        x = F.relu(self.fc1(x))                     # 120
        x = F.relu(self.fc2(x))                     # 84
        return self.fc3(x)                          # 10 logits
```

| Layer | Parameters |
| --- | --- |
| conv1 (3 x 6 x 5 x 5 + 6) | 456 |
| conv2 (6 x 16 x 5 x 5 + 16) | 2,416 |
| fc1 (576 x 120 + 120) | 69,240 |
| fc2 (120 x 84 + 84) | 10,164 |
| fc3 (84 x 10 + 10) | 850 |
| **Total** | **83,126** |

Most of the parameters sit in the first fully connected layer; the convolutions are cheap because their weights are shared across positions. A quick sanity check before training: pass a random batch `torch.randn(B, 3, 32, 32)` and confirm the output is `[B, 10]`. A wrong `in_features` on `fc1` is the most common bug. The training loop itself is the standard one in [[PyTorch Training Template]].

## Example: LeNet on CIFAR-10
CIFAR-10 (50,000 training and 10,000 test images, 32 x 32 colour, 10 classes) is much harder than digits: objects vary in pose, background and colour. Setup: inputs normalized to [-1, 1], SGD at learning rate 0.1, batch size 512, 50 epochs, no augmentation or regularization. A deeper variant added one more fully connected layer (84 to 36 to 10).

| Training data | LeNet | LeNet + extra FC layer |
| --- | --- | --- |
| 100% (50,000) | 57.3% (best epoch 63.0%) | 61.2% (best epoch 63.5%) |
| 50% | 57.9% | 55.3% |
| 25% | 49.3% | 52.1% |
| 10% | 42.4% | 32.3% |

![[lenet-cifar10-train-loss.png]]

What the runs show:
- **Validation accuracy plateaus while training loss keeps falling.** Accuracy rose quickly to about epoch 25, then stayed around 60 to 63% while training loss fell from 2.25 to about 0.5. Later epochs fit the training set without improving generalization, the start of overfitting (see [[Metrics and Model Evaluation]]).
- **A high learning rate makes the last epoch a lottery.** Accuracy jumped by several points between epochs (62.9% to 58.6% to 62.3%), so the final epoch (57.3%) was well below the best (63.0%). Keep the best checkpoint by validation score, or decay the learning rate toward the end.
- **The deeper network starts slower.** Its loss stayed flat near 2.30 (chance level, $\ln 10$) for the first two epochs before learning began. With very little data it never got going: at 10% of the data it sat at 10% accuracy for 15 epochs.
- **Less data, fewer updates.** With a fixed batch size and epoch count, shrinking the data also shrinks the number of gradient steps: 98 per epoch on the full set vs. 49, 25 and 10 at 50%, 25% and 10%. Part of the accuracy drop is under-training, not only less variety; the small-data runs were still improving at epoch 50. A fair comparison fixes the number of steps, not epochs.
- **The ceiling is the architecture.** About 60% is typical for a plain LeNet on CIFAR-10. Data augmentation, [[Batch Normalization]], dropout and wider or deeper conv stacks are what push small CNNs past 80 to 90%.

---
*Sources: LeCun et al., [Gradient-Based Learning Applied to Document Recognition](https://gwern.net/doc/ai/nn/cnn/1998-lecun.pdf) (Proc. IEEE 1998); Krizhevsky, [Learning Multiple Layers of Features from Tiny Images](https://www.cs.toronto.edu/~kriz/learning-features-2009-TR.pdf) (2009), the CIFAR-10 report; PyTorch, [Training a Classifier](https://docs.pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html) tutorial.*

*Related:* [[Convolutional Neural Networks]], [[History of Image Classification]], [[AlexNet]], [[U-Net and Semantic Segmentation]]
