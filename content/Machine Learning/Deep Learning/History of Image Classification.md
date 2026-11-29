---
title: History of Image Classification
tags: [deep-learning, computer-vision, image-classification, imagenet, history, auto-captured]
draft: false
---
**Image classification** assigns a single label to a whole image: "cat", "airplane", "golden retriever". For decades it was one of the hardest problems in computer vision. The history splits into three periods: **hand-crafted features**, the **deep convolutional network** revolution that began in 2012, and the more recent move to **Transformers and image-text models**.

```mermaid
timeline
    title Image classification milestones
    1998 : LeNet-5 reads handwritten digits
    2004-2010 : Hand-crafted features (SIFT, HOG) with bag-of-words and SVMs
    2009-2010 : ImageNet dataset and the first ImageNet challenge
    2012 : AlexNet wins ImageNet with a deep CNN
    2014 : VGG and GoogLeNet go deeper (16 to 22 layers)
    2015 : ResNet trains 152 layers and passes the human estimate
    2017 : Squeeze-and-Excitation, the last ImageNet challenge winner
    2020 : Vision Transformer (ViT)
    2021 onward : Image-text pretraining (CLIP) and foundation models
```

## 1. Before Deep Learning: Hand-Crafted Features

The classic pipeline had two separate stages:

1. **Extract features** designed by people: local descriptors such as [[SIFT]] (scale- and rotation-invariant gradient histograms), HOG (histograms of oriented gradients) and LBP (local texture patterns).
2. **Encode and classify**: pool the local descriptors into one image-level vector, first as a **bag of visual words** (cluster the descriptors and count which "words" appear) and later with richer encodings such as **Fisher vectors**, then train a linear or kernel **SVM** ([[Support Vector Machines]]).

These systems were carefully engineered, and only the final classifier was learned from data. The winners of the first two ImageNet challenges worked this way: in 2010, SIFT and LBP features with nonlinear coding and an SVM, and in 2011, compressed Fisher-vector signatures with linear SVMs.

**Early neural networks** existed in parallel. LeCun's LeNet-5 (1998) used convolution and subsampling layers trained end to end to read handwritten digits, and was used commercially for reading bank cheques.

## 2. Datasets Drove Progress

| Dataset | Scale | Role |
| ------- | ----- | ---- |
| MNIST | 70,000 handwritten digits, 10 classes | Classic benchmark for early networks |
| CIFAR-10 | Small 32 x 32 colour images, 10 classes | Quick experiments, used in the AlexNet paper |
| PASCAL VOC | About 20 everyday object classes | Earlier benchmark for object classification and detection |
| **ImageNet** | **14,197,122 images in 21,841 categories** (WordNet "synsets"), as of August 2014 | The large-scale dataset that made deep learning possible |
| ImageNet challenge (ILSVRC) subset | **1000 classes, 1,281,167 training images, 50,000 validation, 100,000 test** | The competition benchmark from 2010 to 2017 |

ImageNet organizes images by the WordNet hierarchy and is fine-grained: the challenge has 120 different dog breeds, where earlier datasets had a single "dog" class. Its size was what large networks needed to learn without overfitting.

## 3. The ImageNet Challenge and the Deep-Learning Turn

![[ilsvrc-top5-error-by-year.png]]

*Top-5 classification error of the winning entry each year. 2012 and 2013 show the entries allowed to use extra training data (15.3% and 11.2%); with the challenge data only they were 16.4% and 11.7%.*

| Year | Winner | Top-5 error | What changed |
| ---- | ------ | ----------- | ------------ |
| 2010 | NEC | 28.2% | SIFT and LBP features, nonlinear coding, SVM |
| 2011 | XRCE | 25.8% | Fisher-vector signatures, linear SVMs |
| **2012** | **AlexNet (SuperVision)** | **15.3%** | Deep CNN on GPUs with ReLU and dropout; the runner-up had 26.2% ([[AlexNet]]) |
| 2013 | Clarifai | 11.2% | Ensembles of CNNs; nearly all entries were now CNNs |
| 2014 | GoogLeNet | 6.7% | 22-layer Inception network; VGG (16 to 19 layers) was second at 7.3% |
| 2015 | ResNet | 3.57% | Residual connections made 152 layers trainable |
| 2017 | SENet | 2.25% | Squeeze-and-excitation blocks reweight channels; about 25% better than the 2016 winner |

**The 2012 turning point.** AlexNet cut the error by about 11 points in one year, after hand-crafted systems had improved by only a few points. In 2013, 24 teams entered the challenge, compared with 21 in the previous three years combined, and the vast majority used deep convolutional networks.

**Going deeper.** The main story from 2013 to 2015 is depth. VGG stacked small 3 x 3 convolutions to 16 to 19 weight layers, GoogLeNet reached 22 layers with parallel "Inception" branches, and **ResNet** reached 152 layers, 8 times deeper than VGG but with lower complexity, by adding **skip connections** so each block learns a residual on top of its input. Before residual connections, simply adding layers made very deep networks harder to train.

**Passing the human estimate.** A trained human annotator, tested on 1500 test images, made a top-5 error of **5.1%**. A second annotator, with less training, reached 12.0% on a smaller sample. ResNet's 3.57% in 2015 was below the first figure, which is often described as "superhuman" accuracy. The comparison has limits: one carefully trained annotator, a top-5 metric, and a fixed set of 1000 classes.

## 4. After the Challenge: Transformers and Image-Text Models

- **Better CNNs:** later families such as DenseNet, MobileNet and EfficientNet improved accuracy per unit of compute, making CNNs practical on phones.
- **Vision Transformer (ViT, 2020):** a pure Transformer applied to a sequence of image patches can match or beat CNNs when pre-trained on large amounts of data, while requiring fewer computational resources to train. It brought the architecture of [[Attention & Transformers]] to vision.
- **Image-text pretraining (CLIP, 2021, and later):** models learn from image-caption pairs with a contrastive loss ([[Loss Functions]]) instead of fixed class labels, and can classify into new categories described in words ("zero-shot" classification).
- **Label noise:** an audit estimated that about 6% of ImageNet validation labels are wrong, and a re-annotation study found that recent gains in accuracy are substantially smaller when measured against better labels.

## Themes Across the History

| Theme | Before 2012 | After 2012 |
| ----- | ----------- | ---------- |
| Features | Designed by people | Learned from data |
| Training | Separate feature, encoding and classifier stages | One network trained end to end |
| Bottleneck | Feature engineering | Data, compute and trainability of deep networks |
| Hardware | CPUs | GPUs, then TPUs |

The classical tools did not disappear: [[SIFT]], [[Feature Matching]] and geometric methods remain standard for matching and 3D tasks, and the first layers of a trained CNN learn edge and colour detectors that resemble hand-designed filters.

*Sources: Russakovsky et al., [ImageNet Large Scale Visual Recognition Challenge](https://arxiv.org/abs/1409.0575) (IJCV 2015), for the ImageNet sizes, the 2010 to 2014 winners and their errors, the 2013 participation numbers and the human study, all read from the full paper; [ResNet](https://arxiv.org/abs/1512.03385) (152 layers, 3.57%, first place in 2015); [Squeeze-and-Excitation Networks](https://arxiv.org/abs/1709.01507) (2.251%, about 25% better than 2016); [VGG](https://arxiv.org/abs/1409.1556) and [GoogLeNet](https://arxiv.org/abs/1409.4842) for depth; [ViT](https://arxiv.org/abs/2010.11929) for the Transformer claim; [AlexNet](https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf). [LeCun et al. 1998](https://gwern.net/doc/ai/nn/cnn/1998-lecun.pdf) for LeNet-5 and cheque reading; dataset pages for [MNIST](https://www.tensorflow.org/datasets/catalog/mnist) and [PASCAL VOC](https://www.tensorflow.org/datasets/catalog/voc); [Dalal and Triggs](https://www.cs.princeton.edu/courses/archive/fall19/cos429/papers/Dalal-cvpr05.pdf) for HOG; [Wikipedia](https://en.wikipedia.org/wiki/Bag-of-words_model_in_computer_vision) for bag of visual words; [DenseNet](https://arxiv.org/abs/1608.06993), [MobileNets](https://arxiv.org/abs/1704.04861), [EfficientNet](https://arxiv.org/abs/1905.11946) and [CLIP](https://arxiv.org/abs/2103.00020); [Northcutt et al.](https://arxiv.org/abs/2103.14749) and [Beyer et al.](https://arxiv.org/abs/2006.07159) for label noise.*

---
*Related:* [[Machine Learning MOC]], [[AlexNet]], [[Convolutional Neural Networks]], [[Computer Vision MOC]]
