---
title: Neural Networks
tags: [machine-learning, deep-learning]
draft: false
---
| Type           |
| -------------- |
| Neural Network |

# Multi-Layer Perceptron (MLP) Architecture
A single perceptron can only solve linearly separable problems (like the AND/OR gates). To solve non-linear problems (like XOR), we stack them into layers.

- **Input Layer:** Receives the raw feature vectors.    
- **Hidden Layers:** Intermediate layers that extract increasingly complex patterns and representations.
- **Output Layer:** Provides the final prediction (e.g., probabilities for classification).
- **Fully Connected:** In a standard MLP, every neuron in one layer is connected to every neuron in the next.

---
# Activation Functions
Activation functions introduce **non-linearity** into the network, allowing it to learn complex patterns. Without them, multiple layers would just collapse into a single linear transformation.
- **Sigmoid:** Maps input to a range between $(0, 1)$. Useful for binary classification.
- **ReLU (Rectified Linear Unit):** Outputs the input directly if positive, otherwise zero. It is the most common choice for hidden layers because it helps avoid the vanishing gradient problem.
- **Softmax:** Used in the output layer for multi-class classification to turn scores into probabilities that sum to $1$.
- **tanh**
- **Leaky ReLU**
- **Maxout**
- **ELU**

---

# Training: The Backpropagation Algorithm
The goal is to compute the partial derivative of the cost function $C$ with respect to any weight $w$ or bias $b$ in the network. This tells us the "gradient" or the direction we should move to decrease the error.
### 1. The Forward Pass
Before we can calculate errors, we must calculate the activations for each layer. For a given neuron $j$ in layer $l$:
1. Calculate the weighted input $z$:
$$z_j^l = \sum_k w_{jk}^l a_k^{l-1} + b_j^l$$

2. Apply the activation function $\sigma$ (e.g., Sigmoid or ReLU):
$$a_j^l = \sigma(z_j^l)$$

### 2. The Error at the Output Layer ($\delta^L$)
The error for the final layer $L$ is the starting point for the backward pass. It depends on how fast the cost changes relative to the output activation and how fast the activation changes relative to the weighted input:

$$\delta_j^L = \frac{\partial C}{\partial a_j^L} \sigma'(z_j^L)$$

### 3. Propagating the Error Backward ($\delta^l$)
We calculate the error of the current layer $l$ using the error of the next layer $l+1$. This is the "backpropagation" step:

$$\delta^l = ((w^{l+1})^T \delta^{l+1}) \odot \sigma'(z^l)$$

- $(w^{l+1})^T$: The transpose of the weights to move backward.    
- $\odot$: The Hadamard product (element-wise multiplication).

### 4. Calculating the Gradients
Once we have the error $\delta^l$ for a layer, the gradients for the weights and biases are:
- **Gradient for bias:** $\frac{\partial C}{\partial b_j^l} = \delta_j^l$ 
- **Gradient for weight:** $\frac{\partial C}{\partial w_{jk}^l} = a_k^{l-1} \delta_j^l$

### 5. The Weight Update (Gradient Descent)
Finally, we update the weights using the Learning Rate ($\eta$):

$$w_{new} = w_{old} - \eta \frac{\partial C}{\partial w}$$

---
# Key Concepts & Challenges
- **Universal Approximation Theorem:** A feedforward network with a single hidden layer and a finite number of neurons can approximate any continuous function.
- **Vanishing Gradient:** In very deep networks using Sigmoid, gradients can become so small that weights stop updating. ReLU is often used to mitigate this.
- **Overfitting:** Large networks can memorize training data. This is countered using techniques like **Dropout** (randomly disabling neurons) or **L2 Regularization**.

# Example: Fitting a Smooth Function with an MLP
A small regression experiment shows the universal approximation idea in practice, and how to tune it. Target: $f(x) = 0.5x_1^2 + 0.3x_1x_2 + 0.2x_2^2$, with inputs drawn as $2\,\mathcal{N}(0, 1) - 1$ per coordinate (mean -1, standard deviation 2). 1,000 training and 1,000 test points, MSE loss, full-batch SGD, ReLU hidden layers.

| Network | Learning rate | Epochs | Train MSE | Test MSE |
| --- | --- | --- | --- | --- |
| 2-32-32-1 | 0.005 | 20,000 | 0.0020 | 0.0122 |
| 2-32-64-32-1 | 0.0025 | 20,000 | 0.0015 | 0.0132 |

**Tuning by reading the loss curve.**
- Learning rate 0.1 (on a 2-8-8-1 net): the training loss never improved, so the steps overshot.
- 0.001: the loss fell steadily but was still clearly sloping down after 10,000 epochs, so the steps were too small.
- 0.005 with 20,000 epochs: the loss flattened (plot it on a log scale to see this). The deeper network was unstable at 0.005 and needed 0.0025: more layers multiply the effect of each step.

![[mlp-quadratic-fit-loss-log.png]]

**The train-test gap.** For the first 500 to 1,000 epochs the curves overlap: the network learns the overall bowl shape, which transfers to new points. After that, training loss keeps falling while test loss falls only slowly, so later epochs mostly refine the fit to the training points. This is not harmful overfitting, since test loss never rises, but it is wasted effort. The deeper network reached a lower training loss and a slightly *higher* test loss: extra capacity widened the gap.

**Why the gap is large here: extrapolation.** Gaussian inputs put some test points in the tails, where there were few or no training points. A ReLU network is piecewise linear, so beyond its data it continues in straight lines, while a quadratic keeps curving upward. Errors there dominate the test MSE. Neural networks interpolate well and extrapolate poorly; cover the input range you care about with training data.

*Related:* [[Activation Functions]], [[Loss Functions]], [[Metrics and Model Evaluation]], [[Loss Curve Plotting Snippets]]
